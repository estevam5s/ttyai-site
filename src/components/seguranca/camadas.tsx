"use client";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Check, Copy, Download, Fingerprint, KeyRound, LifeBuoy, Loader2, Pencil, Printer, ShieldCheck, Smartphone } from "lucide-react";
import type { Chave, Estado } from "@/lib/seguranca";
import {
  cadastroConcluir, cadastroOpcoes, codigosNovos, definirInatividade, exigirChave, removerChaveAcao, renomearChaveAcao, totpAtivar, totpIniciar, totpRemover, trocarSenha,
} from "@/app/seguranca-acoes";
import { SISTEMA } from "@/lib/seguranca/config";
import { TEMA as t } from "./tema";
import { comConfirmacao } from "./confirmar";
import { cadastrar, type Tipo } from "./webauthn";

const dia = (s: string | null) => (s ? new Date(s).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "nunca");

function Cartao({ icone: I, titulo, ligada, resumo, children }: { icone: typeof KeyRound; titulo: string; ligada: boolean; resumo: string; children: ReactNode }) {
  return (
    <section className={`${t.cartao} flex min-w-0 flex-col p-5`} aria-label={titulo}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <I className="size-5 shrink-0" />
        <h2 className="text-[15.5px] font-semibold">{titulo}</h2>
        <span className={ligada ? t.selo : t.seloNeutro}>{ligada ? "Ligada" : "Desligada"}</span>
      </header>
      <p className={`mt-2 text-[13.5px] leading-relaxed ${t.suave}`}>{resumo}</p>
      <div className="mt-4 flex flex-1 flex-col gap-3">{children}</div>
    </section>
  );
}

function LinhaChave({ c, feito }: { c: Chave; feito: (e?: string) => void }) {
  const [modo, setModo] = useState<"" | "nome" | "tirar">("");
  const [nome, setNome] = useState(c.name);
  const [indo, ir] = useTransition();
  return (
    <li className={`border-t py-3 first:border-t-0 first:pt-0 ${t.linha}`}>
      {modo === "nome" ? (
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); ir(async () => { const r = await renomearChaveAcao(c.id, nome); feito(r.error); if (r.ok) setModo(""); }); }}>
          <input aria-label="Nome da chave" autoFocus value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} className={`${t.campo} min-w-0 flex-1`} />
          <button disabled={indo} className={t.secundario}>Salvar</button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
          <span className="min-w-0 flex-1">
            <b className="block truncate font-medium">{c.name}</b>
            <span className={`block text-[12.5px] ${t.suave}`}>{c.genuine ? (c.model && c.model !== c.name ? `${c.model}, original. ` : "Original da Yubico. ") : ""}Desde {dia(c.created_at)}, último uso {dia(c.last_used_at)}</span>
          </span>
          {modo === "tirar" ? <>
            <button disabled={indo} className={t.perigo} onClick={() => ir(async () => { const r = await comConfirmacao(() => removerChaveAcao(c.id)); feito(r.error); setModo(""); })}>{indo && <Loader2 className="size-3.5 animate-spin" />} Confirmar</button>
            <button className={t.secundario} onClick={() => setModo("")}>Cancelar</button>
          </> : <>
            <button className={t.icone} aria-label={`Renomear ${c.name}`} onClick={() => setModo("nome")}><Pencil className="size-4" /></button>
            <button className={t.secundario} onClick={() => setModo("tirar")}>Remover</button>
          </>}
        </div>
      )}
    </li>
  );
}

function Codigos({ lista, fechar }: { lista: string[]; fechar: () => void }) {
  const caixa = useRef<HTMLDialogElement>(null);
  const [guardei, setGuardei] = useState(false), [copiado, setCopiado] = useState(false);
  useEffect(() => { caixa.current?.showModal(); }, []);
  const texto = `Códigos de recuperação: ${SISTEMA.nome}\n\n${lista.join("\n")}\n\nCada código vale uma vez.\n`;
  return (
    <dialog ref={caixa} onCancel={(e) => e.preventDefault()} aria-labelledby="cod-titulo" className={`${t.janela} seg-imprimir`}>
      <style>{"@media print { body > *:not(:has(.seg-imprimir)) { display: none !important } .seg-imprimir { border: 0 !important; box-shadow: none !important } .seg-nao { display: none !important } }"}</style>
      <h2 id="cod-titulo" className="text-[18px] font-semibold tracking-[-0.01em]">Códigos de recuperação do {SISTEMA.nome}</h2>
      <p className={`mt-1 text-[13.5px] leading-relaxed ${t.suave}`}>Cada um vale uma vez e entra no lugar da segunda etapa se você perder a chave ou o celular. Eles não aparecem de novo.</p>
      <ol className={`my-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border p-4 font-mono text-[14px] ${t.linha}`}>{lista.map((c) => <li key={c}>{c}</li>)}</ol>
      <div className="seg-nao flex flex-wrap gap-2">
        <button className={t.secundario} onClick={async () => { await navigator.clipboard.writeText(texto); setCopiado(true); }}>{copiado ? <Check className="size-4" /> : <Copy className="size-4" />} {copiado ? "Copiado" : "Copiar"}</button>
        <button className={t.secundario} onClick={() => { const u = URL.createObjectURL(new Blob([texto], { type: "text/plain" })); const a = document.createElement("a"); a.href = u; a.download = `codigos-${SISTEMA.id}.txt`; a.click(); URL.revokeObjectURL(u); }}><Download className="size-4" /> Baixar</button>
        <button className={t.secundario} onClick={() => print()}><Printer className="size-4" /> Imprimir</button>
      </div>
      <label className="seg-nao mt-5 flex items-center gap-2.5 text-[14px]"><input type="checkbox" checked={guardei} onChange={(e) => setGuardei(e.target.checked)} className="size-4" /> Guardei os códigos em um lugar seguro</label>
      <button disabled={!guardei} onClick={fechar} className={`seg-nao mt-4 w-full justify-center ${t.principal}`}>Concluir</button>
    </dialog>
  );
}

export function Camadas({ e, chaves, comSenha = false }: { e: Estado; chaves: Chave[]; comSenha?: boolean }) {
  const [aviso, setAviso] = useState<{ erro?: string; ok?: string }>({});
  const [codigos, setCodigos] = useState<string[] | null>(null);
  const [qr, setQr] = useState<{ qr: string; texto: string } | null>(null);
  const [cod, setCod] = useState("");
  const [tirar, setTirar] = useState(false);
  const [fazendo, setFazendo] = useState<string>();
  const [senhas, setSenhas] = useState(["", "", ""]);

  const rodar = async <R extends { ok?: boolean; error?: string }>(nome: string, fn: () => Promise<R>, certo?: string) => {
    setFazendo(nome); setAviso({});
    try {
      const r = await fn();
      setAviso(r.ok ? { ok: certo } : { erro: r.error });
      return r;
    } catch { setAviso({ erro: "Sem resposta do servidor. Tente de novo." }); } finally { setFazendo(undefined); }
  };
  const nova = (tipo: Tipo) => rodar(tipo, async () => {
    const r = await cadastrar(tipo, () => comConfirmacao(() => cadastroOpcoes(tipo)), (d, x) => cadastroConcluir(tipo, d, x, ""));
    if (r.ok && r.codigos) setCodigos(r.codigos);
    return r;
  }, tipo === "yubikey" ? "YubiKey cadastrada." : "Biometria cadastrada.");
  const gira = (n: string) => fazendo === n && <Loader2 className="size-4 animate-spin" />;
  const linha = (c: Chave) => <LinhaChave key={c.id} c={c} feito={(erro) => setAviso({ erro })} />;
  const yk = chaves.filter((c) => c.kind === "yubikey"), bio = chaves.filter((c) => c.kind === "biometria");
  const ligadas = [yk.length > 0, bio.length > 0, e.totp, e.codigos > 0].filter(Boolean).length;
  const segunda = yk.length + bio.length > 0 || e.totp;

  return (
    <div className="mb-5">
      <div className={`${t.cartao} mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 p-5`}>
        <ShieldCheck className={`size-7 shrink-0 ${segunda ? t.bom : t.suave}`} />
        <div className="min-w-[200px] flex-1">
          <p className="text-[16px] font-semibold">{ligadas} de 4 camadas ligadas</p>
          <p className={`mt-0.5 text-[13.5px] ${t.suave}`}>{!segunda ? "Hoje a senha sozinha abre o painel. Ligue pelo menos uma camada." : e.exigeChave ? "O painel só abre com a YubiKey ou com um código de recuperação." : "Depois da senha, o painel pede uma segunda prova."}</p>
        </div>
        <div className="flex w-full gap-1.5 sm:w-44" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < ligadas ? t.barra : t.barraVazia}`} />)}</div>
      </div>
      <div aria-live="polite">{aviso.erro ? <p role="alert" className={`mb-4 ${t.erro}`}>{aviso.erro}</p> : aviso.ok ? <p className={`mb-4 ${t.certo}`}>{aviso.ok}</p> : null}</div>

      <div className="grid gap-4 md:grid-cols-2">
        <Cartao icone={KeyRound} titulo="YubiKey" ligada={yk.length > 0} resumo="Chave física. Só chaves originais da Yubico são aceitas, sempre com PIN. Protege até contra página falsa.">
          {yk.length > 0 && <ul>{yk.map(linha)}</ul>}
          <div className="mt-auto flex flex-wrap items-center gap-3">
            {yk.length < 5 && <button disabled={!!fazendo} onClick={() => nova("yubikey")} className={yk.length ? t.secundario : t.principal}>{gira("yubikey")} {yk.length ? "Cadastrar outra" : "Cadastrar YubiKey"}</button>}
            {yk.length === 1 && <span className={`text-[12.5px] ${t.suave}`}>Uma segunda chave serve de reserva.</span>}
          </div>
          {yk.length > 0 && (
            <label className={`flex items-start gap-3 border-t pt-3 text-[13.5px] ${t.linha}`}>
              <input type="checkbox" className="mt-0.5 size-4" checked={e.exigeChave} disabled={!!fazendo}
                onChange={(x) => { const v = x.target.checked; rodar("exigir", () => comConfirmacao(() => exigirChave(v), v ? "yubikey" : undefined), v ? "Agora só a YubiKey abre o painel." : "Exigência desligada."); }} />
              <span><b className="font-medium">Só entrar com a YubiKey</b><span className={`block text-[12.5px] ${t.suave}`}>O autenticador e a biometria deixam de abrir o painel. Os códigos de recuperação continuam valendo.</span></span>
            </label>
          )}
        </Cartao>

        <Cartao icone={Fingerprint} titulo="Biometria" ligada={bio.length > 0} resumo="Touch ID, Face ID ou Windows Hello. A digital e o rosto ficam no aparelho; o servidor guarda só uma chave pública.">
          {bio.length > 0 && <ul>{bio.map(linha)}</ul>}
          {bio.length < 5 && <div className="mt-auto"><button disabled={!!fazendo} onClick={() => nova("biometria")} className={bio.length ? t.secundario : t.principal}>{gira("biometria")} {bio.length ? "Cadastrar este aparelho também" : "Cadastrar este aparelho"}</button></div>}
        </Cartao>

        <Cartao icone={Smartphone} titulo="Google Authenticator" ligada={e.totp} resumo={e.totp ? `Ligado em ${dia(e.totpDesde)}. O aplicativo gera um código novo a cada 30 segundos.` : "Um código de 6 números que muda a cada 30 segundos. Também funciona no Authy, no 1Password e em outros aplicativos."}>
          {qr ? (
            <form className="space-y-3" onSubmit={(x) => { x.preventDefault(); rodar("totp", async () => { const r = await comConfirmacao(() => totpAtivar(cod)); setCod(""); if (r.ok) { setQr(null); if (r.codigos) setCodigos(r.codigos); } return r; }, "Autenticador ligado."); }}>
              <div className="flex flex-wrap items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr.qr} alt="QR Code para o aplicativo autenticador" width={164} height={164} className="rounded-md bg-white" />
                <div className="min-w-[180px] flex-1 text-[13px]"><p className={t.suave}>Leia o QR Code no aplicativo. Sem câmera, digite esta chave:</p><p className="mt-2 break-all font-mono text-[12.5px]">{qr.texto.match(/.{1,4}/g)?.join(" ")}</p></div>
              </div>
              <div><label className={t.rotulo} htmlFor="totp">Código que apareceu no aplicativo</label><input id="totp" value={cod} onChange={(x) => setCod(x.target.value)} required inputMode="numeric" autoComplete="one-time-code" maxLength={7} className={`${t.campo} font-mono tracking-[.12em]`} /></div>
              <div className="flex flex-wrap gap-2"><button disabled={!!fazendo} className={t.principal}>{gira("totp")} Ligar</button><button type="button" onClick={() => setQr(null)} className={t.secundario}>Cancelar</button></div>
            </form>
          ) : (
            <div className="mt-auto flex flex-wrap gap-2">
              <button disabled={!!fazendo} className={e.totp ? t.secundario : t.principal} onClick={() => rodar("qr", async () => { const r = await comConfirmacao(totpIniciar); if (r.ok) setQr(r); return r; })}>{gira("qr")} {e.totp ? "Trocar de celular" : "Ligar o autenticador"}</button>
              {e.totp && (tirar
                ? <><button disabled={!!fazendo} className={t.perigo} onClick={() => rodar("tirar", async () => { const r = await comConfirmacao(totpRemover); setTirar(false); return r; }, "Autenticador removido.")}>Confirmar remoção</button><button className={t.secundario} onClick={() => setTirar(false)}>Cancelar</button></>
                : <button className={t.secundario} onClick={() => setTirar(true)}>Remover</button>)}
            </div>
          )}
        </Cartao>

        <Cartao icone={LifeBuoy} titulo="Códigos de recuperação" ligada={e.codigos > 0} resumo={e.codigos ? `Restam ${e.codigos} de 8. Cada um vale uma vez, para quando você perder a chave ou o celular.` : segunda ? "Os códigos acabaram. Gere outros para não ficar trancado fora." : "Oito códigos de uso único. São criados sozinhos quando você liga a primeira camada."}>
          {segunda && <div className="mt-auto"><button disabled={!!fazendo} className={e.codigos ? t.secundario : t.principal} onClick={() => rodar("codigos", async () => { const r = await comConfirmacao(codigosNovos); if (r.ok) setCodigos(r.codigos); return r; })}>{gira("codigos")} Gerar códigos novos</button>{e.codigos > 0 && <p className={`mt-2 text-[12.5px] ${t.suave}`}>Os antigos deixam de valer.</p>}</div>}
        </Cartao>
      </div>

      <div className={`${t.cartao} mt-4 flex flex-wrap items-center justify-between gap-3 p-5`}>
        <label htmlFor="inativo" className="min-w-[220px] flex-1 text-[14px]"><b className="font-semibold">Sair sozinho quando parado</b><span className={`block text-[13px] ${t.suave}`}>A sessão termina depois deste tempo sem uso. Mesmo em uso, ela dura no máximo 12 horas.</span></label>
        <select id="inativo" key={e.inatividade} defaultValue={e.inatividade} disabled={!!fazendo} className={`${t.campo} !w-auto`} onChange={(x) => { const el = x.target, v = Number(el.value); rodar("inativo", () => comConfirmacao(() => definirInatividade(v)), "Tempo salvo.").then((r) => { if (!r?.ok) el.value = String(e.inatividade); }); }}>
          <option value={0}>Desligado</option><option value={15}>15 minutos</option><option value={30}>30 minutos</option><option value={60}>1 hora</option><option value={120}>2 horas</option>
        </select>
      </div>

      {comSenha && (
        <form className={`${t.cartao} mt-4 p-5`} onSubmit={(x) => { x.preventDefault(); rodar("senha", async () => { const r = await comConfirmacao(() => trocarSenha(senhas[0], senhas[1], senhas[2])); if (r.ok) setSenhas(["", "", ""]); return r; }, "Senha trocada. As outras sessões foram encerradas."); }}>
          <h2 className="text-[15.5px] font-semibold">Trocar senha</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">{["Senha atual", "Nova senha", "Repita a nova"].map((r, i) => (
            <div key={r}><label className={t.rotulo} htmlFor={`s${i}`}>{r}</label><input id={`s${i}`} type="password" required minLength={i ? 12 : 1} autoComplete={i ? "new-password" : "current-password"} value={senhas[i]} onChange={(x) => setSenhas(senhas.map((v, j) => (j === i ? x.target.value : v)))} className={t.campo} /></div>
          ))}</div>
          <div className="mt-3 flex flex-wrap items-center gap-3"><button disabled={!!fazendo} className={t.principal}>{gira("senha")} Trocar senha</button><span className={`text-[12.5px] ${t.suave}`}>12 ou mais caracteres, com maiúscula, minúscula e número.</span></div>
        </form>
      )}
      {codigos && <Codigos lista={codigos} fechar={() => setCodigos(null)} />}
    </div>
  );
}
