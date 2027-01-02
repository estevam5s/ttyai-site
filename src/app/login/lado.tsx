"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { GrainGradient } from "@paper-design/shaders-react";
import { Check, Copy, Download } from "lucide-react";
const S = { mac: "macOS", linux: "Linux", win: "Windows" } as const; type Qual = keyof typeof S;
/** Lado direito: o gradiente e o comando de instalar para o sistema de quem abriu. */
export function Lado({ site }: { site: string }) {
  const [so, setSo] = useState<Qual>("mac"), [ok, setOk] = useState(false), [vivo, setVivo] = useState(0), [gl, setGl] = useState(false);
  useEffect(() => { const a = navigator.userAgent; setSo(/Windows/.test(a) ? "win" : /Linux|Android/.test(a) ? "linux" : "mac"); setVivo(matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1); try { setGl(!!document.createElement("canvas").getContext("webgl2")); } catch {} }, []);
  const cmd = so === "win" ? `irm ${site}/instalar.ps1 | iex` : `curl -fsSL ${site}/instalar.sh | sh`;
  return <aside className="lg-d">{gl && <GrainGradient className="lg-sh" speed={vivo} scale={1} rotation={0} offsetX={0} offsetY={0} softness={0.5} intensity={0.5} noise={0.25} shape="corners" frame={2854.5} colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]} colorBack="#000000" aria-hidden="true" />}
    <h2>Peça no terminal,<br />veja o que mudou</h2>
    <div><div className="lg-x"><header role="group" aria-label="Sistema">{(Object.keys(S) as Qual[]).map((k) => <button key={k} type="button" aria-pressed={so === k} onClick={() => setSo(k)}>{S[k]}</button>)}</header>
      <p><code>{cmd}</code><button type="button" aria-label="Copiar o comando" onClick={() => navigator.clipboard.writeText(cmd).then(() => { setOk(true); setTimeout(() => setOk(false), 1800); }).catch(() => {})}>{ok ? <Check size={17} /> : <Copy size={17} />}</button></p></div>
      <Link href="/instalar" className="lg-w"><Download size={20} />Instalar no {S[so]}</Link><span className="sr-only" role="status">{ok ? "Comando copiado" : ""}</span></div></aside>;
}
