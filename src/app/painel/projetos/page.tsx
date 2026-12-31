import { motor, RAIZ } from "@/lib/motor";
import type { Projeto, Sessao } from "@/components/painel/motor";
import { PageTitle } from "@/components/painel/ui";
import { Projetos } from "@/components/painel/projetos";
export const metadata = { title: "Projetos" };
export default async function P() { const [p, s] = await Promise.all([motor<Projeto[]>("/api/project"), motor<{ data: Sessao[] }>("/api/session?limit=200&order=desc")]), c: Record<string, number> = {}; s?.data.filter((x) => !x.parentID).forEach((x) => { c[x.location.directory] = (c[x.location.directory] ?? 0) + 1; }); return <><PageTitle title="Projetos" sub={`As pastas em ${RAIZ}, dentro do contêiner da ttyai.`} /><Projetos raiz={RAIZ} inicial={p ?? []} conversas={c} /></>; }
