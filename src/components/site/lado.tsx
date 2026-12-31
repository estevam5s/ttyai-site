"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
export function LadoDocs({ g }: { g: [string, [string, string][]][] }) {
  const p = usePathname().split("/").slice(2).join("-"), [ab, setAb] = useState(false); useEffect(() => setAb(false), [p]);
  const l = <>{g.map(([t, i]) => <div key={t} className="mb-7"><p className="mb-2 text-[14px] font-semibold">{t}</p><div className="lado">{i.map(([s, n]) => <Link key={s} href={`/docs/${s}`} prefetch={false} aria-current={p === s ? "page" : undefined}>{n}</Link>)}</div></div>)}</>;
  return <><div className="border-b border-[var(--linha)] py-3 lg:hidden"><button type="button" aria-expanded={ab} onClick={() => setAb(!ab)} className="pilula pilula-oca">{ab ? "Fechar o índice" : "Índice da documentação"}</button>{ab && <nav aria-label="Documentação" className="pt-6">{l}</nav>}</div><nav aria-label="Documentação" className="cb-scroll sticky top-[57px] hidden max-h-[calc(100dvh-57px)] self-start overflow-y-auto py-10 pr-2 lg:block">{l}</nav></>;
}
/** Botão de copiar nos blocos de código que já vêm prontos do servidor. */
export function CopiaCodigo() {
  const p = usePathname();
  useEffect(() => {
    const b: HTMLElement[] = [];
    document.querySelectorAll<HTMLElement>(".md pre[data-copia]").forEach((pre) => { if (pre.parentElement?.classList.contains("cx-cod")) return; const w = document.createElement("div"), k = document.createElement("button"); w.className = "cx-cod relative"; k.type = "button"; k.textContent = "Copiar"; k.className = "absolute right-2.5 top-2.5 rounded-md border border-[#3a3a3f] bg-[#1d1d1f] px-2.5 py-1 text-[12px] text-[#d5d5da] opacity-0 transition-opacity hover:text-white focus:opacity-100"; pre.replaceWith(w); w.append(pre, k); w.onpointerenter = () => (k.style.opacity = "1"); w.onpointerleave = () => (k.style.opacity = ""); k.onclick = () => { void navigator.clipboard.writeText(pre.innerText); k.textContent = "Copiado"; setTimeout(() => (k.textContent = "Copiar"), 1500); }; b.push(w); });
    return () => b.forEach((w) => { const x = w.querySelector("pre"); if (x && w.isConnected) w.replaceWith(x); });
  }, [p]);
  return null;
}
