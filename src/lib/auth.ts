import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { q, one } from "./db";
import { sha256, token, verifyPassword } from "./crypto";
import { abrirEtapa, estado, POLITICA, temSegunda, type Metodo } from "./seguranca";

export const COOKIE = "ttyai_sessao";
export const COOKIE_ETAPA = `${COOKIE}_etapa`;
const HOURS = 12;

export type Admin = { id: number; email: string; name: string; role: string; session_id: number };

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "desconhecido").trim();
}

export async function audit(adminId: number | null, action: string, target?: string, detail: object = {}) {
  await q("insert into audit_log (admin_id, action, target, detail, ip) values ($1,$2,$3,$4,$5)", [
    adminId, action, target ?? null, JSON.stringify(detail), await clientIp(),
  ]);
}

/** Bloqueio: 5 falhas por conta ou 20 por IP em 15 minutos. */
export async function bloqueado(quem: string | null, ip: string): Promise<boolean> {
  const r = await one<{ by_email: string; by_ip: string }>(
    `select
       count(*) filter (where email = $1) as by_email,
       count(*) filter (where ip = $2)    as by_ip
     from login_attempts where not ok and at > now() - interval '15 minutes'`,
    [quem, ip],
  );
  return Number(r?.by_email) >= 5 || Number(r?.by_ip) >= 20;
}
export const registrarTentativa = (quem: string, ip: string, ok: boolean) =>
  q("insert into login_attempts (email, ip, ok) values ($1,$2,$3)", [quem, ip, ok]);

const cookieSeguro = (maxAge: number) => ({
  httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge,
});

/** Só chega aqui quem já passou por todas as etapas. */
export async function abrirSessao(adminId: number, metodo: Metodo) {
  const raw = token(), ip = await clientIp();
  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  await q(
    `insert into sessions (admin_id, token_hash, ip, user_agent, expires_at, method, confirmed_at, confirmed_by)
     values ($1,$2,$3,$4, now() + interval '${HOURS} hours', $5, now(), $5)`,
    [adminId, sha256(raw), ip, ua, metodo],
  );
  const a = await one<{ email: string }>("update admins set last_login_at = now() where id = $1 returning email", [adminId]);
  await audit(adminId, "login", a?.email, { metodo });
  (await cookies()).set(COOKIE, raw, cookieSeguro(HOURS * 3600));
}

/** A pessoa provou que é ela nos últimos 10 minutos (opcionalmente, com um método específico). */
export async function confirmada(sessao: number, metodo?: Metodo) {
  return !!(await one(
    `select 1 from sessions where id=$1 and confirmed_at > now() - interval '${POLITICA.confirmacaoMinutos} minutes' and ($2::text is null or confirmed_by=$2)`,
    [sessao, metodo ?? null]));
}
export const marcarConfirmada = (sessao: number, metodo: Metodo) =>
  q("update sessions set confirmed_at=now(), confirmed_by=$2 where id=$1", [sessao, metodo]);

export async function login(emailRaw: string, password: string) {
  const email = emailRaw.trim().toLowerCase();
  const ip = await clientIp();
  if (await bloqueado(email, ip)) return { ok: false as const, error: "Muitas tentativas. Espere 15 minutos." };
  const admin = await one<{ id: number; password_hash: string; suspenso: boolean }>("select id, password_hash, suspenso from admins where email = $1", [email]);
  // compara mesmo sem usuário, para o tempo de resposta não revelar se o e-mail existe
  const ok = await verifyPassword(password, admin?.password_hash ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA$" + "A".repeat(86));
  await registrarTentativa(email, ip, ok && !!admin);
  if (!ok || !admin) return { ok: false as const, error: "E-mail ou senha incorretos." };
  if (admin.suspenso) return { ok: false as const, error: "Esta conta está suspensa. Escreva pela página de suporte." };

  if (temSegunda(await estado(admin.id))) {
    (await cookies()).set(COOKIE_ETAPA, await abrirEtapa(admin.id, ip), cookieSeguro(600));
    await audit(admin.id, "senha_certa", email);
    return { ok: true as const, etapa: true };
  }
  await abrirSessao(admin.id, "senha");
  return { ok: true as const, etapa: false };
}

export async function currentAdmin(): Promise<Admin | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const a = await one<Admin>(
    `select a.id, a.email, a.name, a.role, s.id as session_id
       from sessions s join admins a on a.id = s.admin_id left join admin_security g on g.admin_id = a.id
      where not a.suspenso and s.token_hash = $1 and s.revoked_at is null and s.expires_at > now()
        and (coalesce(g.idle_minutes, 0) = 0 or s.last_seen_at > now() - make_interval(mins => g.idle_minutes))`,
    [sha256(raw)],
  );
  if (a) await q("update sessions set last_seen_at = now() where id = $1 and last_seen_at < now() - interval '1 minute'", [a.session_id]);
  return a;
}

export async function requireAdmin(): Promise<Admin> {
  const a = await currentAdmin();
  if (!a) redirect("/login");
  return a;
}

/** O painel inteiro roda comando no servidor: só administrador entra. */
export async function requireDono(): Promise<Admin> {
  const a = await requireAdmin();
  if (a.role !== "admin") redirect("/");
  return a;
}

export async function logout() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (raw) await q("update sessions set revoked_at = now() where token_hash = $1", [sha256(raw)]);
  (await cookies()).delete(COOKIE);
}
