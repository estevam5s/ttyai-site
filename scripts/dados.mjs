// Tira do próprio programa o que o site mostra: comandos, pedidos com barra, provedores, modelos, temas, atalhos e documentação.
// Uso: node scripts/dados.mjs <pasta do código da ttyai> <executável da ttyai>
import { readFileSync as ler, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
const [, , R, EXE] = process.argv, S = path.resolve("src/dados");
const grava = (n, d) => { writeFileSync(path.join(S, `${n}.json`), JSON.stringify(d)); console.log(n, Array.isArray(d) ? d.length : Object.keys(d).length); };
const arquivos = (d, r = []) => { for (const e of readdirSync(d, { withFileTypes: true })) e.isDirectory() ? arquivos(path.join(d, e.name), r) : r.push(path.join(d, e.name)); return r; };
const PT = { ...JSON.parse(ler(`${R}/ttyai/pt.json`, "utf8")), ...JSON.parse(ler(new URL("atalhos-pt.json", import.meta.url), "utf8")) };

// ---- comandos do programa, lidos do --help de cada um
const GLOBAIS = { "Show help information": "Mostra a ajuda", "Show version information": "Mostra a versão", "Start wizard mode for a command": "Monta o comando com perguntas", "Print shell completion script": "Imprime o script de autocompletar do shell", "Sets the minimum log level": "Nível mínimo dos registros" };
const cmds = [];
function abre(trilha) {
  const t = execFileSync(EXE, [...trilha, "--help"], { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  const bloco = (n) => (t.match(new RegExp(`^${n}\\n([\\s\\S]*?)(?=\\n\\n[A-Z]|\\n*$(?![\\s\\S]))`, "m"))?.[1] ?? "").split("\n").filter(Boolean);
  const par = (l) => { const m = l.match(/^ {2}(\S.*?)(?: {2,}(.*))?$/); return m ? [m[1], (m[2] ?? "").replace(/ \(choices: .*\)$/, "").replace(" (optional)", "")] : null; };
  const subs = bloco("SUBCOMMANDS").map(par).filter(Boolean);
  if (trilha.length) cmds.push({ nome: trilha.join(" "), slug: trilha.join("-"), desc: bloco("DESCRIPTION").join(" ").trim(), uso: bloco("USAGE").join("\n").trim(), args: bloco("ARGUMENTS").map(par).filter(Boolean), opcoes: bloco("FLAGS").map(par).filter(Boolean), subs: subs.map(([n, d]) => [n, d]) });
  for (const [n] of subs) abre([...trilha, n.split(",")[0].trim()]);
}
abre([]); grava("comandos", cmds);

// ---- pedidos com barra
const barra = [];
for (const f of arquivos(`${R}/packages/tui/src`).filter((f) => /\.tsx?$/.test(f))) {
  const t = ler(f, "utf8");
  for (const m of t.matchAll(/title: (?:"([^"]+)"|[^\n]*?"([^"]+)"[^\n]*),(?:(?!title:)[\s\S]){0,420}?slash: \{\s*name: "([\w-]+)"(?:,\s*aliases: \[([^\]]*)\])?/g))
    if (!barra.some((b) => b.nome === m[3])) barra.push({ nome: m[3], desc: m[1] ?? m[2], outros: (m[4] ?? "").match(/[\w-]+/g) ?? [], tipo: "programa" });
}
const { COMANDOS } = await import(`${R}/packages/core/src/plugin/command/comandos.ts`);
for (const [nome, desc, texto] of COMANDOS) barra.push({ nome, desc, outros: [], tipo: "pedido", texto });
grava("barra", barra);

// ---- provedores e modelos
const cat = JSON.parse(ler(`${R}/packages/core/src/models-dev/snapshot.txt`, "utf8"));
const provs = Object.entries(cat).map(([id, p]) => ({ id: p.id ?? id, nome: p.name, doc: p.doc, env: p.env ?? [], modelos: Object.values(p.models ?? {}).map((m) => [m.id, m.name, m.type ?? "chat", m.limit?.context ?? 0, m.limit?.output ?? 0, m.cost?.text?.input?.price ?? null, m.cost?.text?.output?.price ?? null, (m.capabilities?.tools?.supported ? 1 : 0) | (m.capabilities?.reasoning?.supported ? 2 : 0) | ((m.modalities?.input ?? []).some((x) => x.startsWith("image")) ? 4 : 0), m.release_date ?? ""]).sort((a, b) => (a[8] < b[8] ? 1 : -1)) })).filter((p) => p.nome && p.modelos.length).sort((a, b) => a.nome.localeCompare(b.nome));
grava("provedores", provs);
grava("provedores-indice", provs.map(({ modelos, ...p }) => ({ ...p, n: modelos.length, conversa: modelos.filter((m) => m[2] === "chat").length, novo: modelos[0]?.[1] })));

// ---- temas
const cor = (t, v, modo) => { let c = typeof v === "object" ? v?.[modo] : v, n = 0; while (typeof c === "string" && !c.startsWith("#") && t.defs?.[c] && n++ < 5) c = t.defs[c]; return typeof c === "string" && c.startsWith("#") ? c : undefined; };
const CAMPOS = ["background", "backgroundPanel", "border", "text", "textMuted", "primary", "secondary", "accent", "success", "warning", "error", "info"];
const temas = readdirSync(`${R}/packages/tui/src/theme/assets`).filter((f) => f.endsWith(".json")).map((f) => { const t = JSON.parse(ler(`${R}/packages/tui/src/theme/assets/${f}`, "utf8")), n = f.slice(0, -5); return { id: n, escuro: CAMPOS.map((c) => cor(t, t.theme[c], "dark") ?? null), claro: CAMPOS.map((c) => cor(t, t.theme[c], "light") ?? null) }; }).filter((t) => t.id !== "opencode");
grava("temas", temas);

// ---- atalhos
const at = ler(`${R}/packages/tui/src/config/keybind.ts`, "utf8"), atalhos = [];
for (const m of at.matchAll(/^ {2}"?([\w.]+)"?: keybind\(\s*("[^"]*"|LeaderDefault|\[[\s\S]*?\]|[^,]+),\s*"([^"]+)"/gm)) { const teclas = m[2] === "LeaderDefault" ? "ctrl+x" : (m[2].match(/"([^"]*)"/g) ?? []).map((x) => x.slice(1, -1)).join(","); if (teclas && teclas !== "none") atalhos.push({ id: m[1], teclas, desc: PT[m[3]] ?? m[3] }); }
grava("atalhos", atalhos);

// ---- documentação em português (a base é a do opencode, licença MIT)
const D = `${R}/services/site/src/docs/content/br`, FORA = new Set(["enterprise.mdx", "index.mdx", "claude-agent.mdx", "cli/index.mdx", "cli/web.mdx", "cli/providers.mdx", "build/index.mdx"]);
const marca = (t) => t
  .replace(/https:\/\/opencode\.ai\/config\.json/g, "@@ESQUEMA@@").replace(/https:\/\/opencode\.ai\/(theme|tui)\.json/g, "@@ESQ_$1@@")
  .replace(/OpenCode (Zen|Go|Console)/g, "@@SERV_$1@@").replace(/opencode\/(zen|go)/g, "@@sv_$1@@").replace(/@opencode\//g, "@@PAC@@").replace(/github\.com\/(anomalyco|sst)\/opencode/g, "@@REPO@@").replace(/https:\/\/opencode\.ai/g, "@@SITE@@")
  .replace(/OPENCODE_/g, "TTYAI_").replace(/\.opencode\b/g, ".ttyai").replace(/opencode\.(jsonc?|db)/g, "ttyai.$1").replace(/OpenCode/g, "ttyai").replace(/\bopencode\b/g, "ttyai")
  .replace(/@@SITE@@/g, "https://opencode.ai").replace(/@@REPO@@/g, "github.com/anomalyco/opencode").replace(/@@PAC@@/g, "@opencode/").replace(/@@sv_(\w+)@@/g, "opencode/$1").replace(/@@SERV_(\w+)@@/g, "OpenCode $1").replace(/@@ESQ_(\w+)@@/g, "https://opencode.ai/$1.json").replace(/@@ESQUEMA@@/g, "https://opencode.ai/config.json");
rmSync("conteudo/docs", { recursive: true, force: true }); const docs = [];
for (const f of arquivos(D).filter((f) => f.endsWith(".mdx"))) {
  const rel = path.relative(D, f); if (FORA.has(rel) || rel.startsWith("console")) continue;
  let t = ler(f, "utf8"); const cab = t.match(/^---\n([\s\S]*?)\n---\n/), titulo = cab?.[1].match(/title: "?(.*?)"?$/m)?.[1], desc = cab?.[1].match(/description: "?(.*?)"?$/m)?.[1];
  t = marca(t.slice(cab?.[0].length ?? 0)).replace(/\]\((?:https:\/\/opencode\.ai)?\/docs\/?(?:br\/)?([^)#]*)(#[^)]*)?\)/g, (_, p, h) => `](/docs/${p.replace(/\/$/, "")}${h ?? ""})`);
  t = t.replace(/\]\(\/(?!docs\/)([\w/-]*)(#[^)]*)?\)/g, (_, p, h) => !p.startsWith("console") && existsSync(`${D}/${p}.mdx`) && !FORA.has(`${p}.mdx`) || !p.startsWith("console") && existsSync(`${D}/${p}/index.mdx`) && p !== "" && !FORA.has(`${p}/index.mdx`) ? `](/docs/${p}${h ?? ""})` : `](https://opencode.ai/docs/${p}${h ?? ""})`);
  const slug = rel.replace(/\.mdx$/, "").replace(/\/index$/, "").replaceAll("/", "-"); mkdirSync("conteudo/docs", { recursive: true });
  writeFileSync(`conteudo/docs/${slug}.md`, t); docs.push({ slug, caminho: rel.replace(/(\/index)?\.mdx$/, ""), titulo: marca(titulo ?? slug), desc: marca(desc ?? "") });
}
grava("docs", docs);
const tam = (n) => JSON.parse(ler(path.join(S, `${n}.json`), "utf8")).length;
grava("numeros", { ...Object.fromEntries(["comandos", "barra", "provedores", "temas", "atalhos", "docs", "skills"].map((n) => [n, tam(n)])), modelos: provs.reduce((s, p) => s + p.modelos.length, 0) });
