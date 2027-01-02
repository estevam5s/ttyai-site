"use client";
import { useActionState, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowBigUp, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { loginAction } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined), [ver, setVer] = useState(false), [maiuscula, setMaiuscula] = useState(false), [email, setEmail] = useState(""), [lembra, setLembra] = useState(false), senha = useRef<HTMLInputElement>(null);
  useEffect(() => { try { const e = localStorage.getItem("ttyai-email"); if (e) { setEmail(e); setLembra(true); } } catch {} }, []);
  useEffect(() => { if (state?.error) senha.current?.focus(); }, [state]);
  const tecla = (e: KeyboardEvent) => setMaiuscula(e.getModifierState?.("CapsLock") ?? false);
  return <form action={(f) => { try { if (lembra) localStorage.setItem("ttyai-email", email.trim()); else localStorage.removeItem("ttyai-email"); } catch {} action(f); }} className="grid gap-4">
    <input type="hidden" name="next" value={next ?? ""} />
    <label className="lg-k"><span>E-mail</span><div><input name="email" type="email" autoComplete="username" inputMode="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} /></div></label>
    <label className="lg-k"><span>Senha</span><div><input ref={senha} name="password" type={ver ? "text" : "password"} autoComplete="current-password" required maxLength={200} onKeyUp={tecla} onKeyDown={tecla} aria-invalid={!!state?.error} /><button type="button" className="lg-i" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder senha" : "Mostrar senha"}>{ver ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
    {maiuscula && <p className="lg-av" role="status"><ArrowBigUp size={16} />A tecla de maiúsculas está ligada.</p>}
    <div className="lg-l"><label><input type="checkbox" checked={lembra} onChange={(e) => setLembra(e.target.checked)} />Lembrar meu e-mail aqui</label><Link className="lg-u" href="/suporte?assunto=acesso">Perdi a senha</Link></div>
    {state?.error && <p role="alert" className="lg-e">{state.error}</p>}
    <button disabled={pending} className="lg-p">{pending && <Loader2 className="size-4 animate-spin" />}{pending ? "Conferindo" : "Entrar"}</button></form>;
}
