import type { Metadata } from "next";
import { INDICE, PROCURADOS } from "@/lib/dados";
import { NUM } from "@/lib/menu-site";
import { Cruz, Secao, Titulo } from "@/components/site/casca";
import { Catalogo, type Item } from "@/components/site/filtro";
import { Comando } from "@/components/site/comando";
export const metadata: Metadata = { title: "Modelos e provedores", description: `Os ${NUM.provedores} provedores de modelos que a ttyai conhece, com preço, contexto e variável de ambiente.`, alternates: { canonical: "/modelos" } };
export default function Modelos() {
  const o = (id: string) => { const i = PROCURADOS.indexOf(id); return i < 0 ? 999 : i; };
  const l: Item[] = [...INDICE].sort((a, b) => o(a.id) - o(b.id) || a.nome.localeCompare(b.nome)).map((p) => ({ t: p.nome, d: `${p.n} ${p.n === 1 ? "modelo" : "modelos"}${p.novo ? `. Mais novo no catálogo: ${p.novo}.` : "."}`, h: `/modelos/${p.id}`, selo: p.env[0] ?? "Login ou local" }));
  return <><Titulo t="Escolha quem responde" s={`O catálogo que vem com a ttyai tem ${NUM.provedores} provedores e ${NUM.modelos.toLocaleString("pt-BR")} opções de modelo. O mesmo modelo aparece em mais de um provedor, com preço e limite próprios.`}><div className="max-w-[520px]"><Comando c="ttyai auth login" /></div></Titulo>
    <div className="caixa py-12"><Catalogo itens={l} dica="Procurar um provedor" /></div>
    <Secao faixa t="Antes de escolher"><div className="grid gap-x-10 gap-y-7 md:grid-cols-3">{[["A chave é sua", "Ela fica no seu computador e vai direto para o provedor. A ttyai não passa pedido por servidor nosso."], ["O preço é do provedor", "Os valores são por milhão de tokens, em dólar, do catálogo público models.dev na data da versão. Confira no site do provedor antes de decidir."], ["Ferramentas importam", "Para editar e rodar comandos o modelo precisa saber usar ferramentas. Cada página mostra quais sabem."]].map(([t, d]) => <div key={t}><h3>{t}</h3><p className="mt-2 text-[15.5px] text-[var(--t2)]">{d}</p></div>)}</div></Secao><Cruz l={[["/docs/providers", "Configurar provedor"], ["/docs/models", "Escolher o modelo"], ["/blog/modelo-de-graca", "Usar sem pagar"]]} /></>;
}
