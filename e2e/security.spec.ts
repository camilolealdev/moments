import { randomBytes, randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { z } from "zod";
import { tokenPattern, type Action } from "../src/lib/cards";

test.use({ trace: "off" });

const key = z.string().regex(tokenPattern);
const created = z.strictObject({
  senderToken: key, recipientToken: key, recoveryCode: key, expiresAt: z.iso.datetime(),
});
const draft = () => ({
  module: "M01", sender: "Ana", recipient: "Luis", message: "Un rato", plan: "Café",
  idempotencyKey: randomUUID() as string,
});
const create = (request: APIRequestContext, data = draft()) => request.post("/api/cards/", { data });
const access = (request: APIRequestContext, token: string, action: Action = "view") =>
  request.post("/api/cards/access/", { data: { token, action } });
const recover = (request: APIRequestContext, recoveryCode: string) =>
  request.post("/api/cards/recover/", { data: { recoveryCode } });

test("una creación simultánea se reintenta sin duplicar y un borrado no la restaura", async ({ request }) => {
  const data = draft();
  const responses = await Promise.all([create(request, data), create(request, data)]);
  expect(responses.map(r => r.status())).toEqual([201, 201]);
  const first = created.parse(await responses[0].json());
  expect(await responses[1].json()).toEqual(first);
  expect((await create(request, { ...data, plan: "Otro" })).status()).toBe(409);
  expect((await create(request, { ...data, idempotencyKey: "previsible" })).status()).toBe(400);
  const view = await (await access(request, first.senderToken)).json();
  expect(view.card.expires_at).toBe(first.expiresAt);
  expect(Date.parse(first.expiresAt) - Date.parse(view.card.created_at)).toBe(365 * 86_400_000);
  expect(await (await access(request, first.senderToken, "delete")).json()).toEqual({ deleted: true });
  for (const token of [first.senderToken, first.recipientToken]) {
    expect((await access(request, token)).status()).toBe(404);
  }
  expect((await recover(request, first.recoveryCode)).status()).toBe(404);
  expect((await create(request, data)).status()).toBe(409);
});

test("solo el remitente controla enlaces y la rotación conserva el canje", async ({ request }) => {
  const data = { ...draft(), idempotencyKey: randomBytes(32).toString("hex") };
  const { senderToken, recipientToken, recoveryCode } = created.parse(await (await create(request, data)).json());
  for (const action of ["revoke", "regenerate", "newRecoveryCode", "delete"] as const) {
    expect((await access(request, recipientToken, action)).status()).toBe(403);
  }
  for (const token of [senderToken, recipientToken]) {
    expect((await recover(request, token)).status()).toBe(404);
    const response = await access(request, token);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).not.toContain(recoveryCode);
  }
  expect((await access(request, recoveryCode)).status()).toBe(404);
  expect((await access(request, recipientToken, "request")).status()).toBe(200);
  const revoked = await access(request, senderToken, "revoke");
  expect(revoked.status()).toBe(200);
  expect(await revoked.json()).not.toHaveProperty("recipientToken");
  expect((await access(request, recipientToken, "decline")).status()).toBe(404);
  expect((await create(request, data)).status()).toBe(409);
  const rotated = await (await access(request, senderToken, "regenerate")).json();
  expect(rotated.card.status).toBe("requested");
  const next = key.parse(rotated.recipientToken);
  expect(next).not.toBe(recipientToken);
  expect((await access(request, recipientToken)).status()).toBe(404);
  expect((await access(request, next)).status()).toBe(200);
  const again = await (await access(request, senderToken, "regenerate")).json();
  expect((await access(request, next)).status()).toBe(404);
  expect((await access(request, senderToken, "approve")).status()).toBe(200);
  expect(await (await access(request, again.recipientToken)).json()).toMatchObject({ card: { status: "approved" } });
});

test("el código se consume una sola vez y rota todos los accesos", async ({ request }) => {
  const data = draft();
  const old = created.parse(await (await create(request, data)).json());
  const result = await Promise.all([recover(request, old.recoveryCode), recover(request, old.recoveryCode)]);
  const [winner, loser] = result.sort((a, b) => a.status() - b.status());
  expect([winner.status(), loser.status()]).toEqual([200, 404]);
  const fresh = created.parse(await winner.json());
  expect(fresh.expiresAt).toBe(old.expiresAt);
  expect((await create(request, data)).status()).toBe(409);
  expect((await access(request, old.senderToken)).status()).toBe(404);
  expect((await access(request, old.recipientToken)).status()).toBe(404);
  expect((await access(request, fresh.recipientToken)).status()).toBe(200);
  const replacement = await access(request, fresh.senderToken, "newRecoveryCode");
  const { recoveryCode } = z.strictObject({ recoveryCode: key }).parse(await replacement.json());
  expect((await recover(request, fresh.recoveryCode)).status()).toBe(404);
  expect((await access(request, fresh.senderToken, "revoke")).status()).toBe(200);
  const restored = await recover(request, recoveryCode);
  expect(restored.status()).toBe(200);
  const body = await restored.json();
  expect(body).not.toHaveProperty("recipientToken");
  expect(await (await access(request, body.senderToken)).json()).not.toHaveProperty("recipientToken");
  expect((await access(request, fresh.recipientToken)).status()).toBe(404);
});

// Separate database and clock in this worker. Never change the shared Next server's quotas or rows.
test("migra 001, limita de forma persistente y purga al caducar", async () => {
  const { mkdtempSync, readFileSync, rmdirSync, unlinkSync, existsSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { DatabaseSync } = await import("node:sqlite");
  const { handleCard } = await import("../src/lib/card-server");
  const { digest } = await import("../src/security/protection");
  const dir = mkdtempSync(join(tmpdir(), "momentitos-security-"));
  const file = join(dir, "security.sqlite");
  const previous = process.env;
  const clock = Date.now;
  let now = clock();
  const db = new DatabaseSync(file);
  try {
    process.env = { ...previous, MOMENTITOS_TEST_DB: file, MOMENTITOS_TEST_RATE_LIMIT: "1" };
    delete process.env.DATABASE_URL;
    delete process.env.VERCEL;
    Date.now = () => now;
    const send = (operation: "create" | "access" | "recover", body: unknown) =>
      handleCard(new Request("http://localhost/", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      }), operation);

    db.exec(readFileSync("db/001_cards.sql", "utf8"));
    const token = randomBytes(32).toString("hex");
    const guest = digest("momentitos:gift:v1:" + token);
    db.prepare(`INSERT INTO momentitos_cards
      (owner_hash,guest_hash,module,sender,recipient,message,plan,created_at)
      VALUES (?,?,'M01','Ana','Luis','Un rato','Café',?)`)
      .run(digest(token), digest(guest), new Date(now).toISOString());
    const legacy = await send("access", { token, action: "view" });
    expect((await legacy.json()).recipientToken).toBe(guest);
    expect((await send("access", { token: guest, action: "view" })).status).toBe(200);
    const code = await send("access", { token, action: "newRecoveryCode" });
    const recoveryCode = key.parse((await code.json()).recoveryCode);
    const data = draft();
    const card = created.parse(await (await send("create", data)).json());
    const stored = JSON.stringify([db.prepare("SELECT * FROM momentitos_cards").all(),
      db.prepare("SELECT * FROM momentitos_creations").all()]);
    for (const secret of [card.senderToken, card.recipientToken, card.recoveryCode, data.idempotencyKey])
      expect(stored).not.toContain(secret);

    for (let attempt = 0; attempt < 5; attempt++)
      expect((await send("recover", { recoveryCode: token })).status).toBe(404);
    const blocked = await send("recover", { recoveryCode });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    now += 60_000;
    expect((await send("recover", { recoveryCode })).status).toBe(200);
    now += 86_400_000;
    expect((await send("create", data)).status).toBe(409);
    now = Date.parse(card.expiresAt);
    expect((await send("access", { token: card.senderToken, action: "view" })).status).toBe(404);
    expect((await send("recover", { recoveryCode: card.recoveryCode })).status).toBe(404);
    expect(db.prepare("SELECT COUNT(*) AS total FROM momentitos_cards").get()?.total).toBe(0);
    expect(db.prepare("SELECT COUNT(*) AS total FROM momentitos_creations").get()?.total).toBe(0);
  } finally {
    Date.now = clock;
    process.env = previous;
    db.close();
    if (existsSync(file)) unlinkSync(file);
    rmdirSync(dir);
  }
});
