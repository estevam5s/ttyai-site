import "server-only";
import { Marked } from "marked";
import { createHighlighter, type Highlighter } from "shiki";
let h: Promise<Highlighter> | undefined;
const LINGUAS = ["bash", "json", "jsonc", "typescript", "tsx", "javascript", "markdown", "yaml", "toml", "powershell", "python", "lua", "text", "html", "css", "dockerfile", "ini"];
const APELIDO: Record<string, string> = { sh: "bash", shell: "bash", zsh: "bash", ts: "typescript", js: "javascript", md: "markdown", mdx: "markdown", yml: "yaml", txt: "text", ps1: "powershell", json5: "jsonc", mermaid: "text" };
export const ancora = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/<[^>]+>|`/g, "").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export type Sumario = [nivel: number, texto: string, id: string][];
/** Markdown para HTML, com código colorido no servidor. `seguro` é para texto escrito por modelo: nada de HTML, imagem ou link que rode script. */
export async function md(fonte: string, seguro = false): Promise<{ html: string; sumario: Sumario }> {
  h ??= createHighlighter({ themes: ["vitesse-dark"], langs: LINGUAS });
  const s = await h, sumario: Sumario = [], usados = new Map<string, number>(), m = new Marked({ gfm: true });
  m.use({ renderer: {
    code({ text, lang }) { const [l0 = "text", ...r] = (lang ?? "").split(/\s+/), l = APELIDO[l0] ?? l0, tit = r.join(" ").match(/title="([^"]+)"/)?.[1]; const html = s.codeToHtml(text, { lang: LINGUAS.includes(l) ? l : "text", theme: "vitesse-dark" }).replace("<pre ", '<pre data-copia tabindex="0" '); return (tit ? `<span class="arquivo">${esc(tit)}</span>` : "") + html; },
    heading({ tokens, depth }) { const t = this.parser.parseInline(tokens), puro = t.replace(/<[^>]+>/g, ""); let id = ancora(puro) || "secao"; const v = usados.get(id) ?? 0; usados.set(id, v + 1); if (v) id += `-${v}`; if (depth <= 3) sumario.push([depth, puro, id]); return `<h${depth} id="${id}"><a class="ancora" href="#${id}">${t}</a></h${depth}>`; },
    table(tok) { const c = (x: { tokens: never[] }, t: string) => `<${t}>${this.parser.parseInline(x.tokens)}</${t}>`; return `<div class="rolar"><table><thead><tr>${tok.header.map((x) => c(x as never, "th")).join("")}</tr></thead><tbody>${tok.rows.map((r) => `<tr>${r.map((x) => c(x as never, "td")).join("")}</tr>`).join("")}</tbody></table></div>`; },
    link({ href, tokens }) { if (seguro && !/^(https?:|mailto:|#)/i.test(href.trim())) return this.parser.parseInline(tokens); const f = /^https?:/.test(href); return `<a href="${esc(href)}"${f ? ' rel="noopener"' : ""}>${this.parser.parseInline(tokens)}</a>`; },
    image({ href, text }) { return seguro ? esc(text || href) : `<img src="${esc(href)}" alt="${esc(text)}" loading="lazy">`; },
    html({ text }) { return !seguro && /^<\/?(div|br|kbd|sup|sub|details|summary|b|i|em|strong|code)\b/i.test(text.trim()) ? text : esc(text); },
  } });
  const partes = seguro ? [fonte] : fonte.split(/<Callout[^>]*>([\s\S]*?)<\/Callout>/g);
  let html = ""; for (let i = 0; i < partes.length; i++) { const p = seguro ? partes[i] : i % 2 ? partes[i].replace(/^ {2}/gm, "") : partes[i].replace(/<Card[\s\S]*?\/>|<\/?Card[^>]*>/g, ""); const x = await m.parse(p); html += i % 2 ? `<div class="aviso">${x}</div>` : x; }
  return { html, sumario };
}
