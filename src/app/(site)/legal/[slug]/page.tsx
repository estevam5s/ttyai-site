import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL, LEGAL_DATA, docLegal } from "@/lib/legal";
import { md } from "@/lib/md";
import { Titulo } from "@/components/site/casca";
export const dynamicParams = false;
export const generateStaticParams = () => LEGAL.map((d) => ({ slug: d.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, d = docLegal(slug); return d ? { title: d.titulo, description: `${d.resumo} Atualizado em ${LEGAL_DATA}.`, alternates: { canonical: `/legal/${slug}` } } : {}; }
export default async function Documento({ params }: P) { const d = docLegal((await params).slug); if (!d) notFound(); const { html } = await md(d.secoes.map((s) => `## ${s.h.replace(/^(\d+)\./, "$1\\.")}\n\n${(s.p ?? []).join("\n\n")}\n\n${(s.l ?? []).map((x) => `- ${x}`).join("\n")}`).join("\n\n"));
  return <><Titulo trilha={[["/legal", "Documentos legais"]]} t={d.titulo} s={`${d.resumo} Atualizado em ${LEGAL_DATA}.`} /><div className="caixa grid gap-14 py-12 lg:grid-cols-[minmax(0,1fr)_260px]"><article className="md max-w-[780px]" dangerouslySetInnerHTML={{ __html: html }} /><nav aria-label="Outros documentos" className="lado self-start">{LEGAL.map((x) => <Link key={x.slug} href={`/legal/${x.slug}`} aria-current={x === d ? "page" : undefined}>{x.titulo}</Link>)}</nav></div></>; }
