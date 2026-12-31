import { RAIZ } from "@/lib/motor";
import { PageTitle } from "@/components/painel/ui";
import { Arquivos } from "@/components/painel/arquivos";
export const metadata = { title: "Arquivos" };
export default async function P({ searchParams }: { searchParams: Promise<{ dir?: string }> }) { const d = (await searchParams).dir, i = d && (d === RAIZ || d.startsWith(`${RAIZ}/`)) && !d.includes("..") ? d : RAIZ; return <><PageTitle title="Arquivos" sub="O que está nos projetos. Edite, guarde com ⌘S, solte arquivos na lista para enviar." /><Arquivos key={i} raiz={RAIZ} inicial={i} /></>; }
