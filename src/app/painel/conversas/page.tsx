import { motor, RAIZ } from "@/lib/motor";
import type { Projeto, Sessao } from "@/components/painel/motor";
import { PageTitle } from "@/components/painel/ui";
import { Lista, Nova } from "@/components/painel/conversas";
export const metadata = { title: "Conversas" };
export default async function P({ searchParams }: { searchParams: Promise<{ dir?: string; pedido?: string }> }) {
  const [s, p, x] = await Promise.all([motor<{ data: Sessao[] }>("/api/session?limit=100&order=desc"), motor<Projeto[]>("/api/project"), searchParams]);
  return <><PageTitle title="Conversas" sub="Peça daqui ou do terminal: as duas telas mostram as mesmas conversas." /><div className="grid gap-4"><Nova raiz={RAIZ} projetos={p ?? []} dir={x.dir?.startsWith(RAIZ) ? x.dir : undefined} texto={/^[\w-]{1,60}$/.test(x.pedido ?? "") ? `/${x.pedido} ` : ""} /><Lista inicial={s?.data ?? []} /></div></>;
}
