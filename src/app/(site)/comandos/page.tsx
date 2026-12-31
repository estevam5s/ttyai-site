import type { Metadata } from "next";
import { BARRA, COMANDOS } from "@/lib/dados";
import { Cruz, Titulo } from "@/components/site/casca";
import { Catalogo, type Item } from "@/components/site/filtro";
export const metadata: Metadata = { title: "Comandos", description: "Todos os comandos da ttyai: pedidos prontos com barra, comandos da tela e comandos do terminal.", alternates: { canonical: "/comandos" } };
const M = (s: string) => s[0].toUpperCase() + s.slice(1);
export default function Comandos() {
  const l: Item[] = [
    ...BARRA.filter((b) => b.tipo === "pedido").map((b) => ({ t: `/${b.nome}`, d: M(b.desc), h: `/comandos/${b.nome}`, selo: "Pedido pronto", g: "Pedidos prontos" })),
    ...BARRA.filter((b) => b.tipo === "programa").map((b) => ({ t: `/${b.outros.at(-1) && /^(sessoes|retomar|nova|limpar|abrir|projetos|modelos|agentes|uso|variantes|esforco|conectar|entrar|novidades|ajustes|configuracoes|situacao|atualizar|parear|reiniciar|recarregar|diagnostico|temas|ajuda|sair|diferencas|aparte|estatisticas|pasta|renomear|linha|buscar|bifurcar|desfazer|refazer)$/.test(b.outros.at(-1)!) ? b.outros.at(-1) : b.nome}`, d: `${M(b.desc)}. Também atende por ${[b.nome, ...b.outros].map((x) => `/${x}`).join(", ")}.`, h: "/docs/cli-tui", selo: "Na tela", g: "Na tela" })),
    ...COMANDOS.map((c) => ({ t: `ttyai ${c.nome}`, d: M(c.desc), h: `/comandos/cli/${c.slug}`, selo: "No terminal", g: "No terminal" })),
  ];
  return <><Titulo t="Comandos" s="Dentro da ttyai, digite uma barra. Fora dela, chame pelo terminal. Os comandos da tela atendem em português e em inglês." /><div className="caixa py-12"><Catalogo itens={l} grupos={["Pedidos prontos", "Na tela", "No terminal"]} dica="Procurar um comando" limite={120} /></div><Cruz l={[["/docs/commands", "Criar o seu comando"], ["/atalhos", "Atalhos do teclado"], ["/skills", "Skills"]]} /></>;
}
