"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
type I = [nome: string, sub: string, href: string, tipo: string];
const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
let guardado: I[] | null = null;
export function Busca({ aberta, fechar }: { aberta: boolean; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), lista = useRef<HTMLUListElement>(null), router = useRouter(), [t, setT] = useState(""), [sel, setSel] = useState(0), [tudo, setTudo] = useState<I[] | null>(guardado), [erro, setErro] = useState(false);
  useEffect(() => { const d = ref.current; if (!d) return; if (aberta && !d.open) { setT(""); setSel(0); d.showModal(); if (!guardado) fetch("/api/busca").then((r) => r.json()).then((x) => { guardado = x; setTudo(x); setErro(false); }).catch(() => setErro(true)); } if (!aberta && d.open) d.close(); }, [aberta]);
  const achou = useMemo(() => { if (!tudo) return []; const p = n(t.trim()).split(/\s+/).filter(Boolean); if (!p.length) return tudo.slice(0, 9); return tudo.map((x) => { const a = n(x[0]), b = n(x[1]); if (!p.every((q) => a.includes(q) || b.includes(q))) return null; return [a.startsWith(p[0]) || a.startsWith("/" + p[0]) ? 0 : a.includes(p[0]) ? 1 : 2, x] as const; }).filter((x) => x !== null).sort((a, b) => a[0] - b[0]).slice(0, 30).map((x) => x[1]); }, [t, tudo]);
  useEffect(() => { lista.current?.children[sel]?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const ir = (h: string) => { fechar(); router.push(h); };
  return <dialog ref={ref} onClose={fechar} onClick={(e) => e.target === ref.current && fechar()} aria-label="Buscar no site" className="m-auto mt-[11vh] w-[min(660px,calc(100vw-24px))] rounded-2xl border border-[var(--linha-2)] bg-[var(--painel)] p-0 text-[var(--t)] shadow-2xl backdrop:bg-black/60">
    <div className="flex items-center gap-3 border-b border-[var(--linha)] px-5"><Search size={18} className="text-[var(--t3)]" aria-hidden /><input autoFocus value={t} onChange={(e) => { setT(e.target.value); setSel(0); }} aria-label="O que você procura" placeholder="Comando, modelo, skill ou página" className="h-[56px] flex-1 bg-transparent text-[16px] !outline-none" onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(achou.length - 1, s + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } if (e.key === "Enter" && achou[sel]) { e.preventDefault(); ir(achou[sel][2]); } }} /><button type="button" onClick={fechar} className="rounded-md border border-[var(--linha-2)] px-2 py-0.5 text-[12px] text-[var(--t2)]">Esc</button></div>
    <ul ref={lista} className="cb-scroll max-h-[56vh] overflow-y-auto p-2">{achou.map((x, i) => <li key={x[2] + x[0]}><button type="button" onClick={() => ir(x[2])} onPointerMove={() => setSel(i)} className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left ${i === sel ? "bg-[var(--cartao-2)]" : ""}`}><span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-medium">{x[0]}</span><span className="block truncate text-[13px] text-[var(--t2)]">{x[1]}</span></span><span className="shrink-0 text-[12.5px] text-[var(--t3)]">{x[3]}</span></button></li>)}{!achou.length && <li className="px-4 py-9 text-center text-[14.5px] text-[var(--t2)]">{erro ? "A busca não carregou. Tente de novo." : tudo ? "Nada com esse nome." : "Carregando..."}</li>}</ul>
  </dialog>;
}
export const AbreBusca = ({ children, className }: { children: React.ReactNode; className?: string }) => <button type="button" className={className} onClick={() => dispatchEvent(new Event("ttyai:busca"))}>{children}</button>;
