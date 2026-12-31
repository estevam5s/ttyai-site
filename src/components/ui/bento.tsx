"use client";
/** Adaptado do Web3 Bento (@romanvasnev, 21st.dev): mesmo desenho e movimento, com os números deste sistema. */
import * as React from "react";
import Link from "next/link";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const AC = "var(--ac)", AC2 = "var(--ac2)";
export const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(" ");
const nf = (v: number, d = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

function useReduzido() {
  const [r, setR] = React.useState(false);
  React.useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)"), u = () => setR(mq.matches);
    u(); mq.addEventListener("change", u); return () => mq.removeEventListener("change", u);
  }, []);
  return r;
}
function useMontado() {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => { const id = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(id); }, []);
  return on;
}
function useConta(alvo: number, ligado: boolean, dur = 1100) {
  const [v, setV] = React.useState(alvo);
  React.useEffect(() => {
    if (!ligado) return setV(alvo);
    let raf = 0; const t0 = performance.now();
    const passo = (t: number) => { const p = Math.min(1, (t - t0) / dur); setV(alvo * (1 - Math.pow(1 - p, 4))); if (p < 1) raf = requestAnimationFrame(passo); };
    raf = requestAnimationFrame(passo); return () => cancelAnimationFrame(raf);
  }, [alvo, ligado, dur]);
  return v;
}
const suave = (pts: (readonly [number, number])[]) => pts.map(([x, y], i) => {
  if (!i) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
  const [px, py] = pts[i - 1], m = (px + x) / 2;
  return `C ${m.toFixed(1)} ${py.toFixed(1)}, ${m.toFixed(1)} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(" ");

export function Tile({ title, action, className, style, children }: { title?: React.ReactNode; action?: React.ReactNode; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <section className={cx("relative flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-border bg-card p-5 text-card-foreground", className)} style={style}>
      {(title || action) && <header className="mb-4 flex items-center justify-between gap-3">{title && <h2 className="text-[13px] font-medium text-muted-foreground">{title}</h2>}{action}</header>}
      {children}
    </section>
  );
}
export function Pills<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-border p-0.5">
      {options.map((o) => <button key={o} type="button" role="radio" aria-checked={o === value} onClick={() => onChange(o)} className={cx("rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors", o === value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{o}</button>)}
    </div>
  );
}

/* ---------------- abertura: saudação, número e faixa de 30 dias ---------------- */
export type Dia = { d: string; v: number; txt?: string };
export function Abertura({ nome, frase, rotulo, valor, sufixo = "", casas = 0, sub, dias, legenda, semDado = 0 }: { nome: string; frase: string; rotulo: string; valor: number; sufixo?: string; casas?: number; sub: React.ReactNode; dias: Dia[]; legenda: string; semDado?: number }) {
  const red = useReduzido(), mont = useMontado(), mostra = useConta(valor, !red);
  const max = Math.max(...dias.map((d) => d.v), 0.01);
  const [h, setH] = React.useState<number | null>(null);
  return (
    <Tile className="sm:col-span-2 lg:col-start-1 lg:row-start-1">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">Olá, <span style={{ color: AC }}>{nome}</span></p>
          <p className="mt-1 text-sm text-muted-foreground">{frase}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-[12px] text-muted-foreground">{rotulo}</p>
          <p className="font-mono text-[34px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[40px]">{nf(mostra, casas)}{sufixo}</p>
          <p className="mt-1.5 font-mono text-[12px] tabular-nums">{sub}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-1 flex-col">
        <div className="flex flex-1 items-end gap-[3px]" style={{ minHeight: 72 }} onPointerLeave={() => setH(null)}>
          {dias.map((d, i) => {
            const vazio = d.v <= semDado, alt = vazio ? 8 : 18 + (d.v / max) * 82;
            return <button key={i} type="button" onPointerEnter={() => setH(i)} onFocus={() => setH(i)} onBlur={() => setH(null)} aria-label={`${d.d}: ${d.txt ?? nf(d.v)}`} className="relative flex-1 rounded-[4px]"
              style={{ height: mont ? `${alt}%` : "6%", background: vazio ? "var(--color-muted-foreground)" : AC, opacity: h === null ? (vazio ? 0.25 : 0.4 + (d.v / max) * 0.6) : h === i ? 1 : 0.25, transition: `height 900ms ${EASE} ${i * 18}ms, opacity 200ms ease` }} />;
          })}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground"><span>{dias[0]?.d}</span><span className="text-foreground" aria-live="polite">{h !== null ? `${dias[h].d} · ${dias[h].txt ?? nf(dias[h].v)}` : legenda}</span><span>hoje</span></div>
      </div>
    </Tile>
  );
}

/* ---------------- pilha de cartões ---------------- */
export type Carta = { id: string; nome: string; selo: string; linha: string; sub: string; valor?: string; href: string; cor: string; cor2: string; tinta: string };
export function Cartas({ titulo, cartas }: { titulo: string; cartas: Carta[] }) {
  const [ordem, setOrdem] = React.useState(() => cartas.map((c) => c.id));
  const mont = useMontado(), red = useReduzido(), PEEK = 46, fundo = ordem.length - 1;
  const [brilho, setBrilho] = React.useState(30);
  const frente = cartas.find((c) => c.id === ordem[fundo]);
  if (!frente) return <Tile title={titulo}><p className="text-[13px] text-muted-foreground">Nada para mostrar ainda.</p></Tile>;
  return (
    <Tile title={<span>{titulo} <sup className="font-mono text-[10px]">{cartas.length}</sup></span>} className="lg:col-start-3 lg:row-start-1">
      <div className="relative -mx-5 -mb-5 flex flex-1 flex-col justify-end overflow-hidden pt-1" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setBrilho(((e.clientX - r.left) / r.width) * 100); }}>
        <div className="relative">
          {ordem.map((id, pos) => {
            const c = cartas.find((x) => x.id === id)!, atras = fundo - pos, eFrente = atras === 0;
            return (
              <button key={id} type="button" onClick={() => !eFrente && setOrdem((o) => [...o.filter((x) => x !== id), id])} aria-label={`${c.nome}${eFrente ? ", na frente" : ", trazer para a frente"}`} aria-pressed={eFrente}
                className="absolute left-1/2 block w-[calc(100%-32px)] max-w-[300px] rounded-[12px] p-0 text-left"
                style={{ top: (fundo - atras) * PEEK, zIndex: pos + 1, transform: `translateX(-50%) scale(${1 - atras * 0.055}) translateY(${mont ? 0 : 20}px)`, transformOrigin: "top center", opacity: mont ? 1 : 0, color: c.tinta, boxShadow: "0 -10px 28px -14px oklch(0 0 0 / 0.75)", transition: red ? "none" : `top 650ms cubic-bezier(0.34,1.35,0.64,1), transform 650ms cubic-bezier(0.34,1.35,0.64,1), opacity 500ms ease ${pos * 90}ms`, cursor: eFrente ? "default" : "pointer" }}>
                <span className="relative block w-full" style={{ paddingTop: "63.08%" }}><span className="absolute inset-0 block">
                  <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[12px]" style={{ backgroundImage: `linear-gradient(180deg, oklch(1 0 0 / .3) 0%, transparent 34%), radial-gradient(110% 90% at 100% 0%, ${c.cor2} 0%, transparent 60%), linear-gradient(135deg, ${c.cor} 0%, ${c.cor2} 100%)`, boxShadow: "inset 0 1px 0 oklch(1 0 0 / .5), inset 0 0 0 1px oklch(1 0 0 / .16)" }}>
                    <span className="absolute inset-0" style={{ backgroundImage: "linear-gradient(115deg, transparent 18%, oklch(.9 .12 350 / .55) 32%, oklch(.92 .1 220 / .55) 42%, oklch(.94 .14 130 / .5) 52%, oklch(.92 .12 60 / .45) 62%, transparent 78%)", backgroundSize: "260% 100%", backgroundPosition: `${brilho + atras * 18}% 0`, mixBlendMode: "soft-light", transition: "background-position 700ms cubic-bezier(.22,1,.36,1)" }} />
                  </span>
                  <span className="relative flex items-center justify-between gap-3 px-4 pt-4"><span className="truncate text-[13px] font-bold tracking-tight">{c.nome}</span><span className="shrink-0 font-mono text-[11px] font-semibold opacity-80">{c.selo}</span></span>
                </span></span>
              </button>
            );
          })}
          <div aria-hidden className="invisible mx-auto w-[calc(100%-32px)] max-w-[300px]" style={{ marginTop: fundo * PEEK }}><div style={{ paddingTop: "30%" }} /></div>
        </div>
        <Link href={frente.href} className="relative z-10 flex shrink-0 items-end justify-between gap-3 px-5 pb-4 hover:text-[color:var(--ac)]" style={{ height: 88, background: "color-mix(in oklch, var(--color-card) 72%, transparent)", backdropFilter: "blur(18px) saturate(1.3)", WebkitBackdropFilter: "blur(18px) saturate(1.3)", borderTop: "1px solid color-mix(in oklch, var(--color-foreground) 10%, transparent)" }}>
          <span className="min-w-0"><span className="block truncate font-mono text-[14px] font-semibold">{frente.linha}</span><span className="mt-1 block truncate text-[11px] text-muted-foreground">{frente.sub}</span></span>
          {frente.valor && <span className="shrink-0 font-mono text-[15px] font-semibold tabular-nums">{frente.valor}</span>}
        </Link>
      </div>
    </Tile>
  );
}

/* ---------------- medidor ---------------- */
export type Leitura = { nome: string; valor: number; texto: string };
export function Medidor({ titulo, leituras, unidade, nota }: { titulo: string; leituras: Leitura[]; unidade: string; nota?: string }) {
  const [n, setN] = React.useState(leituras[0].nome);
  const l = leituras.find((x) => x.nome === n)!, t = Math.max(0, Math.min(1, l.valor / 100)), C = Math.PI * 62;
  return (
    <Tile title={titulo} className="lg:col-start-4 lg:row-start-1" action={nota && <span className="font-mono text-[11px] text-muted-foreground">{nota}</span>}>
      <div className="flex flex-1 flex-col items-center justify-center">
        <svg width="150" height="86" viewBox="0 0 150 86" aria-hidden>
          <path d="M 13 78 A 62 62 0 0 1 137 78" fill="none" strokeWidth="10" strokeLinecap="round" style={{ stroke: "var(--color-muted)" }} />
          <path d="M 13 78 A 62 62 0 0 1 137 78" fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} style={{ stroke: AC, strokeDashoffset: C * (1 - t), transition: `stroke-dashoffset 900ms ${EASE}` }} />
          <g style={{ transform: `rotate(${-90 + t * 180}deg)`, transformOrigin: "75px 78px", transition: `transform 900ms ${EASE}` }}><line x1="75" y1="78" x2="75" y2="30" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: "var(--color-foreground)" }} /></g>
          <circle cx="75" cy="78" r="5" style={{ fill: "var(--color-foreground)" }} />
        </svg>
        <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums">{nf(l.valor)} <span className="text-sm text-muted-foreground">{unidade}</span></p>
        <p className="mt-1 text-center text-[12px] text-muted-foreground">{l.texto}</p>
      </div>
      {leituras.length > 1 && <div className="mt-4 flex justify-center"><Pills label={titulo} value={n} options={leituras.map((x) => x.nome)} onChange={setN} /></div>}
    </Tile>
  );
}

/* ---------------- gráfico de duas linhas ---------------- */
export type Ponto = { d: string; a: number; b: number };
const JANELAS = ["7D", "30D", "90D"] as const;
export function Grafico({ titulo, nomeA, nomeB, pontos, unidade = "", nota, className }: { titulo: string; nomeA: string; nomeB: string; pontos: Ponto[]; unidade?: string; nota?: string; className?: string }) {
  const uid = React.useId().replace(/:/g, ""), mont = useMontado(), red = useReduzido();
  const [j, setJ] = React.useState<(typeof JANELAS)[number]>("30D");
  const [h, setH] = React.useState<number | null>(null);
  const p = pontos.slice(-Number(j.slice(0, -1))), W = 640, H = 220;
  const hi = Math.max(1, ...p.map((x) => Math.max(x.a, x.b))), y = (v: number) => H - 12 - (v / hi) * (H - 36);
  const pa = p.map((v, i) => [(i / Math.max(1, p.length - 1)) * W, y(v.a)] as const), pb = p.map((v, i) => [(i / Math.max(1, p.length - 1)) * W, y(v.b)] as const);
  const i = h ?? p.length - 1, soma = (k: "a" | "b") => p.reduce((s, x) => s + x[k], 0);
  const esq = `${((pa[i]?.[0] ?? 0) / W) * 100}%`;
  return (
    <Tile title={titulo} className={className ?? "sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-2"} action={<Pills label="Período" value={j} options={JANELAS} onChange={(v) => { setJ(v); setH(null); }} />}>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
        <div><p className="flex items-center gap-2 text-[12px] text-muted-foreground"><span className="h-[3px] w-4 rounded-full" style={{ background: AC }} aria-hidden />{nomeA}</p><p className="mt-1 font-mono text-[22px] font-semibold tabular-nums">{nf(h === null && !unidade ? soma("a") : p[i]?.a ?? 0)}{unidade}</p></div>
        {nomeB && <div><p className="flex items-center gap-2 text-[12px] text-muted-foreground"><span className="h-0 w-4 border-t-2 border-dashed border-muted-foreground" aria-hidden />{nomeB}</p><p className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-muted-foreground">{nf(h === null && !unidade ? soma("b") : p[i]?.b ?? 0)}{unidade}</p></div>}
        <span className="ml-auto rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold" style={{ background: "color-mix(in oklch, var(--ac) 18%, transparent)", color: AC }}>{h !== null ? p[i]?.d : nota ?? `total em ${j.slice(0, -1)} dias`}</span>
      </div>
      <div className="relative mt-4 flex-1 touch-pan-y" style={{ minHeight: 220 }} role="img" aria-label={`${titulo}, últimos ${j.slice(0, -1)} dias`} onPointerLeave={() => setH(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setH(Math.max(0, Math.min(p.length - 1, Math.round(((e.clientX - r.left) / r.width) * (p.length - 1))))); }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs><linearGradient id={`${uid}f`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: AC, stopOpacity: 0.28 }} /><stop offset="1" style={{ stopColor: AC, stopOpacity: 0 }} /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" style={{ stroke: "var(--cb-line-2)" }} />)}
          <path d={`${suave(pa)} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${uid}f)`} style={{ opacity: mont ? 1 : 0, transition: "opacity 900ms ease 400ms" }} />
          <path opacity={nomeB ? 1 : 0} d={suave(pb)} fill="none" strokeWidth={1.5} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--color-muted-foreground)" }} />
          <path key={j} d={suave(pa)} fill="none" strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} style={{ stroke: AC, strokeDasharray: red ? undefined : 1, strokeDashoffset: mont || red ? 0 : 1, transition: red ? "none" : `stroke-dashoffset 1300ms ${EASE}` }} />
        </svg>
        <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-border" style={{ left: esq, opacity: h !== null ? 1 : 0 }} />
        {pa[i] && <span aria-hidden className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card" style={{ left: esq, top: `${(pa[i][1] / H) * 100}%`, background: AC }} />}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-muted-foreground" aria-hidden>{[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{p[Math.round(f * (p.length - 1))]?.d}</span>)}</div>
    </Tile>
  );
}

/* ---------------- divisão em barra ---------------- */
export function Divisao({ titulo, total, itens }: { titulo: string; total: string; itens: { nome: string; valor: number }[] }) {
  const mont = useMontado(), soma = itens.reduce((s, a) => s + a.valor, 0) || 1, [h, setH] = React.useState<number | null>(null);
  const cores = [AC, AC2, "oklch(0.74 0.04 280)", "oklch(0.6 0.03 280)", "oklch(0.48 0.02 280)", "oklch(0.4 0.02 280)"];
  return (
    <Tile title={titulo} className="lg:col-start-3 lg:row-start-2">
      <p className="font-mono text-[22px] font-semibold tabular-nums">{total}</p>
      <div className="mt-4 flex h-9 gap-1" onPointerLeave={() => setH(null)} aria-hidden>
        {itens.map((a, i) => <span key={a.nome} onPointerEnter={() => setH(i)} className="rounded-[8px]" style={{ flexBasis: mont ? `${(a.valor / soma) * 100}%` : `${100 / itens.length}%`, background: cores[i % 6], opacity: h === null || h === i ? 1 : 0.3, transition: `flex-basis 1000ms ${EASE} ${200 + i * 60}ms, opacity 200ms ease` }} />)}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {itens.map((a, i) => <li key={a.nome} className="flex items-center justify-between gap-2 text-[12px]" onPointerEnter={() => setH(i)} onPointerLeave={() => setH(null)}><span className="flex min-w-0 items-center gap-2"><span className="size-2 shrink-0 rounded-full" style={{ background: cores[i % 6] }} aria-hidden /><span className="truncate" title={a.nome}>{a.nome}</span></span><span className="font-mono tabular-nums text-muted-foreground">{nf(a.valor)}</span></li>)}
      </ul>
    </Tile>
  );
}

/* ---------------- destaque cheio de cor ---------------- */
export function Destaque({ titulo, selo, valor, unidade, sub, prazo, linhas, pe, acao }: {
  titulo: string; selo: string; valor: string; unidade: string; sub: string; prazo?: { rotulo: string; ate: string; intervaloMin: number }; linhas: [string, string][];
  pe: { rotulo: string; valor: string; sub: string; barras: number[]; legenda: string }; acao: React.ReactNode;
}) {
  const [agora, setAgora] = React.useState<number | null>(null);
  React.useEffect(() => { setAgora(Date.now()); const id = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(id); }, []);
  const falta = prazo && agora ? Math.max(0, (+new Date(prazo.ate) - agora) / 1000) : null, T = "var(--ac-tinta)";
  const txt = falta === null ? "..." : falta === 0 ? "agora" : falta > 3600 ? `${Math.floor(falta / 3600)} h ${Math.floor((falta % 3600) / 60)} min` : `${Math.floor(falta / 60)} min ${String(Math.floor(falta % 60)).padStart(2, "0")} s`;
  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-[26px] p-5 lg:col-start-4 lg:row-span-2 lg:row-start-2" style={{ background: "var(--ac-fundo)", color: T }}>
      <header className="flex items-center justify-between"><h2 className="text-[13px] font-semibold opacity-80">{titulo}</h2><span className="flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold" style={{ background: "color-mix(in oklab, var(--ac-tinta) 13%, transparent)" }}><span className="size-1.5 rounded-full" style={{ background: T }} aria-hidden />{selo}</span></header>
      <p className="mt-5 font-mono text-[52px] font-semibold leading-none tracking-[-0.05em] tabular-nums">{valor}<span className="text-[22px]">{unidade}</span></p>
      <p className="mt-1 text-[12px] font-medium opacity-80">{sub}</p>
      {prazo && <div className="mt-5 rounded-2xl p-3" style={{ background: "color-mix(in oklab, var(--ac-tinta) 10%, transparent)" }}>
        <div className="flex items-baseline justify-between text-[12px] font-semibold"><span className="opacity-80">{prazo.rotulo}</span><span className="font-mono tabular-nums">{txt}</span></div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "color-mix(in oklab, var(--ac-tinta) 14%, transparent)" }}><div className="h-full rounded-full" style={{ width: `${falta === null ? 0 : Math.min(100, 100 - (falta / (prazo.intervaloMin * 60)) * 100)}%`, background: T, transition: "width 1s linear" }} /></div>
      </div>}
      <dl className="mt-3 space-y-1.5 text-[12px]">{linhas.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="opacity-80">{k}</dt><dd className="text-right font-mono font-semibold tabular-nums">{v}</dd></div>)}</dl>
      <div className="mt-auto pt-6">
        <p className="text-[12px] font-semibold opacity-80">{pe.rotulo}</p><p className="mt-1 font-mono text-[20px] font-semibold tabular-nums">{pe.valor}</p><p className="font-mono text-[12px] opacity-80">{pe.sub}</p>
        <div className="mt-5 flex h-12 items-end gap-1" aria-hidden>{pe.barras.map((e, i) => <span key={i} className="flex-1 rounded-[4px]" style={{ height: `${Math.max(6, e * 100)}%`, background: T, opacity: 0.18 + (i / pe.barras.length) * 0.55 }} />)}</div>
        <p className="mt-1.5 font-mono text-[10px] opacity-75">{pe.legenda}</p>
        <div className="mt-4">{acao}</div>
      </div>
    </section>
  );
}

/* ---------------- faixa ideal ---------------- */
export function Faixa({ titulo, valor, texto, min, max, sufixo = "", sub, pe }: { titulo: string; valor: number; texto?: string; min: number; max: number; sufixo?: string; sub: string; pe: React.ReactNode }) {
  const lo = Math.max(0, min - (max - min) * 0.45), hi = max + (max - min) * 0.45, pos = (v: number) => ((v - lo) / (hi - lo)) * 100, dentro = valor >= min && valor <= max;
  return (
    <Tile title={titulo} className="lg:col-start-3 lg:row-start-3" action={<span className="whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold" style={{ background: `color-mix(in oklch, ${dentro ? AC : AC2} 18%, transparent)`, color: dentro ? AC : AC2 }}>{dentro ? "na faixa" : "fora da faixa"}</span>}>
      <p className="font-mono text-[22px] font-semibold tabular-nums">{texto ?? nf(valor)}{sufixo}</p><p className="text-[11px] text-muted-foreground">{sub}</p>
      <div className="relative mt-6 h-10" role="img" aria-label={`Faixa de ${nf(min)} a ${nf(max)}${sufixo}, valor ${nf(valor)}${sufixo}`}>
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-muted" />
        <div className="absolute top-1/2 h-10 -translate-y-1/2 rounded-[10px]" style={{ left: `${pos(min)}%`, width: `${pos(max) - pos(min)}%`, background: "repeating-linear-gradient(135deg, color-mix(in oklch, var(--ac) 26%, transparent) 0 6px, color-mix(in oklch, var(--ac) 12%, transparent) 6px 12px)", boxShadow: "inset 0 0 0 1px color-mix(in oklch, var(--ac) 55%, transparent)" }} />
        <div className="absolute top-1/2 h-14 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: `${Math.max(2, Math.min(98, pos(valor)))}%` }} />
      </div>
      <div className="relative mt-3 h-4 font-mono text-[11px] tabular-nums text-muted-foreground"><span className="absolute" style={{ left: `${pos(min)}%` }}>{nf(min)}</span><span className="absolute -translate-x-full" style={{ left: `${pos(max)}%` }}>{nf(max)}</span></div>
      <p className="mt-auto pt-4 text-[12px] text-muted-foreground">{pe}</p>
    </Tile>
  );
}

/* ---------------- fila de blocos ---------------- */
export type Bloco = { r: string; v: number; mau?: boolean; txt: string };
export function Blocos({ titulo, blocos, grande, sub, nota, pares }: { titulo: string; blocos: Bloco[]; grande: string; sub: string; nota?: string; pares: [string, string][] }) {
  const [h, setH] = React.useState<number | null>(null), b = h !== null ? blocos[h] : null;
  return (
    <Tile title={titulo} className="sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-4" action={nota && <span className="font-mono text-[11px] text-muted-foreground">{nota}</span>}>
      <div className="flex items-end justify-between gap-4"><div><p className="font-mono text-[22px] font-semibold tabular-nums">{b ? b.txt : grande}</p><p className="font-mono text-[11px] text-muted-foreground">{b ? b.r : sub}</p></div></div>
      <div className="mt-4 flex flex-1 items-end gap-[3px]" style={{ minHeight: 64 }} onPointerLeave={() => setH(null)} aria-hidden>
        {blocos.map((x, i) => { const u = i === blocos.length - 1; return <span key={i} onPointerEnter={() => setH(i)} className="flex-1 rounded-[3px]" style={{ height: `${Math.max(7, x.v * 100)}%`, background: x.mau ? AC2 : u || h === i ? AC : "var(--color-muted-foreground)", opacity: u || x.mau || h === i ? 1 : 0.22 + (i / blocos.length) * 0.45, animation: "cb-entra 500ms cubic-bezier(.3,1.5,.6,1) both", transformOrigin: "bottom" }} />; })}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-3">{pares.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[11px] text-muted-foreground">{k}</dt><dd className="mt-0.5 truncate font-mono text-[13px] font-semibold tabular-nums">{v}</dd></div>)}</dl>
    </Tile>
  );
}

/* ---------------- atividade ---------------- */
export type Ato = { id: string; t: string; d: string; v?: string; e?: string; mau?: boolean };
export function Atividade({ titulo, itens, href }: { titulo: string; itens: Ato[]; href?: string }) {
  const mont = useMontado();
  return (
    <Tile title={titulo} className="sm:col-span-2 lg:col-span-2 lg:col-start-3 lg:row-start-4" action={href && <Link href={href} className="font-mono text-[11px] text-muted-foreground underline-offset-4 hover:underline">ver tudo</Link>}>
      <ul className="-mx-2 -my-1">
        {itens.slice(0, 5).map((a, i) => (
          <li key={a.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-muted/50" style={{ opacity: mont ? 1 : 0, transform: mont ? "none" : "translateY(6px)", transition: `opacity 500ms ease ${200 + i * 70}ms, transform 500ms ${EASE} ${200 + i * 70}ms` }}>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted font-mono text-[12px] font-semibold uppercase">{a.t.slice(0, 2)}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{a.t}</span><span className="block truncate text-[11px] text-muted-foreground">{a.d}</span></span>
            <span className="text-right">{a.v && <span className="block font-mono text-[13px] font-medium tabular-nums">{a.v}</span>}{a.e && <span className="block font-mono text-[10px] font-semibold" style={{ color: a.mau ? AC2 : "var(--color-muted-foreground)" }}>{a.e}</span>}</span>
          </li>
        ))}
        {!itens.length && <li className="px-2 py-3 text-[13px] text-muted-foreground">Nada registrado ainda.</li>}
      </ul>
    </Tile>
  );
}
export const Grade = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[minmax(290px,auto)_auto_auto_auto]">{children}</div>;
