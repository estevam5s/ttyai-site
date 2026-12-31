"use client";
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
/** Linha do terminal: [classe, texto]. Com classe "digita", o texto aparece letra por letra. */
export type Linha = [string, string];
export function Terminal({ titulo, linhas, altura = 340, ritmo = 420 }: { titulo: string; linhas: Linha[]; altura?: number; ritmo?: number }) {
  const [n, setN] = useState(linhas.length), [letra, setLetra] = useState(0), [vez, setVez] = useState(0), ref = useRef<HTMLDivElement>(null), corpo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let vivo = true, t: ReturnType<typeof setTimeout>;
    const espera = (ms: number) => new Promise<void>((r) => { t = setTimeout(r, ms); });
    const toca = async () => { for (let i = 0; i < linhas.length && vivo; i++) { setN(i); setLetra(0); if (linhas[i][0] === "digita") for (let k = 1; k <= linhas[i][1].length && vivo; k++) { setLetra(k); await espera(26 + Math.random() * 34); } if (!vivo) return; setN(i + 1); corpo.current?.scrollTo({ top: 9e9 }); await espera(ritmo); } };
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); setN(0); void toca(); } }, { threshold: 0.35 });
    if (ref.current) o.observe(ref.current);
    return () => { vivo = false; clearTimeout(t); o.disconnect(); };
  }, [vez, linhas, ritmo]);
  return <div ref={ref} className="term"><div className="term-topo"><i /><i /><i /><span className="ml-2 truncate">{titulo}</span><button type="button" onClick={() => { setN(0); setVez((v) => v + 1); }} aria-label="Repetir a demonstração" title="Repetir" className="ml-auto grid size-7 place-items-center rounded-md hover:bg-white/10"><RotateCcw size={13} /></button></div><div ref={corpo} className="term-corpo cb-scroll overflow-y-auto" style={{ height: altura }} role="img" aria-label={linhas.map((l) => l[1]).join("\n")}>{linhas.slice(0, n).map(([c, t], i) => <div key={i} className="linha-entra"><span className={c === "digita" ? "b" : c}>{c === "digita" && <span className="v">&gt; </span>}{t || " "}</span></div>)}{n < linhas.length && linhas[n][0] === "digita" && <div><span className="v">&gt; </span><span className="b">{linhas[n][1].slice(0, letra)}</span><span className="cursor" /></div>}</div></div>;
}
