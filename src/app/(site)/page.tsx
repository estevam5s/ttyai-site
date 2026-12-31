import Link from "next/link";
import { ArrowUpRight, ChevronRight, Search } from "lucide-react";
import { BARRA, SKILLS } from "@/lib/dados";
import { FERRAMENTAS } from "@/dados/ferramentas";
import { NUM } from "@/lib/menu-site";
import { URL_SITE } from "@/lib/marca";
import { posts } from "@/lib/blog";
import { Cruz, Secao } from "@/components/site/casca";
import { Abas, Embaralha, type Item } from "@/components/site/filtro";
import { AbreBusca } from "@/components/site/busca";
import { Capa } from "@/components/site/capa";
import { CenaRemota, CenaSkill } from "@/components/site/cenas";
import { Instalar } from "@/components/site/comando";
import { Janela, Maca, Pinguim } from "@/components/site/icones";
import { Terminal, type Linha } from "@/components/site/terminal";
import { Simbolo } from "@/components/marca";

const CASO: Linha[] = [["digita", "O arquivo soma.js tem um erro. Ache, corrija e diga o que era."], ["c", "✱ Procurou **/soma.js, 1 arquivo"], ["c", "→ Leu soma.js"], ["", "A função soma está subtraindo em vez de somar."], ["c", "← Editou soma.js"], ["r", "- function soma(a, b) { return a - b }"], ["g", "+ function soma(a, b) { return a + b }"], ["c", "→ Leu soma.js de novo, para conferir"], ["", "Era o sinal: na linha 1 estava a - b. Troquei por a + b."]];
const PEDIDOS = [
  { t: "Entrei num projeto que não é meu", p: ["/explicar", "por onde começa o pagamento?"], d: "Ela lê o código, segue as chamadas e responde com arquivo e linha. Ajuda a chegar no primeiro dia sem incomodar ninguém.", c: "explicar" },
  { t: "O teste quebrou e eu não sei por quê", p: ["/testar"], d: "Descobre como o projeto roda os testes, acha a causa da falha e conserta o código. O teste só muda se estiver errado, e ela diz o motivo.", c: "testar" },
  { t: "Vou abrir um pull request", p: ["/revisar", "/pr"], d: "Primeiro aponta só os problemas de verdade, do mais grave ao menos grave. Depois escreve o título e o texto e espera a sua confirmação para enviar.", c: "revisar" },
  { t: "Será que deixei uma chave no código?", p: ["/segredos"], d: "Procura chaves e senhas nos arquivos e no histórico do Git. Mostra o tipo, o arquivo e os quatro últimos caracteres, nunca o valor inteiro.", c: "segredos" },
  { t: "A tela estoura no celular", p: ["/celular", "página de preços"], d: "Confere em 375 px o que passa da borda, o texto miúdo e o botão difícil de tocar. Corrige e prova.", c: "celular" },
  { t: "Quero pensar antes de mexer", p: ["/planejar", "trocar o banco para Postgres"], d: "Lista os passos, os arquivos, os riscos e como provar que ficou pronto. Nenhum arquivo é alterado.", c: "planejar" },
];
export default function Home() {
  const pedidos: Item[] = BARRA.filter((b) => b.tipo === "pedido").map((b) => ({ t: `/${b.nome}`, d: b.desc[0].toUpperCase() + b.desc.slice(1), h: `/comandos/${b.nome}`, selo: "Pedido pronto" }));
  const sk = (c: string[]) => SKILLS.filter((s) => c.includes(s.categoria)).slice(0, 9).map((s) => ({ t: s.nome, d: s.resumo, h: `/skills/${s.nome}`, selo: s.autor }));
  return <>
    <section className="relative isolate"><div className="malha" aria-hidden /><div className="caixa pb-14 pt-[clamp(64px,9vw,116px)] text-center">
      <h1 className="mx-auto max-w-[880px]">O agente de IA que mora no seu terminal.</h1>
      <p className="mx-auto mt-6 max-w-[640px] text-[clamp(19px,2.2vw,28px)] font-medium leading-[1.3] tracking-[-.015em] text-[var(--t2)]">Em português, com o modelo que você escolher e as regras que você definir.</p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3"><Link href="/instalar" className="pilula pilula-oca !h-10 !gap-2.5 !pr-2.5">Instalar a ttyai<span className="flex -space-x-1.5">{[Maca, Pinguim, Janela].map((I, i) => <span key={i} className="grid size-[22px] place-items-center rounded-full border border-[#d9d9de] bg-white text-[#17171a]"><I className="size-[13px]" /></span>)}</span></Link><a href="#funcionando" className="flex items-center gap-1.5 py-2 text-[15px] font-medium hover:text-[var(--laca-t)]">Ver funcionando <ChevronRight size={15} aria-hidden /></a></div>
      <AbreBusca className="mx-auto mt-[clamp(38px,6vw,76px)] flex h-[60px] w-full max-w-[1010px] items-center gap-4 rounded-full border border-[var(--linha-2)] bg-[var(--cartao)] px-7 text-left text-[17px] text-[var(--t2)] transition-colors hover:border-[var(--t3)]"><Search size={20} className="shrink-0 text-[var(--t)]" aria-hidden /><span className="flex-1 truncate">Procure entre comandos, {NUM.provedores} provedores de modelo e skills</span><kbd className="hidden rounded-md border border-[var(--linha-2)] px-2 py-0.5 text-[12px] sm:block">/</kbd></AbreBusca>
    </div></section>

    <Secao t="Pedidos prontos, com uma barra" mais={["/comandos", `Ver os ${NUM.barra} comandos com barra`]}><Embaralha itens={pedidos} />
      <div className="mt-8 grid gap-7 md:grid-cols-2">{[[<CenaRemota key="r" />, "/remoto", "Usar de longe", "Deixe a ttyai rodando num servidor seu e abra o terminal pelo navegador do celular ou de outro computador."], [<CenaSkill key="s" />, "/skills", "Skills", "Instruções prontas que o agente carrega sozinho quando a tarefa pede. Entram com um comando."]].map(([c, h, t, d]) => <Link key={h as string} href={h as string} className="group overflow-hidden rounded-2xl border border-[var(--linha)] bg-[var(--cartao)] transition-colors hover:border-[var(--linha-2)]">{c}<span className="block p-5"><span className="flex justify-between text-[18px] font-semibold text-[var(--laca-t)]">{t}<ArrowUpRight size={17} className="text-[var(--t3)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></span><span className="mt-1.5 block text-[15px] text-[var(--t2)]">{d}</span></span></Link>)}</div></Secao>

    <Secao t="Uma conversa de verdade" id="funcionando"><div className="grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]"><Terminal titulo="ttyai run, em ~/projeto" linhas={CASO} altura={330} /><div><p className="text-[21px] font-semibold leading-snug tracking-[-.02em]">Este é o primeiro teste da versão 1.0, sem retoque no resultado.</p><p className="mt-4 text-[16px] text-[var(--t2)]">O erro foi colocado de propósito. O modelo é o Nemotron 3.5 Lightning, da NVIDIA, com chave gratuita, e levou cerca de dez segundos. A ttyai procurou o arquivo, leu, corrigiu e leu de novo para ter certeza.</p><p className="mt-4 text-[16px] text-[var(--t2)]">Aqui as falas estão encurtadas para caber na tela.</p><Link href="/comecar" className="mais mt-5 inline-block">Fazer o seu primeiro pedido →</Link></div></div></Secao>

    <Secao t="Instale uma skill com um comando" mais={["/skills", "Ver todas as skills"]}><Abas grupos={[["Código e infraestrutura", sk(["Código", "Infraestrutura"])], ["Segurança", sk(["Segurança"])], ["Interface e vendas", sk(["Interface e marca", "Cobrança e planos", "Marketing"])], ["Rotina", sk(["Rotina de trabalho"])]]} /></Secao>

    <Secao faixa t="O que o agente tem na mão" mais={["/ferramentas", "Ver as ferramentas"]}><ul className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-3 lg:grid-cols-4">{FERRAMENTAS.map((f) => <li key={f.n}><Link href={`/ferramentas#${f.n}`} className="flex items-center gap-3.5"><span className="icone"><f.i size={20} strokeWidth={1.8} aria-hidden /></span><span><span className="block text-[16px] font-medium leading-tight">{f.t}</span><span className="mt-1 block text-[13px] leading-snug text-[var(--t2)]">{f.d}</span></span></Link></li>)}</ul></Secao>

    <Secao t="O que dá para pedir" mais={["/comandos", "Ver o texto de cada pedido"]}><div className="gap-6 sm:columns-2 lg:columns-3">{PEDIDOS.map((p) => <Link key={p.t} href={`/comandos/${p.c}`} className="surge group mb-6 block break-inside-avoid rounded-2xl border border-[var(--linha-2)] bg-[var(--cartao)] p-5 transition-colors hover:border-[var(--laca)]"><span className="flex justify-between gap-3 text-[17px] font-semibold leading-snug">{p.t}<ArrowUpRight size={16} className="mt-1 shrink-0 text-[var(--t3)] group-hover:text-[var(--laca-t)]" aria-hidden /></span><span className="mt-3.5 block rounded-xl bg-[#121213] px-4 py-3 font-mono text-[13px] leading-[1.7] text-[#ececf0]">{p.p[0].startsWith("/") && p.p[1]?.startsWith("/") ? p.p.map((x) => <span key={x} className="block"><span className="text-[#ff7d61]">&gt; </span>{x}</span>) : <><span className="text-[#ff7d61]">&gt; {p.p[0]}</span> {p.p[1]}</>}</span><span className="mt-3.5 block text-[15px] leading-relaxed text-[var(--t2)]">{p.d}</span></Link>)}</div></Secao>

    <Secao faixa t="Últimas notícias" mais={["/blog", "Ler todos os textos"]}><div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{posts().slice(0, 3).map((p) => <Capa key={p.slug} p={p} />)}</div>
      <div className="relative isolate mt-20 flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-2xl bg-[var(--cartao)] p-[clamp(24px,4vw,44px)] pb-[clamp(90px,9vw,110px)] sm:pb-[clamp(24px,4vw,44px)]"><span className="absolute left-1/2 top-[-10%] -z-10 size-[780px] -translate-x-1/2 rounded-full border border-[var(--linha)]" aria-hidden /><Simbolo className="absolute -bottom-7 left-1/2 -z-10 size-[116px] -translate-x-1/2 opacity-80" pano="var(--cartao-2)" olhos="var(--t3)" /><div><p className="text-[clamp(29px,3.7vw,46px)] font-semibold leading-tight tracking-[-.04em]">Achou uma frase torta?</p><p className="mt-2 text-[18px] text-[var(--t2)]">Conte para a gente. A tradução melhora com quem usa.</p></div><Link href="/contribuir" className="pilula pilula-branca !h-10">Como contribuir</Link></div></Secao>

    <section className="py-16 text-center"><h2 className="mb-9 !text-[clamp(28px,3.4vw,38px)] !tracking-[-.03em]"><span className="arco">Boa sorte · Divirta-se</span></h2><div className="px-4"><Instalar site={URL_SITE} /></div></section>
    <Cruz l={[["/perguntas", "Perguntas frequentes"], ["/comecar", "Primeiros passos"], ["/docs", "Documentação"]]} />
  </>;
}
