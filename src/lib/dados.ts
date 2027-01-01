import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import comandos from "@/dados/comandos.json";
import barra from "@/dados/barra.json";
import skills from "@/dados/skills.json";
import docs from "@/dados/docs.json";
import indice from "@/dados/provedores-indice.json";
export type Cmd = { nome: string; slug: string; desc: string; uso: string; args: string[][]; opcoes: string[][]; subs: string[][] };
export type Barra = { nome: string; desc: string; outros: string[]; tipo: "programa" | "pedido"; texto?: string };
export type Modelo = [id: string, nome: string, tipo: string, contexto: number, saida: number, entra: number | null, sai: number | null, sinais: number, data: string];
export type Prov = { id: string; nome: string; doc?: string; env: string[]; modelos: Modelo[] };
export type ProvIdx = { id: string; nome: string; doc?: string; env: string[]; n: number; conversa: number; novo?: string };
export const COMANDOS = comandos as Cmd[], BARRA = barra as Barra[], INDICE = indice as ProvIdx[], DOCS = docs as { slug: string; caminho: string; titulo: string; desc: string }[];
export const SKILLS = skills as { nome: string; titulo: string; resumo: string; categoria: string; autor: string; codigo_aberto: boolean; versao: string }[];
let p: Prov[] | undefined;
/** O catálogo inteiro tem mais de 1 MB: só o servidor lê, e uma vez. */
export const provedores = () => (p ??= JSON.parse(readFileSync(path.join(process.cwd(), "src/dados/provedores.json"), "utf8")) as Prov[]);
/** Endereços aceitos: `/docs/cli/commands` e `/docs/cli-commands` levam ao mesmo texto. */
export const docDe = (s: string[]) => DOCS.find((d) => d.slug === s.join("-") || d.caminho === s.join("/"));
export const lerDoc = (slug: string) => readFileSync(path.join(process.cwd(), "conteudo/docs", `${slug}.md`), "utf8");
/** Provedores que muita gente procura primeiro. É só ordem de exibição. */
export const PROCURADOS = ["anthropic", "openai", "google", "nvidia", "openrouter", "xai", "deepseek", "mistral", "groq", "amazon-bedrock", "azure", "github-copilot", "lmstudio", "huggingface", "moonshotai", "zai", "cerebras", "togetherai"];
export const DOCS_GRUPOS: [string, string[]][] = [
  ["Comece aqui", ["config", "providers", "models", "local", "aft", "instructions", "permissions", "tools", "attachments", "troubleshooting"]],
  ["No terminal", ["cli-tui", "cli-commands", "cli-keybinds", "cli-config", "cli-theme", "themes", "cli-acp"]],
  ["Ampliar", ["agents", "commands", "skills", "mcp-servers", "plugins", "cli-plugins", "formatters", "references", "websearch"]],
  ["Por dentro", ["compaction", "warming", "snapshots", "policies", "network", "migrate-v1"]],
  ["Programar com a ttyai", ["build-client", "build-client-effect", "build-sdk", "build-sdk-effect", "build-sdk-cloudflare", "build-plugins", "build-plugins-server", "build-plugins-cli", "build-plugins-gui", "build-plugins-rpc", "build-plugins-effect", "build-plugins-effect-rpc", "build-plugins-migrate-v1"]],
];
