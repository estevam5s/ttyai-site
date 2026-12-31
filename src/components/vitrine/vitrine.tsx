"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, CalendarRange, Check, Download, MoreHorizontal, Printer, X } from "lucide-react";
import { anoAntes, anterior, entre, formatar, intervalo, listar, periodo, pontos, PRESETS, teto, valor, variacao, type Dias, type Formato, type Periodo, type Ponto, type Tipo } from "./contas";

export type MedidaVt = { id: string; nome: string; dias: Dias; tipo?: Tipo; formato?: Formato; /** quando subir é ruim, como erros e gastos */ menorMelhor?: boolean };
export type LinhaVt = { nome: string; href?: string; dias: Dias };
export type QuebraVt = { titulo: string; linhas: LinhaVt[]; formato?: Formato; tipo?: Tipo; vazio?: string; menorMelhor?: boolean };
export type CartaoVt = { titulo: string; conteudo: ReactNode; largo?: boolean };

export function VarVt({ agora, antes, inverso }: { agora: number; antes: number | null; inverso?: boolean }) {
  if (antes === null) return null;
  const v = variacao(agora, antes);
  if (v === null) return <span className="vt-var" title="Não havia nada no período comparado">{agora ? "novo" : "0%"}</span>;
  const bom = inverso ? v < 0 : v > 0;
  return <span className={`vt-var${v ? (bom ? " bom" : " ruim") : ""}`}><span aria-hidden>{v > 0 ? "↗ " : v < 0 ? "↘ " : ""}</span>{Math.abs(v).toLocaleString("pt-BR")}%</span>;
}

function Menu({ rotulo, icone, nome, direita, preto, children }: { rotulo?: string; icone: ReactNode; nome: string; direita?: boolean; preto?: boolean; children: (fechar: () => void) => ReactNode }) {
  const [abre, setAbre] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abre) return;
    const f = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setAbre(false); }, t = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") setAbre(false); };
    document.addEventListener("pointerdown", f); document.addEventListener("keydown", t);
    return () => { document.removeEventListener("pointerdown", f); document.removeEventListener("keydown", t); };
  }, [abre]);
  return <div className="vt-solto" ref={ref}><button type="button" className={`vt-bt${rotulo ? "" : " so"}${preto ? " preto" : ""}`} aria-expanded={abre} aria-label={nome} title={nome} onClick={() => setAbre(!abre)}>{icone}{rotulo}</button>{abre && <div className={`vt-menu${direita ? " dir" : ""}`}>{children(() => setAbre(false))}</div>}</div>;
}

function useLargura() {
  const ref = useRef<HTMLDivElement>(null), [l, setL] = useState(640);
  useEffect(() => { if (!ref.current) return; const o = new ResizeObserver(([e]) => setL(Math.max(200, Math.round(e.contentRect.width)))); o.observe(ref.current); return () => o.disconnect(); }, []);
  return [ref, l] as const;
}

export function LinhaTempo({ atual, antes, nomes, nome, formato = "n", altura = 236, inverso, aoEscolher }: { atual: Ponto[]; antes?: Ponto[] | null; nomes: [string, string?]; nome: string; formato?: Formato; altura?: number; inverso?: boolean; aoEscolher?: (p: Ponto) => void }) {
  const [ref, L] = useLargura(), [foco, setFoco] = useState<number | null>(null);
  const topo = teto(Math.max(1, ...atual.map((p) => p.n), ...(antes ?? []).map((p) => p.n)));
  const rot = (n: number) => formatar(n, formato, true), esq = 14 + Math.max(...[topo, topo / 2].map((n) => rot(n).length)) * 7, dir = 8, cima = 10, base = altura - 26, util = L - esq - dir;
  const x = (i: number, l = atual) => esq + (l.length < 2 ? util / 2 : (i / (l.length - 1)) * util), y = (n: number) => base - (Math.max(0, n) / topo) * (base - cima);
  const traco = (l: Ponto[]) => l.map((p, i) => `${i ? "L" : "M"}${x(i, l).toFixed(1)} ${y(p.n).toFixed(1)}`).join("");
  const passo = Math.max(1, Math.ceil(atual.length / Math.max(2, Math.floor(util / 78))));
  const mover = (e: PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); setFoco(Math.max(0, Math.min(atual.length - 1, Math.round(((e.clientX - r.left - esq) / util) * (atual.length - 1))))); };
  const tecla = (e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setFoco((f) => Math.max(0, Math.min(atual.length - 1, (f ?? (d > 0 ? -1 : atual.length)) + d))); } if (e.key === "Escape") setFoco(null); if (e.key === "Enter" && foco !== null) aoEscolher?.(atual[foco]); };
  const p = foco === null ? null : atual[foco], a = foco === null ? null : antes?.[foco], fim = atual.map((k) => k.n).join();
  return (
    <figure className="vt-graf"><div ref={ref} style={{ position: "relative" }} onPointerLeave={() => setFoco(null)}>
      <svg width={L} height={altura} viewBox={`0 0 ${L} ${altura}`} role="img" tabIndex={0} style={aoEscolher ? { cursor: "pointer" } : undefined} aria-label={`${nome}, ${nomes[0]}. Use as setas para ver cada ponto${aoEscolher ? " e Enter para ver só esse dia" : ""}.`} onPointerMove={mover} onPointerDown={mover} onClick={() => p && aoEscolher?.(p)} onKeyDown={tecla} onBlur={() => setFoco(null)}>
        {[topo, topo / 2, 0].map((n) => <g key={n}><line x1={esq} x2={L - dir} y1={y(n)} y2={y(n)} stroke="var(--vt-linha)" /><text x={esq - 9} y={y(n) + 4} textAnchor="end">{rot(n)}</text></g>)}
        {atual.map((k, i) => i % passo === 0 && (i === 0 || atual.length - 1 - i >= passo * 0.4 || atual.length < 3) && <text key={i} x={x(i)} y={altura - 6} textAnchor={atual.length === 1 ? "middle" : i === 0 ? "start" : x(i) > L - 34 ? "end" : "middle"}>{k.rotulo}</text>)}
        {antes && <path d={traco(antes)} fill="none" stroke="var(--vt-b)" strokeWidth="1.75" strokeDasharray="3 3.5" strokeLinecap="round" strokeLinejoin="round" />}
        {atual.length === 1 ? <circle cx={x(0)} cy={y(atual[0].n)} r="5" fill="var(--vt-a)" /> : <path key={nome + fim} className="vt-traco" pathLength={1} d={traco(atual)} fill="none" stroke="var(--vt-a)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />}
        {p && <g><line x1={x(foco!)} x2={x(foco!)} y1={cima} y2={base} stroke="var(--vt-fraco)" />{a && <circle cx={x(foco!)} cy={y(a.n)} r="4" fill="var(--vt-b)" stroke="var(--vt-folha)" strokeWidth="2" />}<circle cx={x(foco!)} cy={y(p.n)} r="4.5" fill="var(--vt-a)" stroke="var(--vt-folha)" strokeWidth="2" /></g>}
      </svg>
      {p && <div className="vt-dica" role="status" style={x(foco!) > L / 2 ? { right: L - x(foco!) + 12 } : { left: x(foco!) + 12 }}><p style={{ fontWeight: 620, marginBottom: 4 }}>{nome}</p><p><i className="vt-bola" />{p.dica}<b>{formatar(p.n, formato)}</b></p>{a && <p style={{ color: "var(--vt-apagado)" }}><i className="vt-bola" style={{ "--c": "var(--vt-b)" } as CSSProperties} />{a.dica}<b>{formatar(a.n, formato)}</b></p>}{a && <p style={{ justifyContent: "flex-end" }}><VarVt agora={p.n} antes={a.n} inverso={inverso} /></p>}</div>}
    </div><figcaption className="vt-legenda"><span><i className="vt-bola" />{nomes[0]}</span>{antes && nomes[1] && <span><i className="vt-bola" style={{ "--c": "var(--vt-b)" } as CSSProperties} />{nomes[1]}</span>}</figcaption></figure>
  );
}

function Risco({ v, b }: { v: number[]; b?: number[] | null }) {
  const m = Math.max(1, ...v, ...(b ?? [])), p = (l: number[]) => (l.length === 1 ? [l[0], l[0]] : l).map((n, i, k) => `${((i / (k.length - 1)) * 76 + 2).toFixed(1)},${(26 - (Math.max(0, n) / m) * 22).toFixed(1)}`).join(" ");
  return <svg viewBox="0 0 80 28" className="vt-risco" aria-hidden>{b && <polyline points={p(b)} fill="none" stroke="var(--vt-b)" strokeWidth="1.25" strokeDasharray="2 2.5" />}<polyline points={p(v)} fill="none" stroke="var(--vt-a)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

const COMPARAR = [["anterior", "Período anterior"], ["ano", "Mesmo período do ano passado"], ["nada", "Sem comparação"]] as const;
const SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const Elo = ({ href, children }: { href?: string; children: ReactNode }) => !href ? <>{children}</> : href.startsWith("http") ? <a className="vt-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <Link className="vt-link" href={href}>{children}</Link>;

/** Visão geral: cartões de medida que mandam no gráfico, comparação com outro período e tabelas que seguem a data escolhida. */
export function VisaoVt({ id, titulo, sub, hoje, medidas, detalhe, quebras = [], cartoes = [], acoes, inicial = "30", semana = true, children }: {
  id: string; titulo: string; sub?: ReactNode; hoje: string; medidas: MedidaVt[]; detalhe: QuebraVt; quebras?: QuebraVt[]; cartoes?: CartaoVt[]; acoes?: ReactNode; inicial?: string; semana?: boolean; children?: ReactNode;
}) {
  const [chave, setChave] = useState(inicial), [livre, setLivre] = useState<Periodo | null>(null), [comp, setComp] = useState<string>("anterior"), [qual, setQual] = useState(medidas[0].id), [dia, setDia] = useState<Ponto | null>(null), [ocultos, setOcultos] = useState<string[]>([]);
  useEffect(() => { try { const g = JSON.parse(localStorage.getItem(`${id}-visao`) ?? "{}"); if (PRESETS.some(([k]) => k === g.chave)) setChave(g.chave); if (COMPARAR.some(([k]) => k === g.comp)) setComp(g.comp); if (Array.isArray(g.ocultos)) setOcultos(g.ocultos); } catch { /* guarda corrompida */ } }, [id]);
  const guardar = (m: object) => { try { localStorage.setItem(`${id}-visao`, JSON.stringify({ chave, comp, ocultos, ...m })); } catch { /* sem armazenamento */ } };
  const p = livre ?? periodo(chave, hoje), b = comp === "nada" ? null : comp === "ano" ? anoAntes(p) : anterior(p);
  const m = medidas.find((x) => x.id === qual) ?? medidas[0];
  const linha = useMemo(() => pontos(m.dias, p, m.tipo), [m, p.de, p.ate]), linhaB = useMemo(() => (b ? pontos(m.dias, b, m.tipo).slice(0, linha.length) : null), [m, b?.de, b?.ate, linha.length]);
  const alvo: Periodo = dia ?? p, alvoB = dia ? null : b;
  const tabela = (q: QuebraVt) => q.linhas.map((l) => ({ ...l, n: valor(l.dias, alvo, q.tipo), a: alvoB ? valor(l.dias, alvoB, q.tipo) : null })).filter((l) => l.n || l.a).sort((x, y) => y.n - x.n);
  const dt = tabela(detalhe), somaD = dt.reduce((s, l) => s + l.n, 0), somaA = alvoB ? dt.reduce((s, l) => s + (l.a ?? 0), 0) : null;
  const porSemana = useMemo(() => { const r = Array(7).fill(0); for (const [d, n] of Object.entries(m.dias)) if (d >= p.de && d <= p.ate) { const [A, M, D] = d.split("-").map(Number); r[(new Date(Date.UTC(A, M - 1, D)).getUTCDay() + 6) % 7] += n; } return r; }, [m, p.de, p.ate]);
  const nomes: [string, string?] = [intervalo(p), b ? intervalo(b) : undefined], maiorS = Math.max(...porSemana, 1), ver = (t: string) => !ocultos.includes(t);
  const listaCartoes = [...quebras.map((q) => q.titulo), ...(semana && m.tipo !== "ultimo" ? ["Por dia da semana"] : []), ...cartoes.map((c) => c.titulo)];
  const baixar = () => {
    const csv = [["Dia", ...medidas.map((x) => x.nome)], ...listar(p).map((d) => [d, ...medidas.map((x) => String(x.dias[d] ?? (x.tipo === "ultimo" ? "" : 0)).replace(".", ","))])].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = `${id}-${p.de}-a-${p.ate}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div className="vt-entra">
      <header className="vt-cab"><div><h1>{titulo}</h1>{sub && <p>{sub}</p>}</div><div className="fim">
        <Menu icone={<MoreHorizontal />} nome="Mais opções" direita>{(fechar) => <><button type="button" className="vt-op" onClick={() => { fechar(); baixar(); }}><Download />Baixar em CSV</button><button type="button" className="vt-op" onClick={() => { fechar(); setTimeout(() => window.print(), 60); }}><Printer />Imprimir</button>{!!listaCartoes.length && <p style={{ margin: "6px 10px 2px", fontSize: 12, color: "var(--vt-apagado)" }}>Cartões na tela</p>}{listaCartoes.map((t) => <label key={t} className="vt-op"><input type="checkbox" checked={ver(t)} onChange={() => { const n = ver(t) ? [...ocultos, t] : ocultos.filter((x) => x !== t); setOcultos(n); guardar({ ocultos: n }); }} />{t}</label>)}</>}</Menu>{acoes}</div></header>
      <div className="vt-filtros">
        <Menu icone={<CalendarDays />} nome="Período" rotulo={livre ? intervalo(livre) : PRESETS.find(([k]) => k === chave)?.[1]}>{(fechar) => <>{PRESETS.map(([k, n]) => <button key={k} type="button" className="vt-op" aria-current={!livre && k === chave} onClick={() => { setLivre(null); setChave(k); setDia(null); guardar({ chave: k }); fechar(); }}>{n}{!livre && k === chave && <Check className="fim" />}</button>)}
          <form className="vt-datas" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget), x = String(f.get("de")), y = String(f.get("ate")); if (x && y) { setLivre(x <= y ? { de: x, ate: y } : { de: y, ate: x }); setDia(null); fechar(); } }}><label>De<input type="date" name="de" required max={hoje} defaultValue={p.de} /></label><label>Até<input type="date" name="ate" required max={hoje} defaultValue={p.ate} /></label><button className="vt-bt preto">Aplicar</button></form></>}</Menu>
        <Menu icone={<CalendarRange />} nome="Comparar com" rotulo={b ? intervalo(b) : "Sem comparação"}>{(fechar) => COMPARAR.map(([k, n]) => <button key={k} type="button" className="vt-op" aria-current={k === comp} onClick={() => { setComp(k); guardar({ comp: k }); fechar(); }}>{n}{k === comp && <Check className="fim" />}</button>)}</Menu>
        {dia && <button type="button" className="vt-bt" onClick={() => setDia(null)} title="Voltar ao período inteiro">Só {dia.dica}<X /></button>}
      </div>
      <div className="vt-medidas" style={{ "--n": Math.min(medidas.length, 4) } as CSSProperties}>{medidas.map((x) => { const n = valor(x.dias, p, x.tipo), a = b ? valor(x.dias, b, x.tipo) : null; return <button key={x.id} type="button" className="vt-cartao vt-medida" aria-pressed={x.id === m.id} onClick={() => setQual(x.id)} title="Mostrar no gráfico"><span className="vt-tit" style={{ display: "block" }}>{x.nome}</span><span><span><b>{formatar(n, x.formato)}</b><VarVt agora={n} antes={a} inverso={x.menorMelhor} /></span><Risco v={pontos(x.dias, p, x.tipo).map((k) => k.n)} b={b && pontos(x.dias, b, x.tipo).map((k) => k.n)} /></span></button>; })}</div>
      <div className="vt-duas">
        <section className="vt-cartao"><h2 className="vt-tit">{m.nome} ao longo do tempo</h2><p className="vt-grande"><b>{formatar(valor(m.dias, p, m.tipo), m.formato)}</b><VarVt agora={valor(m.dias, p, m.tipo)} antes={b && valor(m.dias, b, m.tipo)} inverso={m.menorMelhor} />{entre(p.de, p.ate) > 61 && <span className="vt-var">{entre(p.de, p.ate) > 199 ? "por mês" : "por semana"}</span>}</p><LinhaTempo atual={linha} antes={linhaB} nomes={nomes} nome={m.nome} formato={m.formato} inverso={m.menorMelhor} aoEscolher={linha.length > 1 ? setDia : undefined} /></section>
        <section className="vt-cartao" aria-live="polite"><h2 className="vt-tit">{detalhe.titulo}</h2><p style={{ margin: "4px 0 10px", fontSize: 12.5, color: "var(--vt-apagado)" }}>{dia ? dia.dica : "Clique em um ponto do gráfico para ver só aquele dia"}</p>
          {dt.length ? <table className="vt-det"><tbody>{dt.slice(0, 8).map((l) => <tr key={l.nome}><td title={l.nome}><Elo href={l.href}>{l.nome}</Elo></td><td><b>{formatar(l.n, detalhe.formato)}</b></td><td><VarVt agora={l.n} antes={l.a} inverso={detalhe.menorMelhor} /></td></tr>)}{detalhe.tipo !== "ultimo" && dt.length > 1 && <tr><td>{dt.length > 8 ? `Total de ${dt.length}` : "Total"}</td><td><b>{formatar(somaD, detalhe.formato)}</b></td><td><VarVt agora={somaD} antes={somaA} inverso={detalhe.menorMelhor} /></td></tr>}</tbody></table> : <p className="vt-vazio">{detalhe.vazio ?? "Sem registros nesta data"}</p>}</section>
      </div>
      {listaCartoes.some(ver) && <div className="vt-tres">
        {quebras.filter((q) => ver(q.titulo)).map((q) => { const l = tabela(q); return <section key={q.titulo} className="vt-cartao"><h2 className="vt-tit" style={{ marginBottom: 6 }}>{q.titulo}</h2>{l.length ? l.slice(0, 7).map((k) => <div key={k.nome} className="vt-barra"><span title={k.nome}><Elo href={k.href}>{k.nome}</Elo></span><b>{formatar(k.n, q.formato)}</b><VarVt agora={k.n} antes={k.a} inverso={q.menorMelhor} /><i style={{ "--w": `${Math.max(1, (k.n / (l[0].n || 1)) * 100)}%` } as CSSProperties} /></div>) : <p className="vt-vazio">{q.vazio ?? "Sem registros nesta data"}</p>}</section>; })}
        {listaCartoes.includes("Por dia da semana") && ver("Por dia da semana") && <section className="vt-cartao"><h2 className="vt-tit" style={{ marginBottom: 14 }}>{m.nome} por dia da semana</h2>{porSemana.some(Boolean) ? <div className="vt-colunas" role="img" aria-label={SEMANA.map((s, i) => `${s} ${formatar(porSemana[i], m.formato)}`).join(", ")}>{SEMANA.map((s, i) => <div key={s}><b>{formatar(porSemana[i], m.formato, true)}</b><i data-maior={porSemana[i] === maiorS} style={{ height: `${Math.max(1.5, (porSemana[i] / maiorS) * 100)}%`, animationDelay: `${i * 40}ms` }} />{s}</div>)}</div> : <p className="vt-vazio">Sem registros neste período</p>}</section>}
        {cartoes.filter((c) => ver(c.titulo)).map((c) => <section key={c.titulo} className={`vt-cartao${c.largo ? " vt-larga" : ""}`}><h2 className="vt-tit" style={{ marginBottom: 6 }}>{c.titulo}</h2>{c.conteudo}</section>)}
      </div>}
      {children}
    </div>
  );
}
