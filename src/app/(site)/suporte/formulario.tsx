"use client";
import { startTransition, useActionState } from "react";
import { Loader2 } from "lucide-react";
import { enviar } from "./acao";
import { ASSUNTOS } from "./assuntos";
export function Formulario({ assunto }: { assunto?: string }) {
  const [r, f, p] = useActionState(enviar, undefined);
  if (r?.ok) return <div className="painel" role="status"><h2>Mensagem recebida</h2><p className="mt-3 text-[var(--t2)]">Estevam lê e responde pelo e-mail que você deixou, em até cinco dias úteis.</p></div>;
  const L = "grid gap-1.5 text-[14.5px] font-medium";
  return <form action={f} onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => f(d)); }} className="painel grid gap-5"><div className="grid gap-5 sm:grid-cols-2"><label className={L}>Nome<input name="nome" required maxLength={90} autoComplete="name" className="campo" /></label><label className={L}>E-mail<input name="email" type="email" required maxLength={160} autoComplete="email" className="campo" /></label></div><label className={L}>Assunto<select name="assunto" defaultValue={assunto ?? ASSUNTOS[0]} className="campo">{ASSUNTOS.map((a) => <option key={a}>{a}</option>)}</select></label><label className={L}>Mensagem<textarea name="texto" required minLength={12} maxLength={4000} rows={7} className="campo" placeholder="Se for um erro, diga o sistema, a versão (ttyai --version) e o que apareceu na tela." /></label><input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />{r?.erro && <p role="alert" className="text-[15px] font-medium text-[var(--laca-t)]">{r.erro}</p>}<div className="flex flex-wrap items-center gap-4"><button disabled={p} className="pilula pilula-branca !h-11 !px-6">{p && <Loader2 size={16} className="animate-spin" />}Enviar</button><span className="text-[13.5px] text-[var(--t3)]">Não mande senha nem chave.</span></div></form>;
}
