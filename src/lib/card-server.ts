import { createHash, randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";
import { getExperience } from "./experiences";
import { tokenPattern, type Card, type Role, type Status, type Action } from "./cards";

const digest = (text: string) => createHash("sha256").update(text).digest("hex");
// Only the sender can derive the second key. Neither bearer key is stored.
const giftKey = (owner: string) => digest("momentitos:gift:v1:" + owner);
const field = (limit: number) => z.string().trim().min(1).max(limit).refine(s => !s.includes("\0"));
const creation = z.strictObject({
  module: z.string().refine(id => !!getExperience(id)), sender: field(60), recipient: field(60),
  message: field(500), plan: field(1000),
});
const access = z.strictObject({
  token: z.string().regex(tokenPattern),
  action: z.enum(["view", "request", "approve", "complete", "decline", "cancel"]),
  proposal: field(160).optional(),
});

type Change = { role: Role; from: Status[]; to: Status; column: "requested_at" | "approved_at" | "closed_at" };
const transitions: Record<Exclude<Action, "view">, Change> = {
  request: { role: "recipient", from: ["sent"], to: "requested", column: "requested_at" },
  approve: { role: "sender", from: ["requested"], to: "approved", column: "approved_at" },
  complete: { role: "sender", from: ["approved"], to: "redeemed", column: "closed_at" },
  decline: { role: "recipient", from: ["sent", "requested", "approved"], to: "declined", column: "closed_at" },
  cancel: { role: "sender", from: ["sent", "requested", "approved"], to: "cancelled", column: "closed_at" },
};

type Row = Card & { owner_hash: string; guest_hash: string };
async function query(sql: string, args: string[]) {
  if (process.env.MOMENTITOS_TEST_DB && !process.env.VERCEL) {
    const { DatabaseSync } = await import("node:sqlite");
    const { readFileSync } = await import("node:fs");
    const db = new DatabaseSync(process.env.MOMENTITOS_TEST_DB);
    try {
      db.exec("PRAGMA busy_timeout=5000");
      db.exec(readFileSync("db/001_cards.sql", "utf8"));
      return db.prepare(sql.replace(/\$\d+/g, "?")).get(...Array.from(sql.matchAll(/\$(\d+)/g), m => args[Number(m[1]) - 1])) as Row | undefined;
    } finally {
      db.close();
    }
  }
  if (!process.env.DATABASE_URL) throw Error("Missing storage");
  const result = await neon(process.env.DATABASE_URL).query(sql, args);
  return result[0] as Row | undefined;
}

const reply = (body: unknown, status = 200) => Response.json(body, {
  status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
});
const fail = (status: number, error: string) => reply({ error }, status);

async function createCard(body: unknown) {
  const data = creation.safeParse(body);
  if (!data.success) return fail(400, "Revisa el plan, los nombres y la dedicatoria.");
  const { module: id, sender, recipient, message, plan } = data.data;
  const senderToken = randomBytes(32).toString("hex");
  const recipientToken = giftKey(senderToken);
  await query(`INSERT INTO momentitos_cards
    (owner_hash,guest_hash,module,sender,recipient,message,plan,created_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [digest(senderToken), digest(recipientToken), id, sender, recipient, message, plan, new Date().toISOString()]);
  return reply({ senderToken, recipientToken }, 201);
}

async function accessCard(body: unknown) {
  const data = access.safeParse(body);
  if (!data.success) return fail(400, "Revisa el enlace y la solicitud.");
  const { token, action, proposal } = data.data;
  const hash = digest(token);
  let row = await query("SELECT * FROM momentitos_cards WHERE owner_hash=$1 OR guest_hash=$2", [hash, hash]);
  if (!row) return fail(404, "No encontramos esta tarjeta. Pide el enlace completo.");
  const role = row.owner_hash === hash ? "sender" : "recipient";
  if (action !== "view") {
    const change = transitions[action];
    if (change.role !== role) return fail(403, "Este enlace no permite esa acción.");
    const conflict = () => fail(409, "La tarjeta ya cambió. Actualiza el estado.");
    if (!change.from.includes(row.status)) return conflict();
    // Check the previous state again in the write. Concurrent users cannot spend the same gift twice.
    const update = action === "request" && proposal ? ", proposal=$5" : "";
    row = await query(`UPDATE momentitos_cards SET status=$1, ${change.column}=$2${update}
      WHERE owner_hash=$3 AND status=$4 RETURNING *`,
      [change.to, new Date().toISOString(), row.owner_hash, row.status, ...(update && proposal ? [proposal] : [])]);
    if (!row) return conflict();
  }
  const { module: id, sender, recipient, message, plan, status, created_at, requested_at, approved_at, closed_at } = row;
  const card: Card = { module: id, sender, recipient, message, plan, status, proposal: row.proposal,
    created_at, requested_at, approved_at, closed_at };
  return reply({ role, card, title: getExperience(id)?.title ?? "Momentito",
    ...(role === "sender" ? { recipientToken: giftKey(token) } : {}) });
}

export async function handleCard(req: Request, operation: "create" | "access") {
  if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return fail(415, "Usa JSON.");
  if (req.headers.get("sec-fetch-site") === "cross-site") return fail(403, "Origen no permitido.");
  const tooLarge = () => fail(413, "El texto es demasiado largo.");
  if (Number(req.headers.get("content-length")) > 12000) return tooLarge();
  let body: unknown;
  try {
    const reader = req.body?.getReader();
    if (!reader) throw Error();
    const chunks = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 12000) { await reader.cancel(); return tooLarge(); }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return fail(400, "Solicitud incompleta.");
  }
  try {
    return await (operation === "create" ? createCard(body) : accessCard(body));
  } catch {
    return fail(503, "No pudimos conectar con las tarjetas. Inténtalo de nuevo en un momento.");
  }
}
