import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import { cutoff, digest, expiresAt, iso, retryAfter, retryExpiry } from "../security/protection";
import { transaction, type Statement } from "../security/storage";
import { getExperience } from "./experiences";
import {
  tokenPattern, type Action, type Card, type CardView, type CreatedCard, type ManagementAction,
  type RecoveredCard, type Role, type Status,
} from "./cards";

const randomKey = () => randomBytes(32).toString("hex");
// NULL keeps existing links valid. A revoked link has no reproducible guest key.
function giftKey(owner: string, nonce: string | null) {
  return nonce === null ? digest("momentitos:gift:v1:" + owner)
    : digest(`momentitos:gift:v2:${owner}:${nonce}`);
}
const recoveryHash = (code: string) => digest("momentitos:recovery:v1:" + code);
const key = z.string().regex(tokenPattern);
const field = (limit: number) => z.string().trim().min(1).max(limit).refine(s => !s.includes("\0"));
const creation = z.strictObject({
  module: z.string().refine(id => !!getExperience(id)), sender: field(60), recipient: field(60),
  message: field(500), plan: field(1000),
  idempotencyKey: z.union([key, z.uuidv4()]).optional(),
});
const access = z.strictObject({
  token: key,
  action: z.enum(["view", "request", "approve", "complete", "decline", "cancel",
    "revoke", "regenerate", "newRecoveryCode", "delete"]),
  proposal: field(160).optional(),
});
const recovery = z.strictObject({ recoveryCode: key });

type Change = { role: Role; from: Status[]; to: Status; column: "requested_at" | "approved_at" | "closed_at" };
const transitions: Record<Exclude<Action, "view" | ManagementAction>, Change> = {
  request: { role: "recipient", from: ["sent"], to: "requested", column: "requested_at" },
  approve: { role: "sender", from: ["requested"], to: "approved", column: "approved_at" },
  complete: { role: "sender", from: ["approved"], to: "redeemed", column: "closed_at" },
  decline: { role: "recipient", from: ["sent", "requested", "approved"], to: "declined", column: "closed_at" },
  cancel: { role: "sender", from: ["sent", "requested", "approved"], to: "cancelled", column: "closed_at" },
};

type Row = Omit<Card, "expires_at"> & {
  owner_hash: string;
  guest_hash: string;
  guest_nonce: string | null;
  recovery_hash: string | null;
};
const query = (sql: string, args: Statement[1]) => transaction<Row>([sql, args]);
const reply = (body: unknown, status = 200) => Response.json(body, {
  status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
});
const fail = (status: number, error: string) => reply({ error }, status);
const missing = () => fail(404, "No encontramos esta tarjeta. Revisa el enlace o el código.");
const forbidden = () => fail(403, "Este enlace no permite esa acción.");
const conflict = () => fail(409, "La tarjeta ya cambió. Actualiza el estado.");

// The retry key never goes to storage. Reproducing the original credentials requires
// both the client key and the winning request's random nonce, retained for 24 hours.
function credentials(clientKey: string, nonce: string, created: string): CreatedCard {
  const derive = (purpose: string) => createHmac("sha256", clientKey)
    .update(`momentitos:create:v1:${purpose}:${nonce}`).digest("hex");
  const senderToken = derive("sender");
  return { senderToken, recipientToken: giftKey(senderToken, null),
    recoveryCode: derive("recovery"), expiresAt: expiresAt(created) };
}

async function createCard(body: unknown) {
  const data = creation.safeParse(body);
  if (!data.success) return fail(400, "Revisa el plan, los nombres, la dedicatoria y la clave de creación.");
  const { module: id, sender, recipient, message, plan, idempotencyKey } = data.data;
  const now = Date.now();
  const nonce = randomKey();
  const clientKey = idempotencyKey ?? randomKey();
  const result = credentials(clientKey, nonce, iso(now));
  const fields = [digest(result.senderToken), digest(result.recipientToken), recoveryHash(result.recoveryCode),
    id, sender, recipient, message, plan, iso(now)];
  const insert = `INSERT INTO momentitos_cards
    (owner_hash,guest_hash,recovery_hash,module,sender,recipient,message,plan,created_at,creation_hash)`;
  if (!idempotencyKey) {
    await query(`${insert} VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NULL)`, fields);
    return reply(result, 201);
  }

  const hash = digest("momentitos:create:v1:" + clientKey);
  // Only the winning reservation can insert. A deleted card cannot be recreated by a retry.
  const row = await transaction<Row & { nonce: string }>(
    [`INSERT INTO momentitos_creations (key_hash,nonce,expires_at)
      VALUES ($1,$2,$3) ON CONFLICT (key_hash) DO NOTHING`, [hash, nonce, retryExpiry(now)]],
    [`${insert} SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10 FROM momentitos_creations
      WHERE key_hash=$10 AND nonce=$11 ON CONFLICT (creation_hash) DO NOTHING`, [...fields, hash, nonce]],
    [`SELECT c.*, r.nonce FROM momentitos_cards c JOIN momentitos_creations r ON c.creation_hash=r.key_hash
      WHERE r.key_hash=$1 AND r.expires_at>$2 AND c.created_at>$3`, [hash, iso(now), cutoff()]],
  );
  if (!row) return conflict();
  const original = credentials(clientKey, row.nonce, row.created_at);
  if (row.module !== id || row.sender !== sender || row.recipient !== recipient ||
      row.message !== message || row.plan !== plan || row.owner_hash !== digest(original.senderToken) ||
      row.guest_hash !== digest(original.recipientToken) || row.recovery_hash !== recoveryHash(original.recoveryCode))
    return fail(409, "Esta clave de creación ya se usó. Revisa la tarjeta antes de crear otra.");
  return reply(original, 201);
}

async function recoverCard(body: unknown) {
  const data = recovery.safeParse(body);
  if (!data.success) return fail(400, "Revisa el código de recuperación.");
  const senderToken = randomKey();
  const recoveryCode = randomKey();
  const recipientToken = giftKey(senderToken, null);
  // Consume once and rotate both links. A revoked guest must stay revoked.
  const row = await query(`UPDATE momentitos_cards SET owner_hash=$1, recovery_hash=$2,
    guest_hash=CASE WHEN guest_nonce='' THEN guest_hash ELSE $3 END,
    guest_nonce=CASE WHEN guest_nonce='' THEN '' ELSE NULL END
    WHERE recovery_hash=$4 AND created_at>$5 RETURNING *`,
    [digest(senderToken), recoveryHash(recoveryCode), digest(recipientToken), recoveryHash(data.data.recoveryCode), cutoff()]);
  if (!row) return missing();
  return reply({ senderToken, recoveryCode, expiresAt: expiresAt(row.created_at),
    ...(row.guest_nonce === "" ? {} : { recipientToken }) } satisfies RecoveredCard);
}

function view(row: Row, role: Role, token: string) {
  const { module: id, sender, recipient, message, plan, status, created_at, requested_at, approved_at, closed_at } = row;
  const card: Card = { module: id, sender, recipient, message, plan, status, proposal: row.proposal,
    created_at, expires_at: expiresAt(created_at), requested_at, approved_at, closed_at };
  return reply({ role, card, title: getExperience(id)?.title ?? "Momentito",
    ...(role === "sender" && row.guest_nonce !== "" ? { recipientToken: giftKey(token, row.guest_nonce) } : {})
  } satisfies CardView);
}

async function accessCard(body: unknown) {
  const data = access.safeParse(body);
  if (!data.success) return fail(400, "Revisa el enlace y la solicitud.");
  const { token, action, proposal } = data.data;
  const hash = digest(token);
  const row = await query(`SELECT * FROM momentitos_cards WHERE created_at>$2
    AND (owner_hash=$1 OR (guest_hash=$1 AND COALESCE(guest_nonce,'active')<>''))`, [hash, cutoff()]);
  if (!row) return missing();
  const role = row.owner_hash === hash ? "sender" : "recipient";
  if (action === "view") return view(row, role, token);
  if (action === "delete" || action === "newRecoveryCode" || action === "regenerate" || action === "revoke") {
    if (role !== "sender") return forbidden();
    if (action === "delete") {
      const deleted = await query("DELETE FROM momentitos_cards WHERE owner_hash=$1 AND created_at>$2 RETURNING *",
        [hash, cutoff()]);
      return deleted ? reply({ deleted: true }) : missing();
    }
    if (action === "newRecoveryCode") {
      const recoveryCode = randomKey();
      const updated = await query(`UPDATE momentitos_cards SET recovery_hash=$1 WHERE owner_hash=$2
        AND created_at>$3 AND COALESCE(recovery_hash,'')=$4 RETURNING *`,
        [recoveryHash(recoveryCode), hash, cutoff(), row.recovery_hash ?? ""]);
      return updated ? reply({ recoveryCode }) : conflict();
    }
    const nonce = action === "revoke" ? "" : randomKey();
    const guestHash = nonce ? digest(giftKey(token, nonce)) : digest(randomKey());
    const updated = await query(`UPDATE momentitos_cards SET guest_hash=$1, guest_nonce=$2
      WHERE owner_hash=$3 AND guest_hash=$4 AND created_at>$5 RETURNING *`,
      [guestHash, nonce, hash, row.guest_hash, cutoff()]);
    return updated ? view(updated, role, token) : conflict();
  }

  const change = transitions[action];
  if (change.role !== role) return forbidden();
  if (!change.from.includes(row.status)) return conflict();
  // A concurrent rotation or revocation must also invalidate an in-flight recipient write.
  const update = action === "request" && proposal ? ", proposal=$7" : "";
  const updated = await query(`UPDATE momentitos_cards SET status=$1, ${change.column}=$2${update}
    WHERE owner_hash=$3 AND status=$4 AND guest_hash=$5 AND created_at>$6 RETURNING *`,
    [change.to, iso(Date.now()), row.owner_hash, row.status, row.guest_hash, cutoff(), ...(update && proposal ? [proposal] : [])]);
  return updated ? view(updated, role, token) : conflict();
}

export async function handleCard(req: Request, operation: "create" | "access" | "recover") {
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
    const scope = operation === "access"
      ? (body && typeof body === "object" && "action" in body && body.action === "view" ? "view" : "change")
      : operation;
    const wait = await retryAfter(req, scope);
    if (wait) {
      const response = fail(429, "Demasiadas solicitudes. Vuelve a intentarlo en un momento.");
      response.headers.set("Retry-After", String(wait));
      return response;
    }
    const handlers = { create: createCard, access: accessCard, recover: recoverCard };
    return await handlers[operation](body);
  } catch {
    return fail(503, "No pudimos conectar con las tarjetas. Inténtalo de nuevo en un momento.");
  }
}
