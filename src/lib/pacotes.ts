import "server-only";
import { open, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { ALVOS, VERSAO } from "./marca";
/** Os pacotes ficam num volume, fora da imagem: DADOS/pacotes/<versão>/ttyai-<alvo>.tar.gz e SOMAS.txt. */
export const PASTA = path.join(process.env.DADOS || "./dados", "pacotes");
export type Pacote = { arquivo: string; bytes: number; sha256: string };
const c = new Map<string, { em: number; v: Record<string, Pacote> }>();
export async function pacotes(versao: string = VERSAO): Promise<Record<string, Pacote>> {
  if (!/^\d+\.\d+\.\d+$/.test(versao)) return {};
  const g = c.get(versao); if (g && Date.now() - g.em < 60_000) return g.v;
  const v: Record<string, Pacote> = {};
  try { const s = Object.fromEntries((await readFile(path.join(PASTA, versao, "SOMAS.txt"), "utf8")).trim().split("\n").map((l) => l.split(/\s+\*?/).reverse()));
    for (const a of ALVOS) { const arquivo = `ttyai-${a.id}.tar.gz`; if (s[arquivo]) try { v[a.id] = { arquivo, bytes: (await stat(path.join(PASTA, versao, arquivo))).size, sha256: s[arquivo] }; } catch {} } } catch {}
  if (c.size > 50) c.clear(); c.set(versao, { em: Date.now(), v }); return v;
}
export const tamanho = (b: number) => `${(b / 1048576).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MB`;
export const abre = (versao: string, arquivo: string) => open(path.join(PASTA, versao, arquivo), "r");
