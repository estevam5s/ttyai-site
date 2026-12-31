// Cria ou redefine um admin. Uso: ADMIN_EMAIL=... ADMIN_NAME=... ADMIN_PASSWORD=... node scripts/criar-admin.mjs
import { pool, migrate, hashPassword } from "./_lib.mjs";
const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const name = process.env.ADMIN_NAME || "Administrador";
const pw = process.env.ADMIN_PASSWORD || "";
if (!email || pw.length < 12) { console.error("Informe ADMIN_EMAIL e ADMIN_PASSWORD (12+ caracteres)."); process.exit(1); }
await migrate();
await pool.query(
  `insert into admins (email, name, password_hash, role) values ($1,$2,$3,'admin')
   on conflict (email) do update set password_hash = excluded.password_hash, name = excluded.name, password_changed_at = now()`,
  [email, name, await hashPassword(pw)]);
await pool.query("update sessions set revoked_at = now() where admin_id = (select id from admins where email=$1) and revoked_at is null", [email]);
console.log("admin pronto:", email);
await pool.end();
