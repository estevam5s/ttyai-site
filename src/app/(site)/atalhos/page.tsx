import type { Metadata } from "next";
import atalhos from "@/dados/atalhos.json";
import { Cruz, Titulo } from "@/components/site/casca";
import { Atalhos } from "@/components/site/atalhos";
export const metadata: Metadata = { title: "Atalhos do teclado", description: `Os ${atalhos.length} atalhos da ttyai no terminal, com busca.`, alternates: { canonical: "/atalhos" } };
export default function PaginaAtalhos() { return <><Titulo t="Atalhos do teclado" s="Combinações com “líder” começam por Ctrl+X: aperte, solte e aperte a segunda tecla. Tudo pode ser trocado na configuração." /><div className="caixa max-w-[1000px] py-12"><Atalhos l={atalhos} /></div><Cruz l={[["/docs/cli-keybinds", "Trocar um atalho"], ["/comandos", "Comandos"], ["/docs/cli-tui", "A tela por dentro"]]} /></>; }
