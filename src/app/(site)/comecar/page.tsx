import type { Metadata } from "next";
import Link from "next/link";
import { Cruz, Titulo } from "@/components/site/casca";
import { Comando, Instalar } from "@/components/site/comando";
import { URL_SITE } from "@/lib/marca";
export const metadata: Metadata = { title: "Começar", description: "Instale a ttyai, ligue um modelo e faça o primeiro pedido em poucos minutos.", alternates: { canonical: "/comecar" } };
const REGRA = `{ "permissions": [
  { "action": "shell", "resource": "git status *", "effect": "allow" },
  { "action": "shell", "resource": "npm test *", "effect": "allow" },
  { "action": "shell", "resource": "git push *", "effect": "deny" }
] }`;
const P = ({ n, t, children }: { n: number; t: string; children: React.ReactNode }) => <li className="grid gap-x-8 gap-y-4 border-t border-[var(--linha)] py-10 first:border-0 first:pt-0 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"><h2 className="flex gap-3.5 !text-[21px]"><span className="font-mono text-[15px] font-medium leading-[1.75] text-[var(--laca-t)]">{n}</span>{t}</h2><div className="grid content-start gap-4 text-[16px] text-[var(--t2)]">{children}</div></li>;
export default function Comecar() {
  return <><Titulo t="Da instalação ao primeiro pedido" s="Cinco passos. Você precisa de um terminal e de uma pasta com algum projeto dentro." />
    <div className="caixa py-14"><ol>
      <P n={1} t="Instale"><div className="[&>div]:mx-0"><Instalar site={URL_SITE} /></div><p>O instalador descobre o seu sistema, baixa o pacote certo, confere o código SHA-256 e deixa o programa em <code>~/.ttyai/bin</code>. Prefere baixar à mão? Os doze pacotes estão em <Link href="/instalar" className="text-[var(--laca-t)] underline underline-offset-4">Instalar</Link>.</p></P>
      <P n={2} t="Abra na pasta do projeto"><Comando c="cd meu-projeto && ttyai" /><p>A ttyai trabalha na pasta em que foi aberta. Use uma pasta com Git: fica fácil ver e desfazer o que mudou.</p></P>
      <P n={3} t="Ligue um modelo"><p>Sem chave nenhuma, baixe um modelo que roda no seu computador. A ttyai sugere um pelo tamanho da memória:</p><Comando c="ttyai local baixar" /><p>Para usar um modelo da nuvem, escreva <code>/conectar</code> dentro da ttyai ou rode:</p><Comando c="ttyai auth login" /><p>Vale chave de API ou o login de alguns serviços. São 336 provedores no <Link href="/modelos" className="text-[var(--laca-t)] underline underline-offset-4">catálogo</Link>.</p></P>
      <P n={4} t="Peça"><p>Escreva como falaria com um colega. Cite arquivos com <code>@</code> e use pedidos prontos com <code>/</code>.</p><div className="term"><div className="term-corpo"><span className="v">&gt; </span><span className="b">explica este projeto e diz por onde começar a ler</span>{"\n"}<span className="v">&gt; </span><span className="b">o total em @src/carrinho.ts fica errado quando há desconto</span>{"\n"}<span className="v">&gt; </span><span className="b">/revisar</span></div></div><p><b className="text-[var(--t)]">Antes de editar um arquivo ou rodar um comando, ela pergunta.</b> Você responde: permitir uma vez, permitir sempre ou recusar. Ler o projeto é livre, menos os arquivos <code>.env</code>. Para liberar a rotina e bloquear o que nunca deve acontecer, crie <code>~/.config/ttyai/ttyai.jsonc</code> com isto:</p><div className="term"><div className="term-corpo">{REGRA}</div></div><p>Confia no que está fazendo? <code>/permissoes</code> liga e desliga as perguntas naquela sessão.</p></P>
      <P n={5} t="Confira e, se preciso, volte"><p><code>/diferencas</code> mostra tudo o que mudou. Não gostou? <code>/desfazer</code> volta a última mensagem e os arquivos que ela alterou. <code>/refazer</code> traz de novo.</p><p>Antes de mudança grande, vale um <code>/planejar</code>: o plano sai sem tocar em nada.</p></P>
    </ol></div><Cruz l={[["/docs/permissions", "Definir permissões"], ["/comandos", "Todos os comandos"], ["/atalhos", "Atalhos do teclado"]]} /></>;
}
