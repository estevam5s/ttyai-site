import type { Metadata } from "next";
import { MCP } from "@/dados/mcp";
import { Cruz, Titulo } from "@/components/site/casca";
import { Catalogo } from "@/components/site/filtro";
export const metadata: Metadata = { title: "Servidores MCP", description: "Servidores MCP para ligar na ttyai, com a configuração pronta: GitHub, Supabase, Playwright, Figma, Linear e outros.", alternates: { canonical: "/mcp" } };
export default function PaginaMcp() { return <><Titulo t="Servidores MCP" s="MCP é o jeito padrão de dar ao agente acesso a um serviço de fora. Escolha um, copie a configuração e pronto. Cada servidor é do próprio fornecedor." /><div className="caixa py-12"><Catalogo itens={MCP.map((m) => ({ t: m.nome, d: m.d, h: `/mcp/${m.id}`, selo: m.login ? "Pede login" : m.cmd ? "Roda aqui" : "Sem conta", g: m.g }))} grupos={[...new Set(MCP.map((m) => m.g))]} dica="Procurar um servidor" /></div><Cruz l={[["/docs/mcp-servers", "Configurar MCP"], ["/docs/permissions", "Limitar o acesso"], ["/skills", "Skills"]]} /></>; }
