import "server-only";
const m = new Map<string, { n: number; ate: number }>();
/** Limite simples na memória: `n` pedidos por `seg` segundos para cada chave. */
export function dentroDoLimite(chave: string, n: number, seg: number) {
  const t = Date.now(); if (m.size > 5000) for (const [k, v] of m) if (v.ate < t) m.delete(k);
  const x = m.get(chave); if (!x || x.ate < t) { m.set(chave, { n: 1, ate: t + seg * 1000 }); return true; }
  return ++x.n <= n;
}
/** O Traefik põe o IP de quem chegou por último na lista; o primeiro valor pode ser forjado pelo visitante. */
export const ipDe = (r: Request) => r.headers.get("x-real-ip") || r.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "sem-ip";
