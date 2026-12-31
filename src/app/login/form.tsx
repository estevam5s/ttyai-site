"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="grid gap-1.5">
        <label className="text-[13px] font-semibold" htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="cb-input" />
      </div>
      <div className="grid gap-1.5">
        <label className="text-[13px] font-semibold" htmlFor="password">Senha</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="cb-input pr-11" />
          <button type="button" onClick={() => setShow(!show)} className="cb-muted absolute inset-y-0 right-0 grid w-11 place-items-center" aria-label={show ? "Esconder senha" : "Mostrar senha"}>
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {state?.error && <p role="alert" className="rounded-[12px] bg-[var(--cb-down-soft)] px-3 py-2 text-[13.5px] font-semibold text-[var(--cb-down)]">{state.error}</p>}
      <button disabled={pending} className="cb-btn cb-btn-ink w-full">{pending && <Loader2 className="size-4 animate-spin" />} Entrar</button>
    </form>
  );
}
