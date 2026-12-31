import "server-only";
/** Fala com o serviço da ttyai, que roda em outro contêiner e só atende na rede interna. */
export const MOTOR = process.env.TTYAI_URL || "http://ttyai-cli:4096";
export const AUTH = `Basic ${Buffer.from(`opencode:${process.env.TTYAI_SENHA ?? ""}`).toString("base64")}`;
export const RAIZ = process.env.TTYAI_RAIZ || "/projetos";
export async function motor<T>(p: string, init: RequestInit = {}): Promise<T | null> {
  try { const r = await fetch(MOTOR + p, { ...init, cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { authorization: AUTH, ...init.headers } }); return r.ok ? ((await r.json()) as T) : null; } catch { return null; }
}
export const local = (d: string) => `location%5Bdirectory%5D=${encodeURIComponent(d)}`;
export const CONFIG_DIR = process.env.TTYAI_CONFIG_DIR || "/dados/config/ttyai";
export const CONFIG = `${CONFIG_DIR}/ttyai.json`;
