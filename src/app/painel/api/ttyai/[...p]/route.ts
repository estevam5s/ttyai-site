import { audit, currentAdmin } from "@/lib/auth";
import { AUTH, MOTOR } from "@/lib/motor";
export const dynamic = "force-dynamic";
/** Só estas rotas passam. O que não está aqui não existe para o navegador. */
const ID = "[A-Za-z0-9_.@%-]+";
const REGRAS: [string, RegExp][] = [
  ["GET", new RegExp(`^(info|event|session|session/active|session/${ID}|session/${ID}/(message|diff|permission)|permission/(request|saved)|model|agent|command|skill|project|mcp|pty|vcs/status|fs/(list|find)|fs/read/.+|integration|credential|experimental/(session/stats|automation))$`)],
  ["POST", new RegExp(`^(session|session/${ID}/(prompt|command|interrupt|model|fork|compact|revert/stage|revert/commit)|session/${ID}/permission/${ID}/reply|pty|pty/${ID}/connect-token|integration/${ID}/connect/key|experimental/fs/write|experimental/automation|experimental/automation/${ID}/(pause|resume|run)|experimental/mcp/${ID}/(connect|disconnect))$`)],
  ["PATCH", new RegExp(`^session/${ID}$`)], ["PUT", new RegExp(`^(pty/${ID}|experimental/mcp/${ID})$`)],
  ["DELETE", new RegExp(`^(session/${ID}|session/${ID}/revert|pty/${ID}|permission/saved/${ID}|credential/${ID}|experimental/automation/${ID}|experimental/mcp/${ID})$`)],
];
const SILENCIO = /connect-token$|^pty\/|\/view$/;
async function passa(req: Request, { params }: { params: Promise<{ p: string[] }> }) {
  const a = await currentAdmin(); if (!a || a.role !== "admin") return Response.json({ erro: "Sessão expirada. Entre de novo." }, { status: 401 });
  const p = (await params).p.map(encodeURIComponent).join("/"), m = req.method;
  if ((await params).p.some((x) => x === "." || x === "..") || !REGRAS.some(([k, r]) => k === m && r.test(p))) return Response.json({ erro: "Rota não liberada." }, { status: 404 });
  // pedido que muda algo precisa ter saído daqui
  if (m !== "GET" && req.headers.get("x-ttyai") !== "painel") return Response.json({ erro: "Origem recusada." }, { status: 403 });
  const h: Record<string, string> = { authorization: AUTH }, ct = req.headers.get("content-type"); if (ct) h["content-type"] = ct;
  if (p.endsWith("connect-token")) h["x-opencode-ticket"] = "1";
  const corpo = m === "GET" || m === "DELETE" ? undefined : await req.arrayBuffer(); if (corpo && corpo.byteLength > 8_000_000) return Response.json({ erro: "Arquivo grande demais: até 8 MB." }, { status: 413 });
  let r: Response; try { r = await fetch(`${MOTOR}/api/${p}${new URL(req.url).search}`, { method: m, headers: h, body: corpo?.byteLength ? corpo : undefined, signal: req.signal, cache: "no-store" }); } catch (e) { if (req.signal.aborted) return new Response(null, { status: 499 }); console.error("[ttyai] motor", (e as Error).message); return Response.json({ erro: "A ttyai não respondeu. Ela pode estar reiniciando." }, { status: 502 }); }
  if (m !== "GET" && !SILENCIO.test(p) && r.ok) void audit(a.id, `${m.toLowerCase()} ${p.replace(/^experimental\//, "").split("/").filter((_, i) => i !== 1).join(" ")}`, decodeURIComponent(p.split("/").find((x) => /^[a-z]+_\w{8,}/.test(x)) ?? new URL(req.url).searchParams.get("path") ?? "")).catch(() => null);
  // a chave guardada nunca volta ao navegador
  if (p === "credential" && r.ok) { const j = (await r.json()) as { data: Record<string, unknown>[] }; return Response.json({ data: j.data.map(({ value: _, ...c }) => c) }); }
  const s = new Headers({ "cache-control": "no-store", "x-accel-buffering": "no", "x-content-type-options": "nosniff" });
  // arquivo do projeto sai sempre como texto ou anexo: um HTML dele não pode rodar com a sessão do painel
  if (p.startsWith("fs/read/")) { const t = r.headers.get("content-type") ?? ""; s.set("content-type", /^image\/(png|jpeg|gif|webp)/.test(t) ? t : "text/plain; charset=utf-8"); if (new URL(req.url).searchParams.has("baixar")) s.set("content-disposition", "attachment"); }
  else s.set("content-type", r.headers.get("content-type") ?? "application/json");
  return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: s });
}
export { passa as GET, passa as POST, passa as PUT, passa as PATCH, passa as DELETE };
