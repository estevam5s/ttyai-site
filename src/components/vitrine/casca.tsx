"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, LogOut, Menu, Moon, Pin, PinOff, Search, Sun, X } from "lucide-react";

type Icone = ComponentType<{ className?: string; size?: number | string }>;
export type ItemVt = { href: string; nome: string; icone: Icone; aviso?: number; exato?: boolean; busca?: string };
export type GrupoVt = { nome?: string | null; itens: ItemVt[] };
type Tema = "claro" | "escuro";
const limpo = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const useAntes = typeof window === "undefined" ? useEffect : useLayoutEffect;
const ler = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navegador sem armazenamento */ } };

/**
 * Casca do painel no desenho do Shopify. A barra fica recolhida em ícones, abre com o mouse ou o teclado e fecha
 * ao sair; o alfinete a mantém aberta. O conteúdo usa a mesma largura (--vt-lat), então anda junto e nunca fica atrás.
 */
export function CascaVt({ id, marca, inicio, grupos, conta, sair, acaoSair, site = "/", temaInicial = "claro", tema: temaFora, aoMudarTema, ativo, cheio, extras = [], topo, classe = "", children }: {
  id: string; marca: { nome: string; icone: ReactNode }; inicio: string; grupos: GrupoVt[]; conta: { nome: string; email?: string | null };
  sair?: () => void | Promise<void>; acaoSair?: (f: FormData) => void | Promise<void>; site?: string; temaInicial?: Tema; /** quando o tema é guardado por outra parte do sistema */ tema?: Tema; aoMudarTema?: (t: Tema) => void;
  /** decide o item marcado quando o endereço usa ?parâmetros */ ativo?: (href: string) => boolean; /** tela que rola por dentro, como um chat */ cheio?: boolean;
  extras?: { nome: string; sub?: string; href: string }[]; topo?: ReactNode; /** classes do sistema que precisam ficar na raiz */ classe?: string; children: ReactNode;
}) {
  const rota = usePathname() ?? "", router = useRouter();
  const [fixa, setFixa] = useState(false), [menu, setMenu] = useState(false), [busca, setBusca] = useState(false), [temaMeu, setTema] = useState<Tema>(temaInicial), [fechados, setFechados] = useState<string[]>([]);
  const tema = temaFora ?? temaMeu;
  useAntes(() => { setFixa(ler(`${id}-lateral`) === "fixa"); const t = temaFora ? null : ler(`${id}-tema`); if (t === "claro" || t === "escuro") { setTema(t); aoMudarTema?.(t); } try { setFechados(JSON.parse(ler(`${id}-grupos`) ?? "[]")); } catch { /* guarda corrompida */ } /* eslint-disable-next-line */ }, []);
  useEffect(() => { setMenu(false); setBusca(false); }, [rota]);
  const fixar = useCallback(() => setFixa((f) => { gravar(`${id}-lateral`, f ? "auto" : "fixa"); return !f; }), [id]);
  useEffect(() => {
    const t = (e: KeyboardEvent) => { const c = e.metaKey || e.ctrlKey, l = e.key.toLowerCase(); if (c && l === "k") { e.preventDefault(); setBusca((b) => !b); } if (c && l === "b") { e.preventDefault(); fixar(); } if (e.key === "Escape") { setMenu(false); setBusca(false); } };
    window.addEventListener("keydown", t); return () => window.removeEventListener("keydown", t);
  }, [fixar]);
  const trocar = () => { const n: Tema = tema === "claro" ? "escuro" : "claro"; if (!temaFora) { setTema(n); gravar(`${id}-tema`, n); } aoMudarTema?.(n); };
  const grupo = (n: string) => setFechados((f) => { const r = f.includes(n) ? f.filter((x) => x !== n) : [...f, n]; gravar(`${id}-grupos`, JSON.stringify(r)); return r; });
  // Só o caminho mais específico fica marcado: em /painel/a/b, marca /painel/a e não /painel.
  const atual = useMemo(() => grupos.flatMap((g) => g.itens).map((i) => i.href.split("?")[0]).filter((h) => rota === h || (h !== inicio && rota.startsWith(h + "/"))).sort((a, b) => b.length - a.length)[0], [grupos, rota, inicio]);
  const marcado = (i: ItemVt) => (ativo ? ativo(i.href) : i.href.split("?")[0] === atual);
  const Tm = tema === "claro" ? Moon : Sun, nomeTema = tema === "claro" ? "Tema escuro" : "Tema claro";
  return (
    <div className={`vt vt-${id} ${classe}${tema === "escuro" ? " dark" : ""}`} data-lateral={fixa ? "fixa" : "auto"} data-tema={tema} data-menu={menu ? "aberto" : undefined} data-cheio={cheio || undefined}>
      <header className="vt-topo-cel"><Link href={inicio} className="vt-logo">{marca.icone}<span className="vt-nome">{marca.nome}</span></Link><button type="button" onClick={() => setBusca(true)} aria-label="Buscar"><Search /></button><button type="button" onClick={() => setMenu(true)} aria-label="Abrir menu" aria-expanded={menu}><Menu /></button></header>
      {menu && <div className="vt-veu cel" onClick={() => setMenu(false)} aria-hidden />}
      <aside className="vt-rail" aria-label="Navegação">
        <div className="vt-rail-topo"><Link href={inicio} className="vt-logo" title={marca.nome}>{marca.icone}<span className="vt-nome">{marca.nome}</span></Link>
          <button type="button" className="vt-pino mesa" onClick={(e) => { fixar(); if (fixa) e.currentTarget.blur(); }} aria-pressed={fixa} title={fixa ? "Soltar: volta a abrir com o mouse (⌘B)" : "Fixar aberta (⌘B)"} aria-label={fixa ? "Soltar a barra lateral" : "Fixar a barra lateral aberta"}>{fixa ? <PinOff /> : <Pin />}</button>
          <button type="button" className="vt-pino cel" onClick={() => setMenu(false)} aria-label="Fechar menu"><X /></button></div>
        <button type="button" className="vt-busca" onClick={() => setBusca(true)} title="Buscar (⌘K)" aria-label="Buscar"><Search aria-hidden /><span className="vt-rot">Buscar</span><kbd>⌘K</kbd></button>
        <nav className="vt-rolar" aria-label="Seções">{grupos.map((g, n) => { const aberto = !g.nome || !fechados.includes(g.nome) || g.itens.some(marcado); return <div key={g.nome ?? n}>{g.nome && <button type="button" className="vt-grupo" aria-expanded={aberto} onClick={() => grupo(g.nome!)}>{g.nome}<ChevronRight aria-hidden /></button>}{aberto && g.itens.map((i) => <Link key={i.href} href={i.href} className="vt-item" title={i.nome} aria-current={marcado(i) ? "page" : undefined}><i.icone aria-hidden /><span className="vt-rot">{i.nome}</span>{!!i.aviso && <><i className="vt-ponto" aria-hidden /><span className="vt-aviso">{i.aviso > 99 ? "99+" : i.aviso}</span></>}</Link>)}</div>; })}</nav>
        <div className="vt-rail-pe">
          <Link href={site} className="vt-item" title="Voltar ao site"><ArrowLeft aria-hidden /><span className="vt-rot">Voltar ao site</span></Link>
          <button type="button" className="vt-item" onClick={trocar} title={nomeTema}><Tm aria-hidden /><span className="vt-rot">{nomeTema}</span></button>
          <div className="vt-eu"><b title={conta.nome}>{(conta.nome || conta.email || "?").trim().slice(0, 1)}</b><span className="vt-rot"><span>{conta.nome || conta.email}</span>{conta.email && conta.nome && conta.nome !== conta.email && <small>{conta.email}</small>}</span>
            {acaoSair ? <form action={acaoSair}><button className="vt-pino" title="Sair" aria-label="Sair"><LogOut /></button></form> : sair && <button type="button" className="vt-pino" onClick={() => void sair()} title="Sair" aria-label="Sair"><LogOut /></button>}</div>
        </div>
      </aside>
      <div className="vt-borda" aria-hidden />
      <div className="vt-corpo"><main id="conteudo" tabIndex={-1} className="vt-dentro">{topo}{children}</main></div>
      {busca && <Paleta fechar={() => setBusca(false)} ir={(h) => { setBusca(false); router.push(h); }} lista={[...grupos.flatMap((g) => g.itens.map((i) => ({ nome: i.nome, sub: g.nome ?? "", href: i.href, extra: i.busca ?? "" }))), ...extras.map((x) => ({ ...x, sub: x.sub ?? "", extra: "" }))]} />}
    </div>
  );
}

function Paleta({ lista, fechar, ir }: { lista: { nome: string; sub: string; href: string; extra: string }[]; fechar: () => void; ir: (h: string) => void }) {
  const [q, setQ] = useState(""), [n, setN] = useState(0), ul = useRef<HTMLUListElement>(null);
  const l = useMemo(() => { const t = limpo(q.trim()).split(/\s+/); return lista.filter((x) => { const a = limpo(`${x.nome} ${x.sub} ${x.extra}`); return t.every((p) => a.includes(p)); }).slice(0, 40); }, [q, lista]);
  useEffect(() => { ul.current?.children[n]?.scrollIntoView({ block: "nearest" }); }, [n]);
  return (
    <div className="vt-paleta" onClick={(e) => e.target === e.currentTarget && fechar()}><div role="dialog" aria-modal="true" aria-label="Buscar no painel">
      <label><Search aria-hidden /><input autoFocus value={q} placeholder="Para onde você quer ir?" aria-label="Buscar" onChange={(e) => { setQ(e.target.value); setN(0); }} onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setN((v) => Math.min(v + 1, l.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setN((v) => Math.max(v - 1, 0)); } if (e.key === "Enter" && l[n]) ir(l[n].href); if (e.key === "Escape") fechar(); }} /></label>
      <ul ref={ul}>{l.map((x, i) => <li key={x.href + x.nome}><button type="button" className="vt-op" data-foco={i === n} onPointerMove={() => setN(i)} onClick={() => ir(x.href)}>{x.nome}<small>{x.sub}</small></button></li>)}{!l.length && <li className="vt-vazio">Nada com esse nome.</li>}</ul>
    </div></div>
  );
}
