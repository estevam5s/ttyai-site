import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DOCS, DOCS_GRUPOS, docDe, lerDoc } from "@/lib/dados";
import { md } from "@/lib/md";
import { CopiaCodigo } from "@/components/site/lado";
export const dynamicParams = false;
export const generateStaticParams = () => [...new Set(DOCS.flatMap((d) => [d.slug, d.caminho]))].map((s) => ({ slug: s.split("/") }));
type P = { params: Promise<{ slug: string[] }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const d = docDe((await params).slug); return d ? { title: d.titulo, description: d.desc.slice(0, 180), alternates: { canonical: `/docs/${d.slug}` } } : {}; }
export default async function Doc({ params }: P) {
  const d = docDe((await params).slug); if (!d) notFound();
  const { html, sumario } = await md(lerDoc(d.slug)), ordem = DOCS_GRUPOS.flatMap((g) => g[1]), i = ordem.indexOf(d.slug), v = (k: number) => DOCS.find((x) => x.slug === ordem[i + k]), a = i > 0 ? v(-1) : undefined, b = v(1), s = sumario.filter((x) => x[0] === 2 || (x[0] === 3 && sumario.length < 22));
  return <div className="grid gap-x-12 xl:grid-cols-[minmax(0,1fr)_210px]"><article className="max-w-[820px] py-10 lg:py-14"><p className="text-[14.5px] text-[var(--laca-t)]">{DOCS_GRUPOS.find((g) => g[1].includes(d.slug))?.[0] ?? "Documentação"}</p><h1 className="mt-2 !text-[clamp(31px,3.8vw,44px)]">{d.titulo}</h1><p className="mb-10 mt-4 text-[18px] text-[var(--t2)]">{d.desc}</p><div className="md" dangerouslySetInnerHTML={{ __html: html }} /><CopiaCodigo />
    <nav aria-label="Páginas vizinhas" className="mt-14 grid gap-4 sm:grid-cols-2">{a ? <Link href={`/docs/${a.slug}`} className="cartao"><span className="text-[13px] text-[var(--t3)]">Anterior</span><b>{a.titulo}</b></Link> : <span />}{b && <Link href={`/docs/${b.slug}`} className="cartao text-right"><span className="text-[13px] text-[var(--t3)]">Próxima</span><b>{b.titulo}</b></Link>}</nav><p className="mt-10 border-t border-[var(--linha)] pt-5 text-[13.5px] text-[var(--t3)]">Texto adaptado da documentação do opencode, licença MIT. Achou erro? <Link href="/contribuir" className="underline">Conte para a gente</Link>.</p></article>
    {s.length > 2 && <nav aria-label="Nesta página" className="cb-scroll sticky top-[57px] hidden max-h-[calc(100dvh-57px)] self-start overflow-y-auto py-14 xl:block"><p className="mb-2 text-[14px] font-semibold">Nesta página</p><div className="lado">{s.map(([n, t, id]) => <a key={id} href={`#${id}`} className={n === 3 ? "!pl-6 !text-[13.5px]" : ""}>{t}</a>)}</div></nav>}</div>;
}
