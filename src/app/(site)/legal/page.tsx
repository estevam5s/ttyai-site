import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL, LEGAL_DATA } from "@/lib/legal";
import { Titulo } from "@/components/site/casca";
export const metadata: Metadata = { title: "Documentos legais", description: "Termos, privacidade, cookies, LGPD, licença, retenção, SLA e segurança da ttyai.", alternates: { canonical: "/legal" } };
export default function Legal() { return <><Titulo t="Documentos legais" s={`O que vale para o programa, para este site e para o painel. Atualizados em ${LEGAL_DATA}.`} /><div className="caixa grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">{LEGAL.map((d) => <Link key={d.slug} href={`/legal/${d.slug}`} className="cartao min-h-[126px]"><b>{d.titulo}</b><p>{d.resumo}</p></Link>)}</div></>; }
