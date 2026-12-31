"use client";
import { useCallback, useEffect, useRef, useState } from "react";
/** Tudo que o painel pede à ttyai passa por aqui. */
export async function pede<T = unknown>(p: string, o: { m?: string; j?: unknown; corpo?: BodyInit } = {}): Promise<T> {
  const r = await fetch(`/painel/api/ttyai/${p}`, { method: o.m ?? (o.j !== undefined || o.corpo ? "POST" : "GET"), headers: { "x-ttyai": "painel", ...(o.j !== undefined ? { "content-type": "application/json" } : o.corpo ? { "content-type": "application/octet-stream" } : {}) }, body: o.j !== undefined ? JSON.stringify(o.j) : o.corpo });
  if (r.status === 401) { location.href = `/login?next=${encodeURIComponent(location.pathname)}`; throw new Error("Sessão expirada."); }
  if (!r.ok) { const e = await r.json().catch(() => null) as { erro?: string; message?: string; data?: { message?: string } } | null; if (r.status >= 500 && !e?.erro) throw new Error("A ttyai não conseguiu fazer isso agora. Tente de novo."); throw new Error(e?.erro ?? e?.message ?? e?.data?.message ?? `A ttyai recusou o pedido (${r.status}).`); }
  return (r.status === 204 ? null : (r.headers.get("content-type") ?? "").includes("json") ? r.json() : r.text()) as Promise<T>;
}
export const em = (d?: string | null) => (d ? `location%5Bdirectory%5D=${encodeURIComponent(d)}` : "");
export function useMotor<T>(p: string | null, cada = 0) {
  const [v, setV] = useState<T | null>(null), [erro, setErro] = useState(""), vez = useRef(0);
  const ler = useCallback(async () => { if (!p) return; const n = ++vez.current; try { const x = await pede<T>(p); if (n === vez.current) { setV(x); setErro(""); } } catch (e) { if (n === vez.current) setErro((e as Error).message); } }, [p]);
  useEffect(() => { void ler(); if (!cada) return; const t = setInterval(() => { if (!document.hidden) void ler(); }, cada); return () => clearInterval(t); }, [ler, cada]);
  return { v, erro, ler, setV };
}
export type Evento = { type: string; data?: Record<string, unknown> & { sessionID?: string; delta?: string; assistantMessageID?: string } };
export function useEventos(f: (e: Evento) => void) {
  const r = useRef(f); r.current = f; const [ligado, setLigado] = useState(false);
  useEffect(() => { const s = new EventSource("/painel/api/ttyai/event"); s.onopen = () => setLigado(true); s.onerror = () => setLigado(false); s.onmessage = (m) => { try { r.current(JSON.parse(m.data) as Evento); } catch {} }; return () => s.close(); }, []);
  return ligado;
}
export type Sessao = { id: string; parentID?: string; projectID: string; agent?: string; model?: { id: string; providerID: string }; cost: number; tokens: { input: number; output: number; reasoning: number; cache: { read: number; write: number } }; outcome?: string; time: { created: number; updated: number; archived?: number }; title?: string; location: { directory: string } };
export type Projeto = { id: string; canonical: string; name?: string; vcs?: string; time: { created: number; active: number } };
export type Modelo = { id: string; providerID: string; name: string; type?: string; capabilities: { tools: boolean; input: string[] }; cost: { input: number; output: number }[]; limit: { context: number; output: number }; enabled: boolean; status: string };
export const pasta = (d: string) => d.replace(/\/+$/, "").split("/").pop() || d;
export const quando = (t: number) => { const s = (Date.now() - t) / 1000; return s < 60 ? "agora" : s < 3600 ? `há ${Math.round(s / 60)} min` : s < 86400 ? `há ${Math.round(s / 3600)} h` : new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }); };
export const curto = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi` : n >= 1e4 ? `${Math.round(n / 1000)} mil` : n.toLocaleString("pt-BR"));
export const RESULTADO: Record<string, [string, string]> = { succeeded: ["ok", "Terminou"], failed: ["erro", "Falhou"], interrupted: ["aviso", "Interrompida"] };
