"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
/** Claro ou escuro. Sem escolha guardada, segue o sistema. */
export function Folha({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState<"claro" | "escuro">("escuro");
  useEffect(() => { let g: string | null = null; try { g = localStorage.getItem("ttyai-entrar"); } catch {} setT(g === "claro" || g === "escuro" ? g : matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "escuro"); const f = (e: Event) => { const n = (e as CustomEvent<"claro" | "escuro">).detail; setT(n); try { localStorage.setItem("ttyai-entrar", n); } catch {} }; addEventListener("lg-tema", f); return () => removeEventListener("lg-tema", f); }, []);
  return <div className="lg" data-tema={t}>{children}</div>;
}
export function Troca() { return <button type="button" className="lg-i" aria-label="Trocar entre claro e escuro" onClick={(e) => { const a = (e.currentTarget.closest(".lg") as HTMLElement).dataset.tema; dispatchEvent(new CustomEvent("lg-tema", { detail: a === "claro" ? "escuro" : "claro" })); }}><Sun size={18} className="lg-sol" /><Moon size={18} className="lg-lua" /></button>; }
