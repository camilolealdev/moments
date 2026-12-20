import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { transaction, type Statement } from "./storage";

const day = 86_400_000;
export const iso = (time: number) => new Date(time).toISOString();
export const cutoff = () => iso(Date.now() - 365 * day);
export const expiresAt = (created: string) => iso(Date.parse(created) + 365 * day);
export const retryExpiry = (now: number) => iso(now + day);
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");

const limits = { create: 10, recover: 5, view: 120, change: 30 };
export type Scope = keyof typeof limits;

// One atomic counter per source, operation and UTC minute, shared by all instances.
// Without a trusted edge, use a shared quota instead of trusting client-supplied IPs.
export async function retryAfter(req: Request, scope: Scope) {
  const now = Date.now();
  const cleanup: Statement[] = [
    ["DELETE FROM momentitos_cards WHERE owner_hash IN (SELECT owner_hash FROM momentitos_cards WHERE created_at <= $1 LIMIT 50)", [cutoff()]],
    ["DELETE FROM momentitos_creations WHERE key_hash IN (SELECT key_hash FROM momentitos_creations WHERE expires_at <= $1 LIMIT 50)", [iso(now)]],
    ["DELETE FROM momentitos_rate_limits WHERE bucket_hash IN (SELECT bucket_hash FROM momentitos_rate_limits WHERE expires_at <= $1 LIMIT 50)", [iso(now)]],
  ];
  if (process.env.MOMENTITOS_TEST_DB && !process.env.VERCEL && process.env.MOMENTITOS_TEST_RATE_LIMIT !== "1") {
    await transaction(...cleanup);
    return 0;
  }
  const ip = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  const source = ip && isIP(ip) ? ip : "shared";
  const end = now - (now % 60_000) + 60_000;
  const bucket = digest(`momentitos:rate:${end}:${scope}:${source}`);
  const allowed = await transaction<{ hits: number }>(...cleanup, [
    `INSERT INTO momentitos_rate_limits (bucket_hash, hits, expires_at) VALUES ($1, 1, $2)
     ON CONFLICT (bucket_hash) DO UPDATE SET hits = momentitos_rate_limits.hits + 1
     WHERE momentitos_rate_limits.hits < $3 RETURNING hits`, [bucket, iso(end), limits[scope]],
  ]);
  return allowed ? 0 : Math.ceil((end - now) / 1000);
}
