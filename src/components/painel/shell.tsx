"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, FileText, LogOut, Menu, Moon, Pin, PinOff, Search, Sun, X } from "lucide-react";
import { Marca } from "@/components/marca";
import { MARCA } from "@/lib/marca";
import { menuDe } from "@/lib/menu";
import { sairAction } from "@/app/painel/sair";

type Item = { nome: string; sub: string; href: string };
const CHAVE = `${MARCA.id}-tema`;
const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function Busca({ aberta, fechar, itens, menu: MENU }: { aberta: boolean; fechar: () => void; itens: Item[]; menu: ReturnType<typeof menuDe> }) {
  const router = useRouter(), ref = useRef<HTMLDialogElement>(null), [t, setT] = useState(""), [sel, setSel] = useState(0);
  useEffect(() => { const d = ref.current; if (!d) return; if (aberta && !d.open) { setT(""); setSel(0); d.showModal(); } if (!aberta && d.open) d.close(); }, [aberta]);
  const lista = useMemo(() => [...MENU.flatMap((g) => g.itens).map((i) => ({ nome: i.label, sub: "Página", href: i.href })), ...itens].filter((x) => !t || n(`${x.nome} ${x.sub}`).includes(n(t.trim()))).slice(0, 40), [t, itens, MENU]);
  const ir = (h: string) => { fechar(); router.push(h); };
  return (
    <dialog ref={ref} onClose={fechar} onClick={(e) => e.target === ref.current && fechar()} aria-label="Busca rápida" className="m-auto mt-[12vh] w-[min(600px,calc(100vw-24px))] rounded-[26px] border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/50">
      <div className="flex items-center gap-2.5 border-b border-border px-5"><Search size={17} className="text-muted-foreground" aria-hidden />
        <input value={t} onChange={(e) => { setT(e.target.value); setSel(0); }} aria-label="Buscar" placeholder="Nome ou página" className="h-[54px] flex-1 bg-transparent text-[15px] outline-none" onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(lista.length - 1, s + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } if (e.key === "Enter" && lista[sel]) { e.preventDefault(); ir(lista[sel].href); } }} />
      </div>
      <ul className="cb-scroll max-h-[50vh] overflow-y-auto p-2">{lista.map((x, i) => <li key={x.href + x.nome}><button type="button" onClick={() => ir(x.href)} onPointerMove={() => setSel(i)} className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left text-[13.5px] ${i === sel ? "bg-muted" : ""}`}><FileText size={15} className="shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 truncate font-medium">{x.nome}</span><span className="cb-faint max-w-[45%] truncate text-[12px]">{x.sub}</span></button></li>)}{!lista.length && <li className="px-3 py-6 text-center text-[13.5px] text-muted-foreground">Nada com esse nome.</li>}</ul>
    </dialog>
  );
}

/** Barra lateral do computador: encolhida em ícones, abre com o mouse ou o teclado e fecha ao sair.
    `fixa` fica num cookie para o servidor já desenhar a largura certa, sem pulo ao carregar. */
function useLateral(inicial: boolean) {
  const [fixa, setFixa] = useState(inicial), [sobre, setSobre] = useState(false), espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const daqui = (v: boolean, ms: number) => { clearTimeout(espera.current); espera.current = setTimeout(() => setSobre(v), ms); };
  useEffect(() => () => clearTimeout(espera.current), []);
  const fixar = (v: boolean) => { setFixa(v); clearTimeout(espera.current); setSobre(false); document.cookie = `${MARCA.id}-lateral=${v ? "fixa" : "solta"};path=/painel;max-age=31536000;samesite=lax`; };
  return {
    fixa, aberta: fixa || sobre, fixar,
    eventos: {
      onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== "touch") daqui(true, 70); },
      onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType !== "touch") daqui(false, 160); },
      onFocus: (e: React.FocusEvent) => { if ((e.target as HTMLElement).matches(":focus-visible")) daqui(true, 0); },
      onBlur: (e: React.FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) daqui(false, 60); },
      onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Escape") daqui(false, 0); },
    },
  };
}

export function Shell({ admin, avisos, itens, fixa: fixaInicial, children }: { admin: { name: string; email: string; }; avisos: Record<string, number>; itens: Item[]; fixa: boolean; children: ReactNode }) {
  const MENU = useMemo(() => menuDe(), []);
  const path = usePathname(), [tema, setTema] = useState<"dark" | "light">("dark"), [menu, setMenu] = useState(false), [busca, setBusca] = useState(false);
  const { fixa, aberta, fixar, eventos } = useLateral(fixaInicial);
  useEffect(() => { const t = localStorage.getItem(CHAVE); if (t === "light") setTema("light"); }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => { const c = e.metaKey || e.ctrlKey, l = e.key.toLowerCase(); if (c && l === "k") { e.preventDefault(); setBusca((b) => !b); } if (c && l === "b") { e.preventDefault(); fixar(!fixa); } if (e.key === "Escape") setMenu(false); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  const troca = () => { const t = tema === "dark" ? "light" : "dark"; setTema(t); localStorage.setItem(CHAVE, t); };
  const ativo = (h: string) => (h === "/painel" ? path === h : path === h || path.startsWith(h + "/"));
  const Tema = tema === "dark" ? Sun : Moon, nomeTema = tema === "dark" ? "Tema claro" : "Tema escuro";
  const lateral = (celular: boolean) => (
    <>
      <div className="flex h-10 shrink-0 items-center">
        <Link href="/painel" className="flex min-w-0 flex-1 items-center gap-3" aria-label={`${MARCA.nome}: visão geral`}><Marca className="size-10 shrink-0" /><span className="cb-rot leading-tight"><b className="block text-[15px] font-semibold tracking-[-0.03em]">{MARCA.nome}</b><small className="cb-muted text-[12px]">{MARCA.curta}</small></span></Link>
        {!celular && <button type="button" onClick={() => fixar(!fixa)} aria-pressed={fixa} tabIndex={aberta ? 0 : -1} title={fixa ? "Soltar o menu (⌘B)" : "Fixar o menu aberto (⌘B)"} aria-label={fixa ? "Soltar o menu" : "Fixar o menu aberto"} className={`cb-rot grid size-8 shrink-0 place-items-center rounded-full border ${fixa ? "border-transparent bg-[var(--ac-fundo)] text-[var(--ac-tinta)]" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{fixa ? <PinOff size={14} /> : <Pin size={14} />}</button>}
      </div>
      <button type="button" onClick={() => setBusca(true)} title="Buscar (⌘K)" aria-label="Buscar" className="mt-5 flex h-10 w-full shrink-0 items-center gap-3 overflow-hidden rounded-full border border-border bg-card px-[11px] text-[13px] text-muted-foreground transition-colors hover:border-[var(--cb-line-2)] hover:text-foreground"><Search size={16} className="shrink-0" aria-hidden /><span className="cb-rot flex-1 text-left">Buscar</span><kbd className="cb-rot rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px]">⌘K</kbd></button>
      <nav aria-label="Seções do painel" className="cb-noscroll mt-3 min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-2">
        {MENU.map((g, i) => <div key={i} className={i ? "mt-2" : ""}>{g.t && <p className="cb-grupo"><span className="cb-rot">{g.t}</span></p>}<ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5">{g.itens.map((m) => { const n = avisos[m.href] || 0; return (
          <li key={m.href}><Link href={m.href} className="cb-nav" title={aberta || celular ? undefined : m.label} aria-current={ativo(m.href) ? "page" : undefined}><span className="relative shrink-0"><m.icon size={17} strokeWidth={1.8} aria-hidden />{n > 0 && !aberta && !celular && <i className="absolute -right-1 -top-1 size-2 rounded-full bg-[var(--ac-fundo)]" />}</span><span className="cb-rot flex-1 truncate">{m.label}</span>{n > 0 && <span className="cb-rot cb-num rounded-full bg-[var(--ac-fundo)] px-1.5 text-[11px] text-[var(--ac-tinta)]">{n}</span>}</Link></li>); })}</ul></div>)}
      </nav>
      <div className="shrink-0 border-t border-border pt-2">
        <Link href="/" className="cb-nav" title="Voltar ao site"><ArrowLeft size={17} strokeWidth={1.8} className="shrink-0" aria-hidden /><span className="cb-rot">Voltar ao site</span></Link>
        <button type="button" className="cb-nav w-full" title={nomeTema} onClick={troca}><Tema size={17} strokeWidth={1.8} className="shrink-0" aria-hidden /><span className="cb-rot">{nomeTema}</span></button>
        <div className="mt-1 flex h-11 items-center gap-3 overflow-hidden px-[4px]"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[12.5px] font-semibold" title={admin.name}>{admin.name.slice(0, 1).toUpperCase()}</span><span className="cb-rot min-w-0 flex-1 leading-tight"><b className="block truncate text-[13px] font-medium">{admin.name}</b><small className="cb-faint block truncate text-[11.5px]">{admin.email}</small></span><form action={sairAction} className="cb-rot"><button tabIndex={aberta || celular ? 0 : -1} aria-label="Sair" title="Sair" className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"><LogOut size={15} /></button></form></div>
      </div>
    </>
  );
  return (
    <div className={`cb min-h-[100dvh] ${tema === "dark" ? "dark" : ""}`} data-lateral={aberta ? "aberta" : "fechada"}>
      <Busca aberta={busca} fechar={() => setBusca(false)} itens={itens} menu={MENU} />
      <aside {...eventos} className="cb-lateral fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden border-r border-border bg-background px-3 pb-3 pt-4 lg:flex">{lateral(false)}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur lg:hidden"><button type="button" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(true)} className="cb-btn cb-btn-sm cb-btn-ghost !px-2"><Menu size={19} /></button><b className="text-[15px] font-semibold">{MARCA.nome}</b><button type="button" aria-label="Buscar" onClick={() => setBusca(true)} className="cb-btn cb-btn-sm cb-btn-ghost ml-auto !px-2"><Search size={18} /></button></header>
      {menu && <div className="fixed inset-0 z-40 lg:hidden"><button type="button" aria-label="Fechar menu" className="cb-veu absolute inset-0 bg-black/50" onClick={() => setMenu(false)} /><div className="cb-gaveta relative flex h-full w-[284px] flex-col border-r border-border bg-background px-3 py-4"><button type="button" aria-label="Fechar" onClick={() => setMenu(false)} className="absolute right-3 top-7 z-10"><X size={18} /></button>{lateral(true)}</div></div>}
      <main id="conteudo" tabIndex={-1} className="cb-corpo px-4 pb-14 pt-6 outline-none sm:px-6 lg:px-7 lg:pt-7 2xl:px-9">{children}</main>
    </div>
  );
}
