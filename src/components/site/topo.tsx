"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Ellipsis, Menu, Moon, Search, Sun, SquareTerminal, X } from "lucide-react";
import { Simbolo } from "@/components/marca";
import { RECURSOS, TOPO } from "@/lib/menu-site";
import { VERSAO } from "@/lib/marca";
import { Busca } from "./busca";

export function Topo() {
  const path = usePathname(), [solto, setSolto] = useState<"" | "recursos" | "mais">(""), [menu, setMenu] = useState(false), [busca, setBusca] = useState(false), [claro, setClaro] = useState(false);
  const raiz = useRef<HTMLElement>(null), sai = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setClaro(document.documentElement.dataset.tema === "claro"), []);
  useEffect(() => { setSolto(""); setMenu(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setSolto(""); setMenu(false); } if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBusca(true); } if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); setBusca(true); } };
    const c = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setSolto(""); }, b = () => setBusca(true);
    addEventListener("keydown", k); addEventListener("pointerdown", c); addEventListener("ttyai:busca", b); return () => { removeEventListener("keydown", k); removeEventListener("pointerdown", c); removeEventListener("ttyai:busca", b); };
  }, []);
  useEffect(() => { document.documentElement.style.overflow = menu ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [menu]);
  const troca = () => { const v = !claro; setClaro(v); if (v) document.documentElement.dataset.tema = "claro"; else delete document.documentElement.dataset.tema; try { localStorage.setItem("ttyai-site", v ? "claro" : "escuro"); } catch {} };
  const ativo = (h: string) => path === h || path.startsWith(h + "/");
  const passa = { onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== "touch") { clearTimeout(sai.current); setSolto("recursos"); } }, onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType !== "touch") sai.current = setTimeout(() => setSolto((s) => (s === "recursos" ? "" : s)), 180); } };
  return (
    <header ref={raiz} className="sticky top-0 z-40 border-b border-[var(--linha)] bg-[var(--bg)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[56px] max-w-[1440px] items-center gap-2 px-4 sm:px-7">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-[17px] font-semibold tracking-[-.02em]" aria-label="ttyai, página inicial"><Simbolo className="size-7" />ttyai</Link>
        <nav aria-label="Principal" className="ml-[clamp(12px,7vw,120px)] hidden items-center gap-1 text-[15px] font-medium lg:flex">
          {TOPO.map(([h, n, q]) => <Link key={h} href={h} aria-current={ativo(h) ? "page" : undefined} className="relative rounded-lg px-3.5 py-2 transition-colors hover:text-[var(--laca-t)] aria-[current]:text-[var(--laca-t)]">{n}{q && <sup className="absolute -right-2.5 top-1.5 text-[10px] font-normal text-[var(--t2)]">{q}</sup>}</Link>)}
          <div className="relative ml-2" {...passa}><button type="button" aria-expanded={solto === "recursos"} onClick={() => setSolto((s) => (s === "recursos" ? "" : "recursos"))} className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 hover:text-[var(--laca-t)]">Recursos<ChevronDown size={15} className={`transition-transform ${solto === "recursos" ? "rotate-180" : ""}`} aria-hidden /></button>
            {solto === "recursos" && <div className="menu-solto left-1/2 grid w-[820px] max-w-[92vw] -translate-x-1/2 grid-cols-3 gap-2 !p-4">{RECURSOS.map(([t, l]) => <div key={t}><p className="px-3 pb-1.5 text-[12.5px] font-medium text-[var(--t3)]">{t}</p>{l.map(([h, n, d]) => <Link key={h} href={h} className="!block"><span className="block text-[14.5px]">{n}</span><span className="block text-[13px] font-normal leading-snug text-[var(--t2)]">{d}</span></Link>)}</div>)}</div>}</div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setBusca(true)} aria-label="Buscar" title="Buscar (⌘K ou /)" className="grid size-9 place-items-center rounded-full text-[var(--t2)] hover:bg-[var(--cartao)] hover:text-[var(--t)]"><Search size={17} /></button>
          <Link href="/novidades" className="pilula hidden bg-[var(--cartao)] !text-[13px] text-[var(--t2)] hover:text-[var(--t)] xl:inline-flex">v{VERSAO}</Link>
          <Link href="/remoto" className="pilula pilula-tom hidden md:inline-flex"><SquareTerminal size={15} aria-hidden />Terminal web</Link>
          <Link href="/painel" prefetch={false} className="pilula pilula-branca">Entrar</Link>
          <div className="relative hidden lg:block"><button type="button" aria-label="Mais opções" aria-expanded={solto === "mais"} onClick={() => setSolto((s) => (s === "mais" ? "" : "mais"))} className="grid size-9 place-items-center rounded-full hover:bg-[var(--cartao)]"><Ellipsis size={18} /></button>
            {solto === "mais" && <div className="menu-solto right-0 w-[230px] text-[14.5px]"><button type="button" onClick={troca}>{claro ? <Moon size={16} className="mt-0.5" /> : <Sun size={16} className="mt-0.5" />}{claro ? "Tema escuro" : "Tema claro"}</button><Link href="/sobre">Sobre a ttyai</Link><Link href="/origem">De onde vem o código</Link><Link href="/legal">Documentos legais</Link></div>}</div>
          <button type="button" aria-label={menu ? "Fechar o menu" : "Abrir o menu"} aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid size-10 place-items-center rounded-full hover:bg-[var(--cartao)] lg:hidden">{menu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {menu && <nav aria-label="Menu" className="linha-entra h-[calc(100dvh-57px)] overflow-y-auto border-t border-[var(--linha)] bg-[var(--bg)] px-5 pb-16 pt-3 lg:hidden">{TOPO.map(([h, n, q]) => <Link key={h} href={h} className="flex justify-between border-b border-[var(--linha)] py-3.5 text-[17px] font-medium">{n}<span className="text-[14px] text-[var(--t3)]">{q}</span></Link>)}{RECURSOS.map(([t, l]) => <div key={t} className="pt-6"><p className="text-[13px] text-[var(--t3)]">{t}</p><div className="grid grid-cols-2 gap-x-4">{l.map(([h, n]) => <Link key={h} href={h} className="py-2.5 text-[16px]">{n}</Link>)}</div></div>)}<button type="button" onClick={troca} className="pilula pilula-oca mt-7">{claro ? <Moon size={16} /> : <Sun size={16} />}{claro ? "Tema escuro" : "Tema claro"}</button></nav>}
      <Busca aberta={busca} fechar={() => setBusca(false)} />
    </header>
  );
}
