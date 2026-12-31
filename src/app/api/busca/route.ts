import { BARRA, COMANDOS, DOCS, INDICE, PROCURADOS, SKILLS } from "@/lib/dados";
import { MCP } from "@/dados/mcp";
import { posts } from "@/lib/blog";
export const dynamic = "force-static";
export function GET() {
  const o = (i: string) => { const k = PROCURADOS.indexOf(i); return k < 0 ? 99 : k; };
  return Response.json([
    ["Instalar", "macOS, Windows e Linux", "/instalar", "Página"], ["Começar", "Da instalação ao primeiro pedido", "/comecar", "Página"], ["Usar de longe", "Terminal pelo navegador", "/remoto", "Página"],
    ...BARRA.filter((b) => b.tipo === "pedido").map((b) => [`/${b.nome}`, b.desc, `/comandos/${b.nome}`, "Pedido"]),
    ["Temas", "Cores do terminal", "/temas", "Página"], ["Atalhos", "Teclado", "/atalhos", "Página"], ["Ferramentas", "O que o agente pode usar", "/ferramentas", "Página"], ["Perguntas frequentes", "Preço, dados, origem", "/perguntas", "Página"], ["Suporte", "Falar com a gente", "/suporte", "Página"], ["De onde vem o código", "opencode, licença MIT", "/origem", "Página"], ["Novidades", "Versões", "/novidades", "Página"],
    ...BARRA.filter((b) => b.tipo === "programa").map((b) => [`/${b.nome}`, [b.desc, ...b.outros.map((x) => `/${x}`)].join(", "), "/docs/cli-tui", "Na tela"]),
    ...COMANDOS.map((c) => [`ttyai ${c.nome}`, c.desc, `/comandos/cli/${c.slug}`, "Terminal"]), ...DOCS.map((d) => [d.titulo, d.desc.slice(0, 110), `/docs/${d.slug}`, "Documentação"]),
    ...SKILLS.map((s) => [s.nome, s.titulo, `/skills/${s.nome}`, "Skill"]), ...MCP.map((m) => [m.nome, m.d, `/mcp/${m.id}`, "MCP"]), ...posts().map((p) => [p.titulo, p.resumo, `/blog/${p.slug}`, "Blog"]),
    ...[...INDICE].sort((a, b) => o(a.id) - o(b.id)).map((p) => [p.nome, `${p.n} modelos`, `/modelos/${p.id}`, "Provedor"]),
  ], { headers: { "cache-control": "public, max-age=3600" } });
}
