"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Metodo } from "@/lib/seguranca";
import { confirmar, confirmarOpcoes, formasDeConfirmar } from "@/app/seguranca-acoes";
import { TEMA as t } from "./tema";
import { Formas } from "./formas";

type Pedido = { so?: Metodo; resolver: (ok: boolean) => void };
let abrir: ((p: Pedido) => void) | null = null;
const pedir = (so?: Metodo) => new Promise<boolean>((resolver) => (abrir ? abrir({ so, resolver }) : resolver(false)));

/** Roda a ação; se o servidor pedir confirmação, abre a janela e repete a ação uma vez. */
export async function comConfirmacao<T>(fn: () => Promise<T>, so?: Metodo): Promise<T> {
  const r = await fn();
  if (!(r as { confirmar?: boolean } | undefined)?.confirmar) return r;
  return (await pedir(so)) ? fn() : r;
}

/** Uma por painel, no layout. */
export function JanelaConfirmar() {
  const [p, setP] = useState<Pedido | null>(null);
  const [formas, setFormas] = useState<Metodo[] | null>(null);
  const caixa = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    abrir = (novo) => {
      setFormas(null); setP(novo);
      formasDeConfirmar().then((f) => setFormas(novo.so ? f.filter((x) => x === novo.so) : f)).catch(() => setFormas([]));
    };
    return () => { abrir = null; };
  }, []);
  useEffect(() => { if (p) caixa.current?.showModal(); }, [p]);
  const fim = (ok: boolean) => { caixa.current?.close(); p?.resolver(ok); setP(null); };
  if (!p) return null;
  return (
    <dialog ref={caixa} onCancel={(e) => { e.preventDefault(); fim(false); }} aria-labelledby="seg-titulo" className={t.janela}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 id="seg-titulo" className="text-[18px] font-semibold tracking-[-0.01em]">Confirme que é você</h2>
          <p className={`mt-1 text-[13.5px] ${t.suave}`}>Vale por 10 minutos nesta sessão.</p>
        </div>
        <button type="button" onClick={() => fim(false)} aria-label="Fechar" className={`-mr-1 rounded p-1 ${t.suave}`}><X className="size-5" /></button>
      </div>
      {!formas ? <p className={`text-[14px] ${t.suave}`}>Carregando</p>
        : !formas.length ? <p className={t.erro}>{p.so === "yubikey" ? "Cadastre uma YubiKey antes." : "Nenhuma forma de confirmar disponível. Entre de novo."}</p>
        : <Formas formas={formas} t={t} opcoes={confirmarOpcoes} feito={() => fim(true)}
            chave={(tipo, desafio, resposta) => confirmar(tipo, { desafio, resposta })} codigo={(m, x) => confirmar(m, x)} />}
    </dialog>
  );
}
