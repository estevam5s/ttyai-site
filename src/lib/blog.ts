import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
export type Post = { slug: string; titulo: string; data: string; arte: string; cor: string; cmd: string; resumo: string; texto: string };
const D = path.join(process.cwd(), "conteudo/blog");
let c: Post[] | undefined;
export const posts = () => (c ??= readdirSync(D).filter((f) => f.endsWith(".md")).map((f) => { const t = readFileSync(path.join(D, f), "utf8"), m = t.match(/^---\n([\s\S]*?)\n---\n/)!; return { slug: f.slice(0, -3), texto: t.slice(m[0].length), ...Object.fromEntries(m[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()])) } as Post; }).sort((a, b) => b.data.localeCompare(a.data) || (a.slug === "ttyai-1-0" ? -1 : b.slug === "ttyai-1-0" ? 1 : a.slug.localeCompare(b.slug))));
export const dia = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
