"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function Pane({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; i?: number }) {
  return (
    <section className={`cb-pane p-5 sm:p-6 ${className}`}>
      {(title || action) && <header className="mb-4 flex min-h-[30px] flex-wrap items-center justify-between gap-2">{title && <h2 className="text-[16px] font-semibold tracking-[-0.02em]">{title}</h2>}{action}</header>}
      {children}
    </section>
  );
}
export function PageTitle({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0"><h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em]">{title}</h1>{sub && <p className="mt-1 max-w-[760px] text-[14px] text-muted-foreground">{sub}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
const COR: Record<string, string> = { ok: "bg-[var(--cb-up-soft)] text-[var(--cb-up)]", aviso: "bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]", erro: "bg-[var(--cb-down-soft)] text-[var(--cb-down)]", info: "bg-[var(--cb-sea-soft)] text-[var(--cb-sea)]", nada: "bg-muted text-muted-foreground" };
export const Badge = ({ k, children }: { k: string; children: ReactNode }) => <span className={`inline-flex h-[22px] items-center whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium ${COR[k] ?? COR.nada}`}>{children}</span>;
export function Numero({ rotulo, valor, sub }: { rotulo: string; valor: ReactNode; sub?: ReactNode }) {
  return <div className="cb-pane p-5"><p className="text-[13px] text-muted-foreground">{rotulo}</p><p className="cb-num mt-2 text-[28px] leading-none">{valor}</p>{sub && <p className="mt-2 text-[12.5px] text-muted-foreground">{sub}</p>}</div>;
}
export function Nota({ v }: { v: number }) {
  const c = v >= 85 ? "var(--cb-up)" : v >= 60 ? "var(--cb-warn)" : "var(--cb-down)";
  return <span className="inline-flex items-center gap-2"><span className="h-[6px] w-[56px] overflow-hidden rounded-full bg-muted"><i className="block h-full rounded-full" style={{ width: `${v}%`, background: c }} /></span><span className="cb-num text-[13px]" style={{ color: c }}>{v}</span></span>;
}
export function Barras({ itens }: { itens: { nome: string; valor: number; href?: string }[] }) {
  const m = Math.max(1, ...itens.map((x) => x.valor));
  if (!itens.length) return <Vazio>Sem dados ainda.</Vazio>;
  return <ul className="grid gap-2.5">{itens.map((r) => <li key={r.nome} className="grid grid-cols-[minmax(0,150px)_1fr_auto] items-center gap-3 text-[13.5px] max-sm:grid-cols-[minmax(0,105px)_1fr_auto]">{r.href ? <a href={r.href} className="truncate hover:underline">{r.nome}</a> : <span className="truncate" title={r.nome}>{r.nome}</span>}<span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-[var(--ac)]" style={{ width: `${Math.max(1.5, (r.valor / m) * 100)}%` }} /></span><span className="cb-num min-w-10 text-right">{r.valor.toLocaleString("pt-BR")}</span></li>)}</ul>;
}
export const Vazio = ({ children }: { children: ReactNode }) => <div className="cb-hatch rounded-[18px] px-6 py-9 text-center text-[13.5px] text-muted-foreground">{children}</div>;

export type Resposta = { ok?: string; erro?: string; confirmar?: boolean } | undefined;
export function Aviso({ r }: { r: Resposta }) {
  if (!r?.ok && !r?.erro) return null;
  return <p role={r.erro ? "alert" : "status"} className={`rounded-[14px] px-3.5 py-2.5 text-[13.5px] font-medium ${r.erro ? "bg-[var(--cb-down-soft)] text-[var(--cb-down)]" : "bg-[var(--cb-up-soft)] text-[var(--cb-up)]"}`}>{r.erro ?? r.ok}</p>;
}
const Indo = createContext(false);
/** Envia sem o reset automático do React: se a ação recusar, o que a pessoa digitou continua no campo. */
export const semReset = (f: (fd: FormData) => void) => (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => f(fd)); };
export function Enviar({ children, className = "cb-btn cb-btn-ink", ...p }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const pending = useContext(Indo);
  return <button {...p} disabled={pending} className={className}>{pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}</button>;
}
/** Formulário ligado a uma ação do servidor, com a resposta logo abaixo. */
export function Form({ action, children, className = "grid gap-4", limpar }: { action: (r: Resposta, fd: FormData) => Promise<Resposta>; children: ReactNode; className?: string; limpar?: boolean }) {
  const [r, f, p] = useActionState(action, undefined), ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (limpar && r?.ok) ref.current?.reset(); }, [r, limpar]);
  return <Indo value={p}><form ref={ref} action={f} onSubmit={semReset(f)} className={className}>{children}<Aviso r={r} /></form></Indo>;
}
/** Botão que pede um segundo clique antes de fazer algo que não tem volta. */
export function Certeza({ action, campos, children, pergunta }: { action: (r: Resposta, fd: FormData) => Promise<Resposta>; campos: Record<string, string>; children: ReactNode; pergunta: string }) {
  const [abre, setAbre] = useState(false), [r, f, p] = useActionState(action, undefined);
  return <Indo value={p}><form action={f} onSubmit={semReset(f)} className="flex flex-wrap items-center gap-2">{Object.entries(campos).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}{abre ? <><span className="text-[13px]">{pergunta}</span><Enviar className="cb-btn cb-btn-sm cb-btn-red">Sim</Enviar><button type="button" className="cb-btn cb-btn-sm" onClick={() => setAbre(false)}>Não</button></> : <button type="button" className="cb-btn cb-btn-red" onClick={() => setAbre(true)}>{children}</button>}<Aviso r={r} /></form></Indo>;
}
export const Campo = ({ rotulo, dica, children, className = "" }: { rotulo: string; dica?: string; children: ReactNode; className?: string }) => <label className={`grid content-start gap-1.5 text-[13px] font-semibold ${className}`}>{rotulo}{children}{dica && <span className="text-[12px] font-normal text-muted-foreground">{dica}</span>}</label>;
export const Chave = ({ nome, rotulo, dica, ligado }: { nome: string; rotulo: string; dica?: string; ligado?: boolean }) => <label className="flex cursor-pointer items-start gap-3 text-[13.5px]"><input type="checkbox" name={nome} defaultChecked={ligado} className="mt-0.5 size-[18px] shrink-0 accent-[var(--ac)]" /><span><b className="font-semibold">{rotulo}</b>{dica && <span className="block text-[12.5px] text-muted-foreground">{dica}</span>}</span></label>;
