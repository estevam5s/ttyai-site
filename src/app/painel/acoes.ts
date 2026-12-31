"use server";
import { revalidatePath } from "next/cache";
import { audit, requireDono } from "@/lib/auth";
import { q } from "@/lib/db";
import { AUTH, CONFIG, MOTOR } from "@/lib/motor";
import type { Resposta } from "@/components/painel/ui";
export async function encerrarSessao(fd: FormData) {
  const a = await requireDono(), id = Number(fd.get("id")) || null;
  await q(id ? "update sessions set revoked_at=now() where admin_id=$1 and id=$2" : "update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, id ?? a.session_id]);
  await audit(a.id, "encerrar_sessao", String(id ?? "outras")); revalidatePath("/painel/seguranca");
}
export async function mensagem(fd: FormData) {
  const a = await requireDono(), id = Number(fd.get("id")), o = String(fd.get("o"));
  if (o === "apagar") await q("delete from mensagens where id=$1", [id]); else await q("update mensagens set lida = not lida where id=$1", [id]);
  await audit(a.id, `mensagem_${o === "apagar" ? "apagada" : "marcada"}`, String(id)); revalidatePath("/painel", "layout");
}
export async function mudarNome(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireDono(), n = String(fd.get("nome") ?? "").trim().slice(0, 80); if (n.length < 2) return { erro: "Escreva o nome." };
  await q("update admins set name=$2 where id=$1", [a.id, n]); await audit(a.id, "mudar_nome", n); revalidatePath("/painel", "layout"); return { ok: "Nome guardado." };
}
/** O arquivo de configuração da ttyai no servidor. Só aceita JSON válido: um arquivo quebrado impediria o serviço de subir. */

export async function guardarConfig(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireDono(), t = String(fd.get("config") ?? "").slice(0, 60_000); let j: unknown; try { j = JSON.parse(t); } catch (e) { return { erro: `O texto não é um JSON válido: ${(e as Error).message}` }; } if (!j || typeof j !== "object" || Array.isArray(j)) return { erro: "A configuração precisa ser um objeto." };
  if (/nvapi-|sk-[A-Za-z0-9]{16}|gh[pous]_/.test(t)) return { erro: "Não guarde chave neste arquivo. Use a tela Modelos." };
  try { const r = await fetch(`${MOTOR}/api/experimental/fs/write?path=${encodeURIComponent(CONFIG)}`, { method: "POST", headers: { authorization: AUTH, "content-type": "application/octet-stream" }, body: JSON.stringify(j, null, 2) + "\n", signal: AbortSignal.timeout(10_000) }); if (!r.ok) return { erro: `A ttyai recusou a gravação (${r.status}).` }; } catch { return { erro: "A ttyai não respondeu." }; }
  await audit(a.id, "mudar_configuracao"); revalidatePath("/painel/ajustes"); return { ok: "Configuração guardada. Vale para as próximas conversas." };
}
