import { CONFIG_DIR, RAIZ } from "@/lib/motor";
import { PageTitle } from "@/components/painel/ui";
import { Textos } from "@/components/painel/texto";
export const metadata = { title: "Skills" };
export default function P() { return <><PageTitle title="Skills" sub="Instruções que o modelo carrega quando a tarefa combina." /><Textos tipo="skill" raiz={RAIZ} config={CONFIG_DIR} /></>; }
