import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { URL_SITE } from "./marca";
export const script = (f: "instalar.sh" | "instalar.ps1") => new Response(readFileSync(path.join(process.cwd(), "conteudo/instalador", f), "utf8").replaceAll("@SITE@", URL_SITE), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
