import { motor, RAIZ } from "@/lib/motor";
import type { Projeto } from "@/components/painel/motor";
import { PageTitle } from "@/components/painel/ui";
import { Terminais } from "@/components/painel/terminal";
export const metadata = { title: "Terminal" };
export default async function P({ searchParams }: { searchParams: Promise<{ dir?: string; clonar?: string; sessao?: string }> }) {
  const s = await searchParams, u = /^https:\/\/[\w.-]+\/[\w./~-]+$/.test(s.clonar ?? "") ? s.clonar : undefined;
  return <><PageTitle title="Terminal" sub="A ttyai de verdade, rodando no servidor. Feche o navegador e ela continua: ao voltar, a aba está aqui." /><Terminais raiz={RAIZ} projetos={(await motor<Projeto[]>("/api/project")) ?? []} inicial={{ dir: s.dir?.startsWith(RAIZ) ? s.dir : undefined, clonar: u, sessao: /^ses_\w+$/.test(s.sessao ?? "") ? s.sessao : undefined }} /></>;
}
