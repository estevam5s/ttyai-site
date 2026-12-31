export const num = (n: number | string | null | undefined) => (n == null ? "0" : Number(n).toLocaleString("pt-BR"));
export function compact(n: number | string | null | undefined) {
  const v = Number(n ?? 0);
  if (v >= 1e6) return `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(".", ",")} mi`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace(".", ",")} mil`;
  return String(Math.round(v));
}
export function bytes(n: number | string) {
  const v = Number(n);
  if (v >= 1048576) return `${(v / 1048576).toFixed(1).replace(".", ",")} MB`;
  if (v >= 1024) return `${Math.round(v / 1024)} KB`;
  return `${v} B`;
}
export function date(d: string | Date | null | undefined) {
  if (!d) return "nunca";
  return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" });
}
export function dateTime(d: string | Date | null | undefined) {
  if (!d) return "nunca";
  return new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}
export function ago(d: string | Date | null | undefined) {
  if (!d) return "nunca";
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "agora";
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  const dd = Math.round(s / 86400);
  if (dd < 31) return dd === 1 ? "ontem" : `há ${dd} dias`;
  if (dd < 365) return `há ${Math.round(dd / 30)} meses`;
  const y = Math.round(dd / 365);
  return y === 1 ? "há 1 ano" : `há ${y} anos`;
}
