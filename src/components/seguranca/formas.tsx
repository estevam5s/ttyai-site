"use client";
import { useState, useTransition } from "react";
import { Fingerprint, KeyRound, LifeBuoy, Loader2, Lock, Smartphone } from "lucide-react";
import type { Metodo } from "@/lib/seguranca";
import type { Tema } from "./tema";
import { usar, type Tipo } from "./webauthn";

export const NOMES: Record<Metodo, string> = { senha: "Senha", autenticador: "Autenticador", yubikey: "YubiKey", biometria: "Biometria", recuperacao: "Código de recuperação" };
export const ICONES = { senha: Lock, autenticador: Smartphone, yubikey: KeyRound, biometria: Fingerprint, recuperacao: LifeBuoy };
type R = { ok?: boolean; error?: string };

/** Escolha da forma e a conferência. Serve à segunda etapa do login e à confirmação dentro do painel. */
export function Formas({ formas, t, opcoes, chave, codigo, feito }: {
  formas: Metodo[]; t: Tema; feito: () => void;
  opcoes: (tipo: Tipo) => Promise<any>; chave: (tipo: Tipo, desafio: string, r: any) => Promise<R>; codigo: (m: Metodo, texto: string) => Promise<R>;
}) {
  const [m, setM] = useState<Metodo>(formas[0]);
  const [erro, setErro] = useState<string>();
  const [texto, setTexto] = useState("");
  const [indo, ir] = useTransition();
  const fisica = m === "yubikey" || m === "biometria";
  const mandar = () => ir(async () => {
    setErro(undefined);
    const r = fisica ? await usar(m as Tipo, () => opcoes(m as Tipo), (d, x) => chave(m as Tipo, d, x)) : await codigo(m, texto);
    if (r.ok) feito(); else { setErro(r.error ?? "Não foi possível confirmar."); if (!fisica) setTexto(""); }
  });
  const Icone = ICONES[m];
  return (
    <form onSubmit={(e) => { e.preventDefault(); mandar(); }} className="space-y-4">
      {fisica ? (
        <p className={`flex items-start gap-3 text-[14px] leading-relaxed ${t.suave}`}>
          <Icone className="mt-0.5 size-5 shrink-0" />
          {m === "yubikey" ? "Conecte a YubiKey (ou aproxime no celular), digite o PIN dela e toque no disco dourado." : "Use a digital, o rosto ou o PIN deste aparelho."}
        </p>
      ) : (
        <div>
          <label className={t.rotulo} htmlFor="seg-codigo">{m === "senha" ? "Sua senha" : m === "autenticador" ? "Código de 6 números do aplicativo" : "Um dos seus códigos de recuperação"}</label>
          <input key={m} id="seg-codigo" autoFocus required value={texto} onChange={(e) => setTexto(e.target.value)}
            type={m === "senha" ? "password" : "text"} autoComplete={m === "senha" ? "current-password" : m === "autenticador" ? "one-time-code" : "off"}
            inputMode={m === "autenticador" ? "numeric" : undefined} maxLength={m === "autenticador" ? 7 : m === "recuperacao" ? 14 : 200}
            placeholder={m === "recuperacao" ? "ABCDE-FGHJK" : undefined}
            className={`${t.campo} ${m === "senha" ? "" : "font-mono tracking-[.12em]"}`} />
        </div>
      )}
      {erro && <p role="alert" className={t.erro}>{erro}</p>}
      <button disabled={indo} className={`${t.principal} w-full justify-center`}>
        {indo && <Loader2 className="size-4 animate-spin" />} {fisica ? (indo ? "Aguardando" : `Usar ${m === "yubikey" ? "a YubiKey" : "a biometria"}`) : "Confirmar"}
      </button>
      {formas.length > 1 && (
        <div className={`border-t pt-4 ${t.linha}`}>
          <p className={`mb-2 text-[13px] ${t.suave}`}>Usar outra forma</p>
          <div className="flex flex-wrap gap-2">
            {formas.filter((x) => x !== m).map((x) => { const I = ICONES[x]; return (
              <button key={x} type="button" disabled={indo} onClick={() => { setM(x); setErro(undefined); setTexto(""); }} className={t.secundario}><I className="size-4" /> {NOMES[x]}</button>
            ); })}
          </div>
        </div>
      )}
    </form>
  );
}
