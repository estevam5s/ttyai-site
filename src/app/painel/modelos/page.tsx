import { RAIZ } from "@/lib/motor";
import { PageTitle } from "@/components/painel/ui";
import { Modelos } from "@/components/painel/modelos";
export const metadata = { title: "Modelos" };
export default function P() { return <><PageTitle title="Modelos" sub="De onde vêm as respostas. O modelo padrão se troca em Ajustes; o de cada conversa, na própria conversa." /><Modelos raiz={RAIZ} /></>; }
