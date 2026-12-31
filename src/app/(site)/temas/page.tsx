import type { Metadata } from "next";
import temas from "@/dados/temas.json";
import { Cruz, Titulo } from "@/components/site/casca";
import { Temas, type Tema } from "@/components/site/temas";
export const metadata: Metadata = { title: "Temas", description: `Os ${temas.length} temas de cor que vêm com a ttyai, com prévia clara e escura.`, alternates: { canonical: "/temas" } };
export default function PaginaTemas() { return <><Titulo t="Temas" s={<>São {temas.length} temas prontos, mais o da ttyai. Dentro do programa, escreva <code className="font-mono text-[16px]">/temas</code> e ande pela lista: a tela muda na hora.</>} /><div className="caixa py-12"><Temas l={temas as Tema[]} /></div><Cruz l={[["/docs/themes", "Criar um tema"], ["/docs/cli-theme", "Tema na configuração"], ["/atalhos", "Atalhos"]]} /></>; }
