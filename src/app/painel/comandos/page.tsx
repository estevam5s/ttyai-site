import { CONFIG_DIR, RAIZ } from "@/lib/motor";
import { PageTitle } from "@/components/painel/ui";
import { Textos } from "@/components/painel/texto";
export const metadata = { title: "Comandos" };
export default function P() { return <><PageTitle title="Comandos" sub="Os pedidos que a ttyai do servidor conhece. Use em qualquer conversa, começando com barra." /><Textos tipo="command" raiz={RAIZ} config={CONFIG_DIR} /></>; }
