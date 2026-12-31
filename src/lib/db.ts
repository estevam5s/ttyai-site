import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";

const g = globalThis as unknown as { __encPool?: Pool; __encMigrated?: Promise<void> };

export const pool =
  g.__encPool ??
  (g.__encPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 6,
    idleTimeoutMillis: 30_000,
  }));

export async function migrate() {
  if (!g.__encMigrated) {
    g.__encMigrated = (async () => {
      const sql = ["base.sql", "schema.sql"].map((f) => readFileSync(path.join(process.cwd(), "sql", f), "utf8")).join("\n");
      await pool.query(sql);
    })();
  }
  return g.__encMigrated;
}

export async function q<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  await migrate();
  const r = await pool.query<T>(text, params);
  return r.rows;
}

export async function one<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}
