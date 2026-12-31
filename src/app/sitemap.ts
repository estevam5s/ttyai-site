import type { MetadataRoute } from "next";
import { URL_SITE, VERSAO_DATA } from "@/lib/marca";
import { BARRA, COMANDOS, DOCS, INDICE, SKILLS } from "@/lib/dados";
import { MCP } from "@/dados/mcp";
import { posts } from "@/lib/blog";
import { LEGAL } from "@/lib/legal";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/comecar", "/instalar", "/comandos", "/modelos", "/skills", "/mcp", "/ferramentas", "/temas", "/atalhos", "/remoto", "/docs", "/blog", "/novidades", "/perguntas", "/suporte", "/sobre", "/origem", "/contribuir", "/legal", ...BARRA.filter((b) => b.tipo === "pedido").map((b) => `/comandos/${b.nome}`), ...COMANDOS.map((c) => `/comandos/cli/${c.slug}`), ...DOCS.map((d) => `/docs/${d.slug}`), ...SKILLS.map((s) => `/skills/${s.nome}`), ...MCP.map((m) => `/mcp/${m.id}`), ...posts().map((p) => `/blog/${p.slug}`), ...LEGAL.map((d) => `/legal/${d.slug}`), ...INDICE.map((p) => `/modelos/${encodeURIComponent(p.id)}`)].map((u) => ({ url: URL_SITE + u, lastModified: VERSAO_DATA }));
}
