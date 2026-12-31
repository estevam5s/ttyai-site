import { q } from "@/lib/db";
import { ALVOS, VERSAO } from "@/lib/marca";
import { pacotes, tamanho } from "@/lib/pacotes";
import { dias } from "@/lib/uso";
import { Grafico } from "@/components/ui/bento";
import { Badge, Barras, Numero, PageTitle, Pane } from "@/components/painel/ui";
export const metadata = { title: "Downloads" };
export default async function P() {
  const [p, l] = await Promise.all([pacotes(), q<{ d: string; versao: string; alvo: string; n: number }>("select to_char(dia,'YYYY-MM-DD') d, versao, alvo, n from baixadas where dia > current_date - 90")]), ds = dias(30), por = (k: (x: (typeof l)[0]) => string) => { const m = new Map<string, number>(); l.forEach((x) => m.set(k(x), (m.get(k(x)) ?? 0) + x.n)); return m; }, d = por((x) => x.d), a = por((x) => x.alvo), s = por((x) => (x.alvo.startsWith("darwin") ? "macOS" : x.alvo.startsWith("win") ? "Windows" : "Linux")), tot = l.reduce((t, x) => t + x.n, 0);
  return <><PageTitle title="Downloads" sub="Pacotes baixados deste site, somados por dia. Inclui atualizações e testes feitos por você." /><div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"><Numero rotulo="Em 90 dias" valor={tot} />{["macOS", "Windows", "Linux"].map((x) => <Numero key={x} rotulo={x} valor={s.get(x) ?? 0} />)}</div><div className="grid gap-4 lg:grid-cols-2"><div className="lg:col-span-2 [&>section]:min-h-[270px]"><Grafico className="!col-auto !row-auto" titulo="Downloads por dia" nomeA="Downloads" nomeB="" pontos={ds.map((x) => ({ d: x.r, a: d.get(x.d) ?? 0, b: 0 }))} /></div><Pane title="Por pacote"><Barras itens={[...a].sort((x, y) => y[1] - x[1]).map(([nome, valor]) => ({ nome, valor }))} /></Pane><Pane title={`Pacotes da versão ${VERSAO}`}><ul>{ALVOS.map((x) => <li key={x.id} className="flex items-center gap-3 border-t border-border py-2 text-[13.5px] first:border-0"><span className="min-w-0 flex-1 truncate">{x.sis}, {x.nome}</span>{p[x.id] ? <><span className="cb-num text-muted-foreground">{tamanho(p[x.id].bytes)}</span><Badge k="ok">no ar</Badge></> : <Badge k="erro">faltando</Badge>}</li>)}</ul></Pane></div></>;
}
