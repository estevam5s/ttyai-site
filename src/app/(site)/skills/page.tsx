import type { Metadata } from "next";
import { SKILLS } from "@/lib/dados";
import { Cruz, Secao, Titulo } from "@/components/site/casca";
import { Catalogo } from "@/components/site/filtro";
import { Comando } from "@/components/site/comando";
export const metadata: Metadata = { title: "Skills", description: "Instruções prontas que a ttyai carrega quando a tarefa pede: segurança, cobrança, infraestrutura, interface e rotina.", alternates: { canonical: "/skills" } };
export default function Skills() {
  return <><Titulo t="Skills" s="Uma skill é uma pasta com instruções. O agente lê a descrição e só carrega o resto quando a tarefa combina. As desta lista ficam no Ofício, a loja de skills do mesmo autor." /><div className="caixa py-12"><Catalogo itens={SKILLS.map((s) => ({ t: s.nome, d: s.resumo, h: `/skills/${s.nome}`, selo: s.autor, g: s.categoria }))} grupos={[...new Set(SKILLS.map((s) => s.categoria))]} dica="Procurar uma skill" /></div>
    <Secao faixa t="Onde a ttyai procura"><div className="grid gap-10 lg:grid-cols-2"><p className="text-[16px] text-[var(--t2)]">Em <code className="font-mono text-[14px]">~/.config/ttyai/skills</code> para todos os projetos e em <code className="font-mono text-[14px]">.ttyai/skills</code> para um só. Ela também lê <code className="font-mono text-[14px]">.claude/skills</code> e <code className="font-mono text-[14px]">.agents/skills</code>, então o que você já usa em outro agente continua valendo.</p><div><Comando sinal=">" c="/skills" /><p className="mt-3 text-[15px] text-[var(--t2)]">Lista as que estão instaladas.</p></div></div></Secao><Cruz l={[["/docs/skills", "Escrever uma skill"], ["https://oficio.77-216-203-35.sslip.io", "Abrir o Ofício"], ["/mcp", "Servidores MCP"]]} /></>;
}
