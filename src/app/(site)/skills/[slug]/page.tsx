import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SKILLS } from "@/lib/dados";
import { Titulo } from "@/components/site/casca";
import { Comando } from "@/components/site/comando";
const O = "https://oficio.77-216-203-35.sslip.io";
export const dynamicParams = false;
export const generateStaticParams = () => SKILLS.map((s) => ({ slug: s.nome }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, s = SKILLS.find((x) => x.nome === slug); return s ? { title: `${s.titulo} (skill)`, description: s.resumo, alternates: { canonical: `/skills/${slug}` } } : {}; }
export default async function Skill({ params }: P) {
  const { slug } = await params, s = SKILLS.find((x) => x.nome === slug); if (!s) notFound();
  return <><Titulo trilha={[["/skills", "Skills"]]} t={s.titulo} s={s.resumo} /><div className="caixa grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_300px]"><div>{s.codigo_aberto ? <><h2 className="barra mb-5">Instalar</h2><Comando c={`curl -fsSL ${O}/i/${s.nome} | sh`} /><p className="mt-4 text-[16px] text-[var(--t2)]">O instalador põe a pasta em <code className="font-mono text-[14px]">~/.claude/skills/{s.nome}</code>, que a ttyai também lê. Depois, use <code className="font-mono text-[14px]">/skills</code> para conferir.</p><h2 className="barra mb-4 mt-12">Usar</h2><p className="text-[16px] text-[var(--t2)]">Peça a tarefa normalmente. Se quiser garantir, cite o nome:</p><Comando className="mt-4" sinal=">" c={`use a skill ${s.nome}`} /></> : <><h2 className="barra mb-5">Como conseguir</h2><p className="max-w-[62ch] text-[16px] text-[var(--t2)]">Esta skill está apresentada no Ofício, mas o código não é aberto. A página dela explica o que faz e como pedir acesso.</p></>}<a href={`${O}/skills/${s.nome}`} className="pilula pilula-branca mt-8 !h-10">Ver no Ofício</a></div>
    <aside><dl className="painel grid gap-3 text-[15px]">{[["Nome", s.nome], ["Versão", s.versao], ["Assunto", s.categoria], ["Autor", s.autor], ["Código", s.codigo_aberto ? "Aberto" : "Fechado"]].map(([a, b]) => <div key={a} className="flex justify-between gap-4"><dt className="text-[var(--t3)]">{a}</dt><dd className="text-right">{b}</dd></div>)}</dl><p className="mt-7 text-[14px] text-[var(--t3)]">Do mesmo assunto</p><ul className="mt-3 grid gap-3">{SKILLS.filter((x) => x.categoria === s.categoria && x !== s).slice(0, 3).map((x) => <li key={x.nome}><Link href={`/skills/${x.nome}`} className="cartao"><b>{x.nome}</b><p className="line-clamp-2">{x.resumo}</p></Link></li>)}</ul></aside></div></>;
}
