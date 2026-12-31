import type { Metadata } from "next";
import Link from "next/link";
import { Titulo } from "@/components/site/casca";
import { Comando } from "@/components/site/comando";
import { ASSUNTOS } from "./assuntos";
import { Formulario } from "./formulario";
export const metadata: Metadata = { title: "Suporte", description: "Tire dúvidas, aponte um erro ou mande uma ideia para a ttyai.", alternates: { canonical: "/suporte" } };
export default async function Suporte({ searchParams }: { searchParams: Promise<{ assunto?: string }> }) { const { assunto } = await searchParams, a = ASSUNTOS.find((x) => x.toLowerCase().includes((assunto ?? "~").toLowerCase()));
  return <><Titulo t="Suporte" s="Quem lê e responde é Estevam Souza, que faz a ttyai. Não há plantão: a resposta sai em até cinco dias úteis." /><div className="caixa grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_340px]"><Formulario assunto={a} /><aside className="grid content-start gap-9 text-[15.5px] text-[var(--t2)]"><div><h2 className="!text-[18px] text-[var(--t)]">Antes de escrever</h2><p className="mt-2">Muita coisa já está em <Link href="/perguntas" className="text-[var(--laca-t)] underline underline-offset-4">Perguntas</Link> e em <Link href="/docs/troubleshooting" className="text-[var(--laca-t)] underline underline-offset-4">Solução de problemas</Link>.</p></div><div><h2 className="!text-[18px] text-[var(--t)]">Mostrar os registros</h2><p className="mb-3 mt-2">Ajudam a achar o erro. Leia antes de mandar: podem ter trechos do seu projeto.</p><Comando c="ttyai run oi --standalone --print-logs" /></div><div><h2 className="!text-[18px] text-[var(--t)]">Falha de segurança</h2><p className="mt-2">Escreva por aqui, sem publicar antes, com o assunto “Erro no programa”.</p></div></aside></div></>; }
