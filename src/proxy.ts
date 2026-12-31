import { NextResponse, type NextRequest } from "next/server";
export function proxy(req: NextRequest) {
  const p = req.nextUrl.pathname;
  // o mesmo endereço serve a página, no navegador, e o instalador, no terminal
  if (p === "/instalar") return req.headers.get("accept")?.includes("text/html") || req.headers.get("rsc") || req.headers.get("next-router-prefetch") ? NextResponse.next() : NextResponse.rewrite(new URL("/api/instalar", req.url));
  if (!req.cookies.get("ttyai_sessao")) {
    if (p.startsWith("/painel/api/")) return NextResponse.json({ erro: "Sessão expirada. Entre de novo." }, { status: 401 });
    const url = req.nextUrl.clone(); url.pathname = "/login"; url.search = `?next=${encodeURIComponent(p)}`; return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/painel/:path*", "/instalar"] };
