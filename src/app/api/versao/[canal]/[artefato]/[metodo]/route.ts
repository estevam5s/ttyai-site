import { ALVOS, URL_SITE, VERSAO, VERSAO_DATA } from "@/lib/marca";
import { pacotes } from "@/lib/pacotes";
export const dynamic = "force-dynamic";
/** O programa pergunta aqui se há versão nova. O formato é o que o atualizador dele espera. */
export async function GET() {
  const p = await pacotes();
  return Response.json({ version: VERSAO, metadata: { package: "@ttyai/cli" }, data: VERSAO_DATA, novidades: `${URL_SITE}/novidades`, pacotes: ALVOS.filter((a) => p[a.id]).map((a) => ({ alvo: a.id, url: `${URL_SITE}/baixar/${VERSAO}/${p[a.id].arquivo}`, sha256: p[a.id].sha256, bytes: p[a.id].bytes })) }, { headers: { "cache-control": "no-store" } });
}
