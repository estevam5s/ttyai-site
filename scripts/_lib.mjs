import pg from "pg";
import { randomBytes, scrypt as _s } from "node:crypto";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
const scrypt = promisify(_s);
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
export async function migrate() { await pool.query(readFileSync(new URL("../sql/base.sql", import.meta.url), "utf8") + readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8")); }
export async function hashPassword(pw) {
  const salt = randomBytes(16); const h = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${salt.toString("base64url")}$${h.toString("base64url")}`;
}
