import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INDICE, provedores } from "@/lib/dados";
import { Titulo } from "@/components/site/casca";
import { Comando } from "@/components/site/comando";
import { TabelaModelos } from "@/components/site/modelos";
export const dynamicParams = true;
export const revalidate = 86400;
export const generateStaticParams = () => ["anthropic", "openai", "google", "nvidia", "openrouter", "deepseek"].map((id) => ({ id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params, p = INDICE.find((x) => x.id === id); return p ? { title: `${p.nome}: modelos na ttyai`, description: `Como usar ${p.nome} na ttyai: chave, modelos disponíveis, contexto e preço por milhão de tokens.`, alternates: { canonical: `/modelos/${id}` } } : { title: "Página não encontrada", robots: { index: false } }; }
export default async function Provedor({ params }: P) {
  const { id } = await params, p = provedores().find((x) => x.id === id); if (!p) notFound();
  const m = p.modelos.find((x) => x[2] === "chat" && x[7] & 1) ?? p.modelos[0];
  return <><Titulo trilha={[["/modelos", "Modelos"]]} t={p.nome} s={<>{p.modelos.length} {p.modelos.length === 1 ? "modelo" : "modelos"} no catálogo.{p.doc && <> <a href={p.doc} rel="noopener nofollow" className="text-[var(--laca-t)] underline underline-offset-4">Documentação do provedor</a></>}</>} /><div className="caixa py-12"><div className="grid gap-10 lg:grid-cols-2"><div><h2 className="barra mb-5">Ligar</h2><Comando c={`ttyai auth login ${p.id}`} />{p.env.length > 0 && <p className="mt-4 text-[15.5px] text-[var(--t2)]">Também serve a variável {p.env.map((e, i) => <span key={e}>{i > 0 && ", "}<code className="rounded bg-[var(--cartao-2)] px-1.5 py-0.5 font-mono text-[13.5px]">{e}</code></span>)} no ambiente.</p>}</div><div><h2 className="barra mb-5">Usar</h2><Comando c={`ttyai run -m ${p.id}/${m[0]} "explica este projeto"`} /><p className="mt-4 text-[15.5px] text-[var(--t2)]">Dentro da ttyai, <code className="font-mono text-[14px]">/modelos</code> abre a lista.</p></div></div>
    <h2 className="barra mb-5 mt-14">Modelos</h2><TabelaModelos l={p.modelos} /></div></>;
}
