import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MCP } from "@/dados/mcp";
import { md } from "@/lib/md";
import { Titulo } from "@/components/site/casca";
import { Comando } from "@/components/site/comando";
export const dynamicParams = false;
export const generateStaticParams = () => MCP.map((m) => ({ id: m.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params, m = MCP.find((x) => x.id === id); return m ? { title: `${m.nome} na ttyai (MCP)`, description: `${m.d} Configuração pronta para a ttyai.`, alternates: { canonical: `/mcp/${id}` } } : {}; }
export default async function UmMcp({ params }: P) {
  const { id } = await params, m = MCP.find((x) => x.id === id); if (!m) notFound();
  const c = m.url ? { type: "remote", url: m.url } : { type: "local", command: m.cmd };
  const { html } = await md(`Em \`ttyai.jsonc\`, na raiz do projeto, ou em \`~/.config/ttyai/ttyai.jsonc\`, para todos:\n\n\`\`\`jsonc title="ttyai.jsonc"\n${JSON.stringify({ mcp: { servers: { [m.id]: c } } }, null, 2)}\n\`\`\`\n\nSalvou? Dentro da ttyai, \`/recarregar\` lê a configuração de novo e \`/mcps\` mostra se conectou.`);
  return <><Titulo trilha={[["/mcp", "Servidores MCP"]]} t={m.nome} s={m.d} /><div className="caixa max-w-[960px] py-12">{m.url && <><h2 className="barra mb-5">Com um comando</h2><Comando c={`ttyai mcp add ${m.id} --url ${m.url}`} /><p className="mb-12 mt-4 text-[16px] text-[var(--t2)]">Vale para o projeto da pasta. Com <code className="font-mono text-[14px]">--global</code>, para todos.</p></>}<h2 className="barra mb-5">Pelo arquivo de configuração</h2><div className="md" dangerouslySetInnerHTML={{ __html: html }} />{m.login && <><h2 className="barra mb-5 mt-12">Entrar</h2><Comando c={`ttyai mcp auth ${m.id}`} /><p className="mt-4 text-[16px] text-[var(--t2)]">Abre o navegador para você autorizar. A credencial fica no seu computador.</p></>}<p className="painel mt-12 text-[15.5px] text-[var(--t2)]">{m.nota} O servidor é mantido pelo fornecedor. Endereço conferido em 31/12/2026.</p></div></>;
}
