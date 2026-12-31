import Link from "next/link";
import { ShieldQuestion, SquareTerminal } from "lucide-react";
import { q } from "@/lib/db";
import { local, motor, RAIZ } from "@/lib/motor";
import { curtoS, REST, type Stats } from "@/lib/uso";
import { hojeSP, porDia, quebrar, type Dias } from "@/components/vitrine/contas";
import { VisaoVt } from "@/components/vitrine/vitrine";
import type { Sessao } from "@/components/painel/motor";
export const metadata = { title: "Visão geral" };
type Lista = { data: Sessao[]; cursor?: { next?: string; previous?: string } };
/** As conversas dos últimos 13 meses, em páginas de 200. */
async function conversas() {
  const l: Sessao[] = []; let c = "", limite = Date.now() - 400 * 864e5;
  for (let i = 0; i < 10; i++) { const r = await motor<Lista>(`/api/session?limit=200&order=desc${c ? `&cursor=${encodeURIComponent(c)}` : ""}`); if (!r?.data.length) break; l.push(...r.data); c = r.cursor?.next ?? ""; if (!c || r.data.length < 200 || r.data[r.data.length - 1].time.created < limite) break; }
  return l.filter((x) => !x.parentID);
}
const nomePasta = (d: string) => (d === RAIZ ? "Pasta geral" : d.replace(/\/+$/, "").split("/").pop() || d);
const tokens = (x: Sessao) => x.tokens.input + x.tokens.output + x.tokens.reasoning + x.tokens.cache.read;
const SISTEMA = (a: string) => (a.startsWith("darwin") ? "macOS" : a.startsWith("windows") ? "Windows" : a.startsWith("linux") ? "Linux" : a);
export default async function Visao() {
  const [inf, l, st, au, pe, bx, me] = await Promise.all([
    motor<{ version: string }>("/api/info"), conversas(), motor<{ data: Stats }>(`/api/experimental/session/stats?tools=detail&from=${Date.now() - 400 * 864e5}&timezone=America/Sao_Paulo`),
    motor<{ data: { id: string; name: string; status: string; nextDueAt?: number }[] }>("/api/experimental/automation"), motor<{ data: unknown[] }>(`/api/permission/request?${local(RAIZ)}`),
    q<{ d: string; alvo: string; n: number }>("select to_char(dia,'YYYY-MM-DD') d, alvo, sum(n)::int n from baixadas where dia > current_date - 400 group by 1,2"), q<{ n: number }>("select count(*)::int n from mensagens where not lida")]);
  if (!inf) return <div className="vt-cartao" style={{ padding: 28 }}><h1 className="text-[20px] font-semibold tracking-[-0.02em]">A ttyai não respondeu</h1><p className="mt-2 max-w-[60ch] text-[14px] text-muted-foreground">O site está no ar, mas o serviço que roda os comandos está parado ou reiniciando. Espere um minuto e atualize. Mensagens, downloads e segurança continuam funcionando.</p></div>;
  const u = st?.data ?? REST, etapas: Dias = Object.fromEntries(u.activity.map((a) => [a.date, a.steps])), quando = (x: Sessao) => x.time.created;
  const baixados = porDia(bx, (x) => x.d, (x) => x.n), uso = u.tools.usage ?? [], esperando = pe?.data.length ?? 0, ativas = au?.data.filter((a) => a.status === "active") ?? [], prox = ativas.filter((a) => a.nextDueAt).sort((a, b) => a.nextDueAt! - b.nextDueAt!)[0];
  const horas = Array.from({ length: 24 }, () => 0); l.forEach((x) => { horas[Number(new Date(x.time.created).toLocaleString("en-US", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }))]++; }); const mh = Math.max(1, ...horas);
  return <VisaoVt id="ttyai" titulo="Visão geral" sub={`ttyai ${inf.version} no servidor, ${l.length} conversas guardadas`} hoje={hojeSP()}
    acoes={<>{esperando > 0 && <Link href="/painel/aprovacoes" className="vt-bt"><ShieldQuestion />{esperando} esperando</Link>}<Link href="/painel/terminal" className="vt-bt preto"><SquareTerminal />Abrir o terminal</Link></>}
    medidas={[{ id: "conversas", nome: "Conversas", dias: porDia(l, quando) }, { id: "etapas", nome: "Etapas da ttyai", dias: etapas }, { id: "tokens", nome: "Tokens", dias: porDia(l, quando, tokens) }, { id: "baixadas", nome: "Downloads do programa", dias: baixados }]}
    detalhe={{ titulo: "Conversas por projeto", linhas: quebrar(l, (x) => nomePasta(x.location.directory), quando).map((x) => ({ ...x, href: "/painel/conversas" })), vazio: "Nenhuma conversa nesta data" }}
    quebras={[{ titulo: "Tokens por modelo", linhas: quebrar(l, (x) => x.model?.id.split("/").pop() ?? "Sem modelo", quando, tokens), vazio: "Nenhum modelo usado nesta data" }, { titulo: "Downloads por sistema", linhas: quebrar(bx, (x) => SISTEMA(x.alvo), (x) => x.d, (x) => x.n).map((x) => ({ ...x, href: "/painel/downloads" })), vazio: "Ninguém baixou nesta data" }]}
    cartoes={[
      { titulo: "Precisa de você", conteudo: <ul className="vt-lista">{([["Pedidos de permissão", esperando, "/painel/aprovacoes"], ["Mensagens novas do site", me[0].n, "/painel/mensagens"], ["Conversas que falharam", l.filter((x) => x.outcome === "failed").length, "/painel/conversas"], ["Automações ligadas", ativas.length, "/painel/automacoes"]] as const).map(([n, v, h]) => <li key={n}><Link className="vt-link" href={h}>{n}</Link><b>{v}</b></li>)}{prox && <li><span>Próxima: {prox.name}<small>{new Date(prox.nextDueAt!).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</small></span></li>}</ul> },
      { titulo: "Ferramentas que ela mais usa", conteudo: uso.length ? <div>{uso.slice(0, 7).map((x) => <div key={x.name} className="vt-barra"><span>{x.name}</span><b>{x.calls.toLocaleString("pt-BR")}</b><span className={`vt-var ${x.failed ? "ruim" : "bom"}`}>{x.failed ? `${x.failed} com erro` : "sem erro"}</span><i style={{ "--w": `${(x.calls / uso[0].calls) * 100}%` } as React.CSSProperties} /></div>)}</div> : <p className="vt-vazio">Nenhuma ferramenta usada ainda</p> },
      { titulo: "Hora em que você usa", conteudo: <div className="vt-colunas" style={{ gap: 2, marginTop: 8 }} role="img" aria-label={horas.map((n, i) => `${i}h ${n}`).join(", ")}>{horas.map((n, i) => <div key={i} title={`${i}h: ${n} conversas`}><i data-maior={n === mh} style={{ height: `${Math.max(1.5, (n / mh) * 100)}%` }} />{i % 6 ? "\u00a0" : `${i}h`}</div>)}</div> },
      { titulo: "Últimas conversas", largo: true, conteudo: l.length ? <ul className="vt-lista">{l.slice(0, 7).map((x) => <li key={x.id}><span><Link className="vt-link" href={`/painel/conversas/${x.id}`}>{x.title || "Sem título"}</Link><small>{nomePasta(x.location.directory)}, {new Date(x.time.created).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</small></span><span className={`vt-selo ${x.outcome === "failed" ? "ruim" : x.outcome === "interrupted" ? "alerta" : ""}`}>{x.outcome === "failed" ? "falhou" : x.outcome === "interrupted" ? "parada" : `${curtoS(tokens(x))} tokens`}</span></li>)}</ul> : <p className="vt-vazio">A primeira conversa aparece aqui</p> },
    ]} />;
}
