import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BARRA } from "@/lib/dados";
import { Titulo } from "@/components/site/casca";
import { Comando, Copiar } from "@/components/site/comando";
const L = BARRA.filter((b) => b.tipo === "pedido");
export const dynamicParams = false;
export const generateStaticParams = () => L.map((b) => ({ slug: b.nome }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, c = L.find((x) => x.nome === slug); return c ? { title: `/${c.nome}`, description: `O pedido /${c.nome} da ttyai ${c.desc}. Veja o texto completo que vai para o modelo.`, alternates: { canonical: `/comandos/${c.nome}` } } : {}; }
export default async function Pedido({ params }: P) {
  const { slug } = await params, i = L.findIndex((x) => x.nome === slug), b = L[i]; if (!b) notFound();
  const perto = [1, 2, 3].map((k) => L[(i + k) % L.length]), alvo = /ARGUMENTS/.test(b.texto ?? "");
  return <><Titulo trilha={[["/comandos", "Comandos"]]} t={<code className="!font-mono tracking-tight">/{b.nome}</code>} s={`${b.desc[0].toUpperCase()}${b.desc.slice(1)}.`} /><div className="caixa grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_300px]"><div>
    <h2 className="barra mb-5">Como usar</h2><Comando sinal=">" c={`/${b.nome}`} />{alvo && <p className="mt-4 text-[16px] text-[var(--t2)]">O que você escrever depois do nome entra no pedido: um arquivo, uma função ou uma observação. Fora da tela, use <code className="rounded bg-[var(--cartao-2)] px-1.5 py-0.5 text-[14px]">ttyai run &quot;/{b.nome} ...&quot;</code>.</p>}
    <h2 className="barra mb-5 mt-12">O que vai para o modelo</h2><div className="term"><div className="term-topo"><span>{b.nome}.md</span><Copiar texto={b.texto ?? ""} rotulo="Copiar o texto" className="ml-auto grid size-7 place-items-center rounded-md hover:bg-white/10" /></div><div className="term-corpo">{b.texto}</div></div><p className="mt-4 text-[15px] text-[var(--t2)]"><code className="font-mono text-[14px]">$ARGUMENTS</code> é trocado pelo que você escreveu. Quer outro jeito? Crie um arquivo com o mesmo nome em <code className="font-mono text-[14px]">.ttyai/commands/{b.nome}.md</code> e ele passa a valer no seu projeto.</p></div>
    <aside><p className="text-[14px] text-[var(--t3)]">Outros pedidos</p><ul className="mt-3 grid gap-3">{perto.map((x) => <li key={x.nome}><Link href={`/comandos/${x.nome}`} className="cartao"><b>/{x.nome}</b><p>{x.desc}</p></Link></li>)}</ul></aside></div></>;
}
