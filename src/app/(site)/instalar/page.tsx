import type { Metadata } from "next";
import { ALVOS, URL_SITE, VERSAO } from "@/lib/marca";
import { pacotes, tamanho } from "@/lib/pacotes";
import { Cruz, Secao, Titulo } from "@/components/site/casca";
import { Comando, Copiar, Instalar } from "@/components/site/comando";
import { Janela, Maca, Pinguim } from "@/components/site/icones";
export const metadata: Metadata = { title: "Instalar", description: "Instale a ttyai no macOS, no Windows ou no Linux com um comando, ou baixe o pacote e confira o código SHA-256.", alternates: { canonical: "/instalar" } };
export const dynamic = "force-dynamic";
const I = { macOS: Maca, Windows: Janela, Linux: Pinguim } as const;
export default async function PaginaInstalar() {
  const p = await pacotes();
  return <><Titulo t="Instalar a ttyai" s={`Versão ${VERSAO}. Um comando resolve na maioria dos computadores. Não precisa de Node, Python nem permissão de administrador.`}><div className="[&>div]:mx-0"><Instalar site={URL_SITE} /></div></Titulo>
    <Secao t="Baixar à mão"><div className="grid gap-5 lg:grid-cols-3">{(["macOS", "Windows", "Linux"] as const).map((s) => { const Ic = I[s]; return <div key={s} className="painel"><h3 className="flex items-center gap-2.5 !text-[19px]"><Ic className="size-5" />{s}</h3><ul className="mt-4">{ALVOS.filter((a) => a.sis === s).map((a) => { const x = p[a.id]; return <li key={a.id} className="border-t border-[var(--linha)] py-3.5"><span className="flex items-center justify-between gap-3"><span className="text-[15px]">{a.nome}<span className="block text-[13px] text-[var(--t3)]">{x ? tamanho(x.bytes) : "indisponível"}</span></span>{x && <a href={`/baixar/${VERSAO}/${x.arquivo}`} className="pilula pilula-oca !h-8 !text-[13px]">Baixar</a>}</span>{x && <span className="mt-1.5 flex items-center gap-1 font-mono text-[11.5px] text-[var(--t3)]"><span className="truncate" title={x.sha256}>SHA-256 {x.sha256.slice(0, 24)}...</span><Copiar texto={x.sha256} rotulo="Copiar o código SHA-256" className="grid size-7 shrink-0 place-items-center rounded-md hover:bg-[var(--cartao-2)]" /></span>}</li>; })}</ul></div>; })}</div><p className="mt-6 max-w-[80ch] text-[15px] text-[var(--t2)]">Cada pacote traz um arquivo só. Abra, mova para uma pasta do seu <code className="font-mono text-[13.5px]">PATH</code> e rode. Na dúvida sobre o processador, use o comando de instalação: ele escolhe por você. Versões “sem AVX2” são para computadores de antes de 2013.</p></Secao>
    <Secao faixa t="O que o instalador faz"><div className="grid gap-x-12 gap-y-9 md:grid-cols-2">
      {[["Passo a passo", <p key="a">Descobre o sistema e o processador, baixa o pacote deste site, compara o SHA-256 e para se não bater. Põe o programa em <code>~/.ttyai/bin</code> e acrescenta uma linha no arquivo do seu shell. Quer ler antes? <a href="/instalar.sh" className="text-[var(--laca-t)] underline">instalar.sh</a> e <a href="/instalar.ps1" className="text-[var(--laca-t)] underline">instalar.ps1</a>.</p>],
        ["Aviso de programa desconhecido", <p key="b">Os pacotes ainda não têm assinatura paga da Apple nem da Microsoft. Pelo comando, o macOS não reclama. Baixando pelo navegador, ele pode bloquear: rode <code>xattr -d com.apple.quarantine ./ttyai</code>. No Windows, o SmartScreen pede confirmação.</p>],
        ["Escolher a versão", <Comando key="c" c={`curl -fsSL ${URL_SITE}/instalar | bash -s -- --version ${VERSAO}`} />],
        ["Atualizar", <Comando key="d" c="ttyai upgrade" />],
        ["Remover", <div key="e" className="grid gap-3"><Comando c="ttyai uninstall" /><p>Mantém conversas e configuração. Para apagar tudo, remova também <code>~/.config/ttyai</code> e <code>~/.local/share/ttyai</code>.</p></div>],
        ["Num contêiner", <p key="f">Use o pacote Linux na sua imagem. Precisa de <code>git</code> e, de preferência, <code>ripgrep</code>. O passo a passo para abrir pelo navegador está em <a href="/remoto" className="text-[var(--laca-t)] underline">Usar de longe</a>.</p>]].map(([t, c]) => <div key={t as string}><h3>{t}</h3><div className="mt-3 text-[15.5px] text-[var(--t2)] [&_code]:font-mono [&_code]:text-[13.5px]">{c}</div></div>)}</div></Secao>
    <Cruz l={[["/comecar", "Primeiros passos"], ["/docs/troubleshooting", "Não funcionou?"], ["/novidades", "O que mudou"]]} /></>;
}
