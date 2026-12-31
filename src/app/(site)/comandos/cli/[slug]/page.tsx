import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COMANDOS } from "@/lib/dados";
import { Titulo } from "@/components/site/casca";
import { Comando } from "@/components/site/comando";
export const dynamicParams = false;
export const generateStaticParams = () => COMANDOS.map((c) => ({ slug: c.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, c = COMANDOS.find((x) => x.slug === slug); return c ? { title: `ttyai ${c.nome}`, description: `ttyai ${c.nome}: ${c.desc}. Uso, argumentos e opções.`, alternates: { canonical: `/comandos/cli/${slug}` } } : {}; }
const T = ({ t, l }: { t: string; l: string[][] }) => l.length ? <><h2 className="barra mb-4 mt-12">{t}</h2><div className="overflow-x-auto"><table className="tabela"><tbody>{l.map(([a, b]) => <tr key={a}><td className="w-[38%] whitespace-nowrap font-mono text-[13.5px] text-[var(--laca-t)]">{a}</td><td className="text-[var(--t2)]">{b || "Sem descrição no programa."}</td></tr>)}</tbody></table></div></> : null;
export default async function Cli({ params }: P) {
  const { slug } = await params, c = COMANDOS.find((x) => x.slug === slug); if (!c) notFound();
  const pai = c.nome.split(" ")[0], irmaos = COMANDOS.filter((x) => x.nome.split(" ")[0] === pai && x !== c);
  return <><Titulo trilha={[["/comandos", "Comandos"]]} t={<code className="!font-mono tracking-tight">ttyai {c.nome}</code>} s={`${c.desc[0].toUpperCase()}${c.desc.slice(1)}.`} /><div className="caixa max-w-[960px] py-12"><h2 className="barra mb-5">Uso</h2><Comando c={c.uso.replace(/<subcommand>/g, "<comando>").replace(/\[flags\]/g, "[opções]")} /><T t="Argumentos" l={c.args} /><T t="Opções" l={c.opcoes} />
    {irmaos.length > 0 && <><h2 className="barra mb-5 mt-12">Mesma família</h2><ul className="grid gap-3 sm:grid-cols-2">{irmaos.map((x) => <li key={x.slug}><Link href={`/comandos/cli/${x.slug}`} className="cartao h-full"><b>ttyai {x.nome}</b><p>{x.desc}</p></Link></li>)}</ul></>}<p className="mt-10 text-[15px] text-[var(--t2)]">Direto no terminal: <code className="font-mono text-[14px]">ttyai {c.nome} --help</code>.</p></div></>;
}
