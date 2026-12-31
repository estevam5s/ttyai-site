"use client";
import "@xterm/xterm/css/xterm.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Plus, RotateCw, SquareTerminal, X } from "lucide-react";
import type { Terminal as Xterm } from "@xterm/xterm";
import { em, pasta, pede, type Projeto } from "./motor";
type Pty = { id: string; title: string; command: string; cwd: string; status: "running" | "exited" };
const TECLAS: [string, string, string][] = [["Esc", "\x1b", "Escape"], ["Tab", "\t", "Tab"], ["Ctrl+C", "\x03", "Interromper"], ["Ctrl+X", "\x18", "Tecla líder"], ["↑", "\x1b[A", "Seta para cima"], ["↓", "\x1b[B", "Seta para baixo"], ["←", "\x1b[D", "Seta para a esquerda"], ["→", "\x1b[C", "Seta para a direita"], ["Enter", "\r", "Enter"]];
function Tela({ id, dir, aoSair }: { id: string; dir: string; aoSair: () => void }) {
  const caixa = useRef<HTMLDivElement>(null), ws = useRef<WebSocket | null>(null), [estado, setEstado] = useState<"abrindo" | "ligado" | "caiu">("abrindo"), [vez, setVez] = useState(0), cursor = useRef(0), term = useRef<Xterm | null>(null);
  useEffect(() => {
    let vivo = true, limpar = () => {};
    void (async () => {
      const [{ Terminal }, { FitAddon }, { WebLinksAddon }] = await Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit"), import("@xterm/addon-web-links")]);
      await document.fonts.load('14px "Geist Mono Variable"').catch(() => null); if (!vivo || !caixa.current) return;
      const t = new Terminal({ fontFamily: '"Geist Mono Variable", ui-monospace, Menlo, monospace', fontSize: innerWidth < 640 ? 12 : 14, lineHeight: 1.12, cursorBlink: true, scrollback: 8000, allowProposedApi: true, theme: { background: "#101011", foreground: "#ececee", cursor: "#ff6a4a", selectionBackground: "#ff6a4a55" } }), f = new FitAddon();
      t.loadAddon(f); t.loadAddon(new WebLinksAddon()); t.open(caixa.current); f.fit(); t.focus(); term.current = t; cursor.current = 0;
      const medir = () => { f.fit(); void pede(`pty/${id}?${em(dir)}`, { m: "PUT", j: { size: { rows: t.rows, cols: t.cols } } }).catch(() => null); };
      let tempo: ReturnType<typeof setTimeout>; const ob = new ResizeObserver(() => { clearTimeout(tempo); tempo = setTimeout(medir, 120); }); ob.observe(caixa.current);
      t.onData((d) => ws.current?.readyState === 1 && ws.current.send(d));
      let falhas = 0;
      const ligar = async () => {
        if (!vivo) return; setEstado("abrindo");
        try {
          const { data } = await pede<{ data: { ticket: string } }>(`pty/${id}/connect-token?${em(dir)}`, { m: "POST" }); if (!vivo) return;
          const s = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/painel/ws/${id}?${em(dir)}&cursor=${cursor.current}&ticket=${encodeURIComponent(data.ticket)}`); s.binaryType = "arraybuffer"; ws.current = s;
          s.onopen = () => { falhas = 0; setEstado("ligado"); medir(); };
          s.onmessage = (m) => { if (typeof m.data === "string") { cursor.current += m.data.length; t.write(m.data); return; } const b = new Uint8Array(m.data as ArrayBuffer); if (b[0] === 0) { try { cursor.current = JSON.parse(new TextDecoder().decode(b.slice(1))).cursor; } catch {} } else t.write(b); };
          s.onclose = async () => { if (!vivo) return; const p = await pede<{ data: Pty[] }>(`pty?${em(dir)}`).catch(() => null); if (p && !p.data.some((x) => x.id === id && x.status === "running")) return aoSair(); if (++falhas < 6) setTimeout(ligar, 700 * falhas); else setEstado("caiu"); };
        } catch { if (++falhas < 6) setTimeout(ligar, 900 * falhas); else setEstado("caiu"); }
      };
      void ligar(); limpar = () => { clearTimeout(tempo); ob.disconnect(); ws.current?.close(); t.dispose(); };
    })();
    return () => { vivo = false; limpar(); };
  }, [id, dir, vez, aoSair]);
  return <div className="flex min-h-0 flex-1 flex-col"><div className="relative min-h-0 flex-1 bg-[#101011] p-2"><div ref={caixa} className="h-full w-full overflow-hidden" />{estado !== "ligado" && <div className="absolute inset-0 grid place-items-center bg-[#101011]/75 text-[14px] text-[#d8d8dc]">{estado === "abrindo" ? "Ligando..." : <button type="button" className="cb-btn" onClick={() => setVez((v) => v + 1)}><RotateCw size={15} />A ligação caiu. Tentar de novo</button>}</div>}</div>
    <div className="cb-noscroll flex gap-1.5 overflow-x-auto border-t border-[#2a2a2e] bg-[#161617] p-2 lg:hidden">{TECLAS.map(([n, c, d]) => <button key={n} type="button" aria-label={d} onPointerDown={(e) => { e.preventDefault(); ws.current?.send(c); term.current?.focus(); }} className="h-9 min-w-11 shrink-0 rounded-lg bg-[#2a2a2d] px-3 font-mono text-[13px] text-[#ececee] active:bg-[#ff6a4a] active:text-black">{n}</button>)}</div></div>;
}
export function Terminais({ raiz, projetos, inicial }: { raiz: string; projetos: Projeto[]; inicial?: { dir?: string; clonar?: string; sessao?: string } }) {
  const [abas, setAbas] = useState<Pty[]>([]), [sel, setSel] = useState<string | null>(null), [erro, setErro] = useState(""), [cheia, setCheia] = useState(false), [dir, setDir] = useState(inicial?.dir ?? raiz), fez = useRef(false);
  const ler = useCallback(async () => { const p = await pede<{ data: Pty[] }>(`pty?${em(raiz)}`); const v = p.data.filter((x) => x.status === "running"); setAbas(v); return v; }, [raiz]);
  const abrir = useCallback(async (o: { command?: string; args?: string[]; cwd: string; title: string }) => { setErro(""); try { const r = await pede<{ data: Pty }>(`pty?${em(raiz)}`, { j: { ...o, env: { TERM: "xterm-256color", COLORTERM: "truecolor" } } }); await ler(); setSel(r.data.id); } catch (e) { setErro((e as Error).message); } }, [raiz, ler]);
  useEffect(() => { if (fez.current) return; fez.current = true; void (async () => { try { const v = await ler(), i = inicial; if (i?.clonar || i?.dir || i?.sessao) history.replaceState(null, "", location.pathname);
    if (i?.clonar) return abrir({ command: "git", args: ["clone", "--", i.clonar], cwd: raiz, title: `Clonar ${pasta(i.clonar).replace(/\.git$/, "")}` }); if (i?.sessao || i?.dir) return abrir({ command: "ttyai", args: i.sessao ? ["--session", i.sessao] : [], cwd: i.dir ?? raiz, title: `ttyai, ${pasta(i.dir ?? raiz)}` }); if (v.length) setSel(v[0].id); else await abrir({ command: "ttyai", args: [], cwd: raiz, title: "ttyai" }); } catch (e) { setErro((e as Error).message); } })(); }, [ler, abrir, inicial, raiz]);
  const fechar = async (id: string) => { await pede(`pty/${id}?${em(raiz)}`, { m: "DELETE" }).catch(() => null); const v = await ler().catch(() => []); if (sel === id) setSel(v[0]?.id ?? null); };
  const saiu = useCallback(() => { void ler().then((v) => setSel(v[0]?.id ?? null)).catch(() => null); }, [ler]), atual = abas.find((a) => a.id === sel);
  return <section className={`cb-pane flex flex-col overflow-hidden !p-0 ${cheia ? "fixed inset-0 z-50 !rounded-none" : "h-[calc(100dvh-190px)] min-h-[430px]"}`}>
    <header className="flex flex-wrap items-center gap-2 border-b border-border p-2.5"><div role="tablist" aria-label="Terminais abertos" className="cb-noscroll flex min-w-0 flex-1 gap-1 overflow-x-auto">{abas.map((a) => <span key={a.id} className={`flex shrink-0 items-center rounded-full pl-3 text-[13px] ${a.id === sel ? "bg-muted font-medium" : "text-muted-foreground"}`}><button type="button" role="tab" aria-selected={a.id === sel} onClick={() => setSel(a.id)} className="flex h-9 items-center gap-2"><SquareTerminal size={14} aria-hidden /><span className="max-w-[170px] truncate">{a.title}</span></button><button type="button" aria-label={`Fechar ${a.title}`} onClick={() => void fechar(a.id)} className="grid size-9 place-items-center rounded-full hover:text-foreground"><X size={13} /></button></span>)}</div>
      <select aria-label="Pasta do novo terminal" value={dir} onChange={(e) => setDir(e.target.value)} className="cb-input !h-9 !w-auto max-w-[180px] !rounded-full !py-0 text-[13px]"><option value={raiz}>{pasta(raiz)}</option>{projetos.filter((p) => p.canonical !== raiz && p.canonical.startsWith(raiz)).map((p) => <option key={p.id} value={p.canonical}>{pasta(p.canonical)}</option>)}</select>
      <button type="button" className="cb-btn cb-btn-sm cb-btn-ac" onClick={() => void abrir({ command: "ttyai", args: [], cwd: dir, title: `ttyai, ${pasta(dir)}` })}><Plus size={14} />ttyai</button><button type="button" className="cb-btn cb-btn-sm" onClick={() => void abrir({ command: "bash", args: ["-l"], cwd: dir, title: `Terminal, ${pasta(dir)}` })}><Plus size={14} />Terminal</button><button type="button" aria-label={cheia ? "Sair da tela cheia" : "Tela cheia"} className="cb-btn cb-btn-sm !px-2.5" onClick={() => setCheia(!cheia)}>{cheia ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button></header>
    {erro && <p role="alert" className="bg-[var(--cb-down-soft)] px-4 py-2.5 text-[13.5px] text-[var(--cb-down)]">{erro}</p>}
    {atual ? <Tela key={atual.id} id={atual.id} dir={raiz} aoSair={saiu} /> : <div className="grid flex-1 place-items-center p-8 text-center text-[14px] text-muted-foreground">Nenhum terminal aberto. Escolha a pasta e abra um.</div>}</section>;
}
