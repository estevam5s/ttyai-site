"use client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { Metodo } from "@/lib/seguranca";
import { desistirEtapa, entrarComChave, etapaChave, etapaCodigo, etapaOpcoes, opcoesEntrar } from "@/app/seguranca-acoes";
import { TEMA_LOGIN as t } from "./tema";
import { Formas, ICONES } from "./formas";
import { usar, type Tipo } from "./webauthn";

/** Segunda etapa, depois da senha certa. */
export function SegundaEtapa({ formas, destino }: { formas: Metodo[]; destino: string }) {
  const [saindo, sair] = useTransition();
  return (
    <>
      <Formas formas={formas} t={t} opcoes={etapaOpcoes} chave={etapaChave} feito={() => location.assign(destino)}
        codigo={(m, x) => etapaCodigo(m as "autenticador" | "recuperacao", x)} />
      <button disabled={saindo} onClick={() => sair(async () => { await desistirEtapa(); location.assign("/login"); })} className={`mt-5 text-[13px] underline underline-offset-4 ${t.suave}`}>Voltar e usar outra conta</button>
    </>
  );
}

/** Entrar sem senha. Só aparece o que já está cadastrado. */
export function EntrarSemSenha({ tipos, destino }: { tipos: Tipo[]; destino: string }) {
  const [erro, setErro] = useState<string>();
  const [indo, setIndo] = useState<Tipo>();
  if (!tipos.length) return null;
  const entrar = async (tipo: Tipo) => {
    setErro(undefined); setIndo(tipo);
    const r = await usar(tipo, () => opcoesEntrar(tipo), (d, x) => entrarComChave(tipo, d, x)).catch(() => ({ error: "Sem resposta do servidor. Tente de novo." }));
    if ("ok" in r && r.ok) return location.assign(destino);
    setErro(r.error); setIndo(undefined);
  };
  return (
    <div className={`mt-6 border-t pt-5 ${t.linha}`}>
      <p className={`mb-3 text-[13px] ${t.suave}`}>Ou entre sem senha</p>
      <div className="flex flex-wrap gap-2">
        {tipos.map((tipo) => { const I = ICONES[tipo]; return (
          <button key={tipo} type="button" disabled={!!indo} onClick={() => entrar(tipo)} className={`${t.secundario} min-w-[130px] flex-1 justify-center`}>
            {indo === tipo ? <Loader2 className="size-4 animate-spin" /> : <I className="size-4" />} {tipo === "yubikey" ? "YubiKey" : "Biometria"}
          </button>
        ); })}
      </div>
      {erro && <p role="alert" className={`mt-3 ${t.erro}`}>{erro}</p>}
    </div>
  );
}
