"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
const N: Record<string, string> = { ctrl: "Ctrl", shift: "Shift", alt: "Alt", super: "⌘", meta: "Alt", return: "Enter", enter: "Enter", escape: "Esc", up: "↑", down: "↓", left: "←", right: "→", pageup: "PgUp", pagedown: "PgDn", space: "Espaço", tab: "Tab", backspace: "Backspace", delete: "Del", home: "Home", end: "End" };
const partes = (t: string) => t.replace("<leader>", "líder ").split(" ").filter(Boolean).flatMap((x) => (x === "líder" ? ["líder"] : x.length > 1 ? x.split("+").map((p) => N[p] ?? (p.length === 1 ? p.toUpperCase() : p)) : [x]));
const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function Atalhos({ l }: { l: { id: string; teclas: string; desc: string }[] }) {
  const [t, setT] = useState(""), v = useMemo(() => l.filter((x) => n(`${x.desc} ${x.teclas} ${x.id}`).includes(n(t.trim()))), [t, l]);
  return <><label className="relative block"><span className="sr-only">Procurar um atalho</span><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--t3)]" aria-hidden /><input type="search" value={t} onChange={(e) => setT(e.target.value)} className="campo !rounded-full !pl-11" placeholder="O que você quer fazer?" /></label><ul className="mt-6">{v.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--linha)] py-3"><span className="text-[15.5px]">{x.desc}</span><span className="flex flex-wrap gap-x-3 gap-y-1.5">{x.teclas.split(",").slice(0, 3).map((k) => <span key={k} className="flex gap-1">{partes(k).map((p, i) => <kbd key={i} className="rounded-md border border-[var(--linha-2)] bg-[var(--cartao)] px-2 py-0.5 text-[12.5px]">{p}</kbd>)}</span>)}</span></li>)}</ul>{!v.length && <p className="painel mt-6 text-center text-[var(--t2)]">Nenhum atalho com isso.</p>}</>;
}
