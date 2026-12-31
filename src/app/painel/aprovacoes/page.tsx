import { motor, RAIZ } from "@/lib/motor";
import type { Projeto } from "@/components/painel/motor";
import { PageTitle } from "@/components/painel/ui";
import { Aprovacoes } from "@/components/painel/aprovacoes";
export const metadata = { title: "Aprovações" };
export default async function P() { return <><PageTitle title="Aprovações" sub="Pedidos parados à espera do seu sim. O que pergunta e o que passa direto você define em Ajustes." /><Aprovacoes raiz={RAIZ} projetos={(await motor<Projeto[]>("/api/project")) ?? []} /></>; }
