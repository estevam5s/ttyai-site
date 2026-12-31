"use server";
import { headers } from "next/headers";
import { q } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { ASSUNTOS } from "./assuntos";
export type R = { ok?: boolean; erro?: string; v?: Record<string, string> } | undefined;
export async function enviar(_: R, fd: FormData): Promise<R> {
  const g = (k: string, n: number) => String(fd.get(k) ?? "").trim().slice(0, n), v = { nome: g("nome", 90), email: g("email", 160).toLowerCase(), assunto: g("assunto", 40), texto: g("texto", 4000) };
  if (g("site", 50)) return { ok: true }; // campo escondido: só robô preenche
  if (v.nome.length < 2) return { erro: "Diga o seu nome.", v }; if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v.email)) return { erro: "Confira o e-mail: é por ele que a resposta chega.", v }; if (!ASSUNTOS.includes(v.assunto)) return { erro: "Escolha um assunto.", v }; if (v.texto.length < 12) return { erro: "Conte um pouco mais.", v };
  const h = await headers(), ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "sem-ip"; if (!dentroDoLimite(`contato:${ip}`, 4, 3600)) return { erro: "Você já mandou algumas mensagens. Espere uma hora.", v };
  try { await q("insert into mensagens (nome,email,assunto,texto) values ($1,$2,$3,$4)", [v.nome, v.email, v.assunto, v.texto]); return { ok: true }; } catch { return { erro: "Não consegui guardar a mensagem. Tente de novo em instantes.", v }; }
}
