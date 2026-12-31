import { CONFIG, RAIZ } from "@/lib/motor";
import { PageTitle } from "@/components/painel/ui";
import { Mcp } from "@/components/painel/mcp";
export const metadata = { title: "Servidores MCP" };
export default function P() { return <><PageTitle title="Servidores MCP" sub="Serviços de fora que o agente pode usar." /><Mcp raiz={RAIZ} config={CONFIG} /></>; }
