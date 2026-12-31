import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dia, posts } from "@/lib/blog";
import { md } from "@/lib/md";
import { URL_SITE } from "@/lib/marca";
import { Capa, Arte } from "@/components/site/capa";
import { CopiaCodigo } from "@/components/site/lado";
import { Secao, Titulo } from "@/components/site/casca";
export const dynamicParams = false;
export const generateStaticParams = () => posts().map((p) => ({ slug: p.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, p = posts().find((x) => x.slug === slug); return p ? { title: p.titulo, description: p.resumo, alternates: { canonical: `/blog/${slug}` }, openGraph: { type: "article", title: p.titulo, description: p.resumo, publishedTime: p.data, images: ["/brand/og.png"] } } : {}; }
export default async function Texto({ params }: P) {
  const { slug } = await params, p = posts().find((x) => x.slug === slug); if (!p) notFound(); const { html } = await md(p.texto);
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.titulo, description: p.resumo, datePublished: p.data, inLanguage: "pt-BR", author: { "@type": "Person", name: "Estevam Souza" }, url: `${URL_SITE}/blog/${slug}` }) }} /><Titulo trilha={[["/blog", "Blog"]]} t={p.titulo} s={<>{p.resumo}<span className="mt-3 block text-[15px]">{dia(p.data)}, por Estevam Souza</span></>} /><div className="caixa max-w-[820px] py-12"><Arte p={p} className="mb-12" /><div className="md" dangerouslySetInnerHTML={{ __html: html }} /><CopiaCodigo /></div><Secao faixa t="Continue lendo" mais={["/blog", "Todos os textos"]}><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts().filter((x) => x !== p).slice(0, 3).map((x) => <Capa key={x.slug} p={x} />)}</div></Secao></>;
}
