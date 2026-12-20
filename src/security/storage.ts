import { neon } from "@neondatabase/serverless";
import { tmpdir } from "node:os";
import { isAbsolute, relative, sep } from "node:path";

export type Statement = [sql: string, args: (string | number | null)[]];

async function localTransaction(path: string, statements: Statement[]) {
  // Only the isolated test server may use SQLite. Never fall back to Neon on test errors.
  const rel = relative(tmpdir(), path);
  if (process.env.VERCEL || !isAbsolute(path) || isAbsolute(rel) || rel.split(sep)[0] === "..")
    throw Error("Expected temporary SQLite storage");

  const { DatabaseSync } = await import("node:sqlite");
  const { readFileSync } = await import("node:fs");
  const db = new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
    if (db.prepare("PRAGMA user_version").get()?.user_version === 0) {
      db.exec(readFileSync("db/001_cards.sql", "utf8"));
      // SQLite does not implement ADD COLUMN IF NOT EXISTS.
      db.exec(readFileSync("db/002_card_security.sql", "utf8").replaceAll("ADD COLUMN IF NOT EXISTS", "ADD COLUMN"));
      db.exec("PRAGMA user_version=2");
    }
    let result;
    for (const [sql, args] of statements) {
      const params = Array.from(sql.matchAll(/\$(\d+)/g), m => args[Number(m[1]) - 1]);
      result = db.prepare(sql.replace(/\$\d+/g, "?")).get(...params);
    }
    db.exec("COMMIT");
    return result;
  } finally {
    db.close(); // also rolls back any failed transaction
  }
}

// Keep dependent writes in a single transaction on both engines. Only expose the last result.
export async function transaction<T>(...statements: Statement[]): Promise<T | undefined> {
  const path = process.env.MOMENTITOS_TEST_DB;
  if (path !== undefined) return await localTransaction(path, statements) as T | undefined;
  if (!process.env.DATABASE_URL) throw Error("Missing storage");
  const sql = neon(process.env.DATABASE_URL);
  const results = await sql.transaction(statements.map(([query, args]) => sql.query(query, args)));
  return results.at(-1)?.[0] as T | undefined;
}
