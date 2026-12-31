"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Barra fina no topo: aparece no instante do clique e some quando a página troca. */
export function Progresso() {
  const rota = usePathname() + "?" + useSearchParams().toString();
  const [indo, setIndo] = useState<string | null>(null);
  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented && !(e.target as Element)?.closest?.("a")) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      if (u.pathname.startsWith("/i/") || u.pathname.startsWith("/api/")) return;
      setIndo(location.pathname + "?" + new URLSearchParams(location.search).toString());
    };
    const envio = (e: SubmitEvent) => { if ((e.target as HTMLFormElement).getAttribute("role") === "search") setIndo("busca"); };
    document.addEventListener("click", clique, true); document.addEventListener("submit", envio, true);
    return () => { document.removeEventListener("click", clique, true); document.removeEventListener("submit", envio, true); };
  }, []);
  useEffect(() => { setIndo(null); }, [rota]);
  useEffect(() => { if (indo === null) return; const t = setTimeout(() => setIndo(null), 15000); return () => clearTimeout(t); }, [indo]);
  return indo === null ? null : <div className="barra-rota" role="progressbar" aria-label="Carregando a página" />;
}
