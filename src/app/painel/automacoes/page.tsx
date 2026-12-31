import { motor, RAIZ } from "@/lib/motor";
import type { Projeto } from "@/components/painel/motor";
import { PageTitle } from "@/components/painel/ui";
import { Automacoes } from "@/components/painel/automacoes";
export const metadata = { title: "Automações" };
export default async function P() { return <><PageTitle title="Automações" sub="Pedidos e comandos que rodam sozinhos no servidor, no horário de Brasília." /><Automacoes raiz={RAIZ} projetos={(await motor<Projeto[]>("/api/project")) ?? []} /></>; }
