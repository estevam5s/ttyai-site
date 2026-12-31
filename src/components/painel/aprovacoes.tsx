"use client";
import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Pane, Vazio } from "./ui";
import { Permissao, type Pedido } from "./conversa";
import { em, pasta, pede, useMotor, type Projeto } from "./motor";
type S = { id: string; projectID: string; action: string; resource: string };
export function Aprovacoes({ raiz, projetos }: { raiz: string; projetos: Projeto[] }) {
  const dirs = [raiz, ...projetos.map((p) => p.canonical).filter((d) => d.startsWith(`${raiz}/`))], sv = useMotor<{ data: S[] }>("permission/saved", 15000), [erro, setErro] = useState(""), nomes = new Map(projetos.map((p) => [p.id, pasta(p.canonical)]));
  return <div className="grid gap-4"><Pane title="Esperando você"><ul className="grid gap-3">{dirs.map((d) => <Da key={d} d={d} />)}</ul><p className="mt-3 text-[13px] text-muted-foreground">A lista se atualiza sozinha. Sem nada acima, ninguém está esperando.</p></Pane>
    <Pane title="O que você liberou para sempre">{sv.v?.data.length ? <ul>{sv.v.data.map((x) => <li key={x.id} className="flex items-center gap-3 border-t border-border py-2.5 text-[13.5px] first:border-0"><span className="w-[110px] shrink-0 font-medium">{x.action}</span><code className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">{x.resource}</code><span className="cb-faint text-[12.5px] max-sm:hidden">{nomes.get(x.projectID)}</span><button type="button" aria-label={`Tirar a permissão ${x.resource}`} className="cb-btn cb-btn-sm !px-2.5" onClick={() => void pede(`permission/saved/${x.id}`, { m: "DELETE" }).then(sv.ler).catch((e) => setErro((e as Error).message))}><Trash2 size={14} /></button></li>)}</ul> : <Vazio>Nada liberado para sempre.</Vazio>}{(erro || sv.erro) && <p role="alert" className="mt-3 text-[13px] text-[var(--cb-down)]">{erro || sv.erro}</p>}</Pane></div>;
}
function Da({ d }: { d: string }) { const { v, ler } = useMotor<{ data: Pedido[] }>(`permission/request?${em(d)}`, 4000); return <>{v?.data.map((p) => <li key={p.id}><p className="mb-1.5 text-[13px] text-muted-foreground">{pasta(d)}, <Link href={`/painel/conversas/${p.sessionID}`} className="underline">ver a conversa</Link></p><Permissao p={p} feito={() => void ler()} /></li>)}</>; }
