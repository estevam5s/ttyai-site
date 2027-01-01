import { q } from "@/lib/db";
import { ipDe, dentroDoLimite } from "@/lib/limite";
import { abre, pacotes } from "@/lib/pacotes";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ versao: string; arquivo: string }> };
async function acha({ params }: P) { const { versao, arquivo } = await params, l = await pacotes(versao); return { versao, arquivo, l, x: Object.entries(l).find(([, p]) => p.arquivo === arquivo) }; }
export async function GET(req: Request, c: P) {
  const { versao, arquivo, l, x } = await acha(c);
  if (arquivo === "SOMAS.txt" && Object.keys(l).length) return new Response(Object.values(l).map((p) => `${p.sha256}  ${p.arquivo}`).join("\n") + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
  if (!x) return new Response("Pacote não encontrado.\n", { status: 404 });
  if (!dentroDoLimite(`baixar:${ipDe(req)}`, 20, 3600)) return new Response("Muitos downloads seguidos. Espere uma hora.\n", { status: 429, headers: { "retry-after": "3600" } });
  const [alvo, p] = x, f = await abre(versao, arquivo);
  if (!req.headers.get("range")) void q("insert into baixadas (dia, versao, alvo) values ((now() at time zone 'America/Sao_Paulo')::date, $1, $2) on conflict (dia, versao, alvo) do update set n = baixadas.n + 1", [versao, alvo]).catch(() => null);
  return new Response(f.readableWebStream({ autoClose: true } as never) as unknown as ReadableStream, { headers: { "content-type": "application/gzip", "content-length": String(p.bytes), "content-disposition": `attachment; filename="${arquivo}"`, "cache-control": "public, max-age=86400, immutable", etag: `"${p.sha256.slice(0, 32)}"` } });
}
export async function HEAD(_: Request, c: P) { const { x } = await acha(c); return new Response(null, x ? { headers: { "content-length": String(x[1].bytes), "x-tamanho": String(x[1].bytes), "content-type": "application/gzip" } } : { status: 404 }); }
