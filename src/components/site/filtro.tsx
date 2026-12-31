"use client";
import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { RefreshCw, Search } from "lucide-react";
export type Item = { t: string; d?: string; h: string; selo?: string; g?: string };
const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const Cartao = ({ x }: { x: Item }) => { const c = <><b className="truncate">{x.t}</b>{x.d && <p className="line-clamp-2">{x.d}</p>}{x.selo && <span className="selo !mt-auto translate-y-1">{x.selo}</span>}</>; return x.h.startsWith("http") ? <a href={x.h} className="cartao min-h-[126px]">{c}</a> : <Link href={x.h} prefetch={false} className="cartao min-h-[126px]">{c}</Link>; };
/** Seis cartões sorteados, com o botão de embaralhar da referência. */
export function Embaralha({ itens, q = 6 }: { itens: Item[]; q?: number }) {
  const [v, setV] = useState(() => itens.slice(0, q)), [k, setK] = useState(0);
  const mistura = () => { const a = [...itens]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } setV(a.slice(0, q)); setK(k + 1); };
  return <div className="painel"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{v.map((x, i) => <div key={k + x.h} className="linha-entra grid" style={{ animationDelay: `${i * 45}ms` }}><Cartao x={x} /></div>)}</div><button type="button" onClick={mistura} className="group mx-auto mt-7 flex items-center gap-2 rounded-full px-4 py-1.5 text-[15px] text-[var(--t2)] hover:text-[var(--t)]"><RefreshCw size={15} className="transition-transform duration-500 group-active:rotate-180" style={{ rotate: `${k * 180}deg`, transition: "rotate .5s" }} aria-hidden />Embaralhar</button></div>;
}
export function Abas({ grupos }: { grupos: [string, Item[]][] }) {
  const [a, setA] = useState(0);
  return <div className="painel"><div role="tablist" aria-label="Assuntos" className="mb-7 flex justify-start gap-7 [&>button]:shrink-0 overflow-x-auto sm:justify-center">{grupos.map(([g], i) => <button key={g} role="tab" type="button" aria-selected={a === i} onClick={() => setA(i)} className={`whitespace-nowrap border-b-2 pb-2 text-[16px] font-medium transition-colors ${a === i ? "border-[var(--laca)]" : "border-transparent text-[var(--t2)] hover:text-[var(--t)]"}`}>{g}</button>)}</div><div key={a} role="tabpanel" className="linha-entra grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{grupos[a][1].map((x) => <Cartao key={x.h} x={x} />)}</div></div>;
}
/** Lista grande com busca e assunto. */
export function Catalogo({ itens, grupos, dica, limite = 60, topo }: { itens: Item[]; grupos?: string[]; dica: string; limite?: number; topo?: ReactNode }) {
  const [t, setT] = useState(""), [g, setG] = useState(""), [m, setM] = useState(limite);
  const l = useMemo(() => { const p = n(t.trim()).split(/\s+/).filter(Boolean); return itens.filter((x) => (!g || x.g === g) && p.every((q) => n(`${x.t} ${x.d ?? ""} ${x.selo ?? ""}`).includes(q))); }, [t, g, itens]);
  return <><div className="mb-6 flex flex-wrap items-center gap-3"><label className="relative min-w-[240px] flex-1"><span className="sr-only">{dica}</span><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--t3)]" aria-hidden /><input value={t} onChange={(e) => { setT(e.target.value); setM(limite); }} placeholder={dica} className="campo !rounded-full !pl-11" type="search" /></label>{grupos && <div className="flex flex-wrap gap-1.5">{["", ...grupos].map((x) => <button key={x} type="button" aria-pressed={g === x} onClick={() => { setG(x); setM(limite); }} className={`pilula !h-9 !px-3.5 ${g === x ? "bg-[var(--btn)] text-[var(--btn-t)]" : "border-[var(--linha-2)] text-[var(--t2)] hover:text-[var(--t)]"}`}>{x || "Tudo"}</button>)}</div>}{topo}</div>
    <p className="mb-4 text-[14px] text-[var(--t3)]" aria-live="polite">{l.length.toLocaleString("pt-BR")} {l.length === 1 ? "resultado" : "resultados"}</p>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.slice(0, m).map((x) => <Cartao key={x.h + x.t} x={x} />)}</div>{l.length > m && <button type="button" onClick={() => setM(m + limite)} className="pilula pilula-oca mx-auto mt-8 !flex">Mostrar mais</button>}{!l.length && <p className="painel text-center text-[var(--t2)]">Nada com esse nome.</p>}</>;
}
