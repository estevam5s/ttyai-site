"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
export function Copiar({ texto, rotulo = "Copiar", className = "" }: { texto: string; rotulo?: string; className?: string }) {
  const [ok, setOk] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const copia = async () => { try { await navigator.clipboard.writeText(texto); } catch { const a = Object.assign(document.createElement("textarea"), { value: texto }); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } setOk(true); clearTimeout(t.current); t.current = setTimeout(() => setOk(false), 1600); };
  return <button type="button" onClick={copia} aria-label={ok ? "Copiado" : rotulo} title={ok ? "Copiado" : rotulo} className={className}>{ok ? <Check size={15} /> : <Copy size={15} />}<span className="sr-only" aria-live="polite">{ok ? "Copiado" : ""}</span></button>;
}
export const Comando = ({ c, sinal = "$", className = "" }: { c: string; sinal?: string; className?: string }) => <div className={`comando ${className}`}><code tabIndex={0}><span className="select-none text-[#9a9aa2]">{sinal} </span>{c}</code><Copiar texto={c} rotulo="Copiar o comando" /></div>;
/** Comando de instalação, com o sistema de quem visita já escolhido. */
export function Instalar({ site }: { site: string }) {
  const [win, setWin] = useState(false);
  useEffect(() => setWin(/Win/.test(navigator.userAgent)), []);
  return <div className="mx-auto w-full max-w-[600px]"><div className="mb-3 flex justify-center gap-1 text-[14px]" role="group" aria-label="Sistema">{[["macOS e Linux", false], ["Windows", true]].map(([n, v]) => <button key={String(n)} type="button" aria-pressed={win === v} onClick={() => setWin(v as boolean)} className={`rounded-full px-3.5 py-1 transition-colors ${win === v ? "bg-[var(--cartao-2)] text-[var(--t)]" : "text-[var(--t2)] hover:text-[var(--t)]"}`}>{n}</button>)}</div><Comando sinal={win ? ">" : "$"} c={win ? `irm ${site}/instalar.ps1 | iex` : `curl -fsSL ${site}/instalar | bash`} /></div>;
}
