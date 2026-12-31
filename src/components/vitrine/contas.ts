// Contas de período do painel. Datas são sempre texto AAAA-MM-DD: nada passa por new Date("AAAA-MM-DD"), que no Brasil vira o dia anterior.
export type Dias = Record<string, number>;
export type Tipo = "soma" | "ultimo" | "media";
export type Formato = "n" | "brl" | "usd" | "pct" | "h";
export type Periodo = { de: string; ate: string };

const dois = (n: number) => String(n).padStart(2, "0");
const paraData = (d: string) => { const [a, m, x] = d.split("-").map(Number); return new Date(Date.UTC(a, m - 1, x)); };
const paraTexto = (d: Date) => `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}`;
export const somar = (d: string, n: number) => { const x = paraData(d); x.setUTCDate(x.getUTCDate() + n); return paraTexto(x); };
export const entre = (a: string, b: string) => Math.round((+paraData(b) - +paraData(a)) / 864e5);
export const listar = (p: Periodo) => Array.from({ length: Math.max(1, entre(p.de, p.ate) + 1) }, (_, i) => somar(p.de, i));
/** Dia de hoje em São Paulo. */
export const hojeSP = (d = new Date()) => d.toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
/** Dia, em São Paulo, de um instante vindo do banco. Texto que já é só a data volta igual. */
export const diaDe = (v: string | number | Date) => (typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? v : hojeSP(new Date(v)));

export const PRESETS = [["7", "Últimos 7 dias"], ["30", "Últimos 30 dias"], ["90", "Últimos 90 dias"], ["mes", "Este mês"], ["passado", "Mês passado"], ["ano", "Este ano"], ["365", "Últimos 12 meses"]] as const;
export function periodo(chave: string, hoje: string): Periodo {
  if (chave === "mes") return { de: hoje.slice(0, 8) + "01", ate: hoje };
  if (chave === "ano") return { de: hoje.slice(0, 5) + "01-01", ate: hoje };
  if (chave === "passado") { const fim = somar(hoje.slice(0, 8) + "01", -1); return { de: fim.slice(0, 8) + "01", ate: fim }; }
  return { de: somar(hoje, 1 - Math.max(1, Number(chave) || 30)), ate: hoje };
}
export const anterior = (p: Periodo): Periodo => { const n = entre(p.de, p.ate) + 1; return { de: somar(p.de, -n), ate: somar(p.de, -1) }; };
export function anoAntes(p: Periodo): Periodo {
  const f = (d: string) => { const a = Number(d.slice(0, 4)) - 1; return paraTexto(paraData(`${a}-${d.slice(5) === "02-29" ? "02-28" : d.slice(5)}`)); };
  const de = f(p.de); return { de, ate: somar(de, entre(p.de, p.ate)) };
}

export function valor(dias: Dias, p: Periodo, tipo: Tipo = "soma") {
  if (tipo === "ultimo") { const k = Object.keys(dias).filter((d) => d <= p.ate).sort().pop(); return k ? dias[k] : 0; }
  const v = listar(p).map((d) => dias[d]);
  if (tipo === "media") { const c = v.filter((x) => x !== undefined); return c.length ? c.reduce((s, x) => s + x, 0) / c.length : 0; }
  return v.reduce((s, x) => s + (x ?? 0), 0);
}
export type Ponto = { rotulo: string; dica: string; n: number; de: string; ate: string };
const curto = (d: string) => `${Number(d.slice(8))} ${["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(d.slice(5, 7)) - 1]}`;
export const intervalo = (p: Periodo) => (p.de === p.ate ? `${curto(p.de)} ${p.de.slice(0, 4)}` : `${curto(p.de)}${p.de.slice(0, 4) === p.ate.slice(0, 4) ? "" : ` ${p.de.slice(0, 4)}`} a ${curto(p.ate)} ${p.ate.slice(0, 4)}`);
/** Um ponto por dia até 62 dias, por semana até 200 e por mês depois disso. */
export function pontos(dias: Dias, p: Periodo, tipo: Tipo = "soma"): Ponto[] {
  const n = entre(p.de, p.ate) + 1;
  const faixas: Periodo[] = [];
  if (n <= 62) for (const d of listar(p)) faixas.push({ de: d, ate: d });
  else if (n <= 200) for (let d = p.de; d <= p.ate; d = somar(d, 7)) { const f = somar(d, 6); faixas.push({ de: d, ate: f < p.ate ? f : p.ate }); }
  else for (let d = p.de; d <= p.ate; ) { const prox = somar(d.slice(0, 8) + "01", 32).slice(0, 8) + "01", f = somar(prox, -1); faixas.push({ de: d, ate: f < p.ate ? f : p.ate }); d = prox; }
  return faixas.map((f) => ({ ...f, rotulo: n > 200 ? curto(f.de).split(" ")[1] : curto(f.de), dica: intervalo(f), n: valor(dias, f, tipo) }));
}
export function variacao(agora: number, antes: number) { if (!antes) return null; return Math.round(((agora - antes) / Math.abs(antes)) * 100); }
export function teto(n: number) { if (n <= 4) return Math.max(1, Math.ceil(n)); const p = 10 ** Math.floor(Math.log10(n)), m = n / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p; }
export function formatar(n: number, f: Formato = "n", breve = false) {
  if (f === "pct") return `${n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
  if (f === "h") return `${n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h`;
  const o: Intl.NumberFormatOptions = breve && Math.abs(n) >= 1e4 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: f === "n" ? 1 : 2, minimumFractionDigits: f === "n" || breve ? 0 : 2 };
  return n.toLocaleString("pt-BR", f === "n" ? o : { ...o, style: "currency", currency: f === "brl" ? "BRL" : "USD" });
}
/** Junta registros por dia: porDia(lista, x => x.created_at) ou somando um campo. */
export function porDia<T>(l: readonly T[], quando: (x: T) => string | number | Date | null | undefined, quanto: (x: T) => number = () => 1): Dias {
  const r: Dias = {};
  for (const x of l) { const q = quando(x); if (q === null || q === undefined || q === "") continue; const d = diaDe(q); r[d] = (r[d] ?? 0) + quanto(x); }
  return r;
}
/** Quebra uma lista por nome, com os dias de cada um. */
export function quebrar<T>(l: readonly T[], nome: (x: T) => string, quando: (x: T) => string | number | Date | null | undefined, quanto: (x: T) => number = () => 1) {
  const m = new Map<string, T[]>();
  for (const x of l) { const k = nome(x); m.set(k, [...(m.get(k) ?? []), x]); }
  return Array.from(m).map(([k, v]) => ({ nome: k, dias: porDia(v, quando, quanto) }));
}
