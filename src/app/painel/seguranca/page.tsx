import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { dateTime, ago } from "@/lib/format";
import { chaves, estado } from "@/lib/seguranca";
import { Camadas } from "@/components/seguranca/camadas";
import { PageTitle, Pane, Badge } from "@/components/painel/ui";
import { encerrarSessao } from "../acoes";

export const metadata = { title: "Segurança" };

export default async function Seguranca() {
  const a = await requireAdmin();
  const [camadas, minhas] = await Promise.all([estado(a.id), chaves(a.id)]);
  const [sessions, attempts, log] = await Promise.all([
    q<{ id: number; ip: string | null; user_agent: string | null; created_at: string; last_seen_at: string; expires_at: string }>(
      "select id, ip, user_agent, created_at, last_seen_at, expires_at from sessions where admin_id=$1 and revoked_at is null and expires_at > now() order by last_seen_at desc", [a.id]),
    q<{ email: string; ip: string; ok: boolean; at: string }>("select email, ip, ok, at from login_attempts where $1 or email=$2 order by id desc limit 15", [a.role === "admin", a.email]),
    q<{ action: string; target: string | null; ip: string | null; at: string; who: string | null; detail: Record<string, unknown> }>(
      "select l.action, l.target, l.ip, l.at, a.name who, l.detail from audit_log l left join admins a on a.id=l.admin_id where $1 or l.admin_id=$2 order by l.id desc limit 60", [a.role === "admin", a.id]),
  ]);
  return (
    <>
      <PageTitle title="Segurança" sub="Quem entrou, quem tentou e tudo o que foi feito no painel." />
      <Camadas e={camadas} chaves={minhas} comSenha />
      <div className="grid grid-cols-12 gap-4">
        <Pane i={1} className="col-span-12 xl:col-span-7" title="Sessões abertas" action={sessions.length > 1 ? <form action={encerrarSessao}><button className="cb-btn cb-btn-sm">Encerrar as outras</button></form> : undefined}>
          <ul className="grid gap-1">
            {sessions.map((s) => (
              <li key={s.id} className="cb-row flex items-center justify-between gap-3 rounded-[12px] px-2 py-2 text-[13px]">
                <span className="min-w-0"><b className="font-medium">{s.ip}</b>{s.id === a.session_id && <> <Badge k="ok">esta aqui</Badge></>} <span className="cb-faint">{s.user_agent?.slice(0, 70)}</span><span className="cb-muted block text-[12px]">aberta {dateTime(s.created_at)}, vista {ago(s.last_seen_at)}</span></span>
                <form action={encerrarSessao}><input type="hidden" name="id" value={s.id} /><button className="cb-btn cb-btn-sm">Encerrar</button></form>
              </li>
            ))}
          </ul>
        </Pane>
        <Pane i={2} className="col-span-12 xl:col-span-5" title="Proteções ligadas">
          <ul className="grid gap-2 text-[13px] leading-relaxed">
            <li>YubiKey original com PIN, biometria, autenticador e códigos de recuperação de uso único.</li>
            <li>Senha com scrypt. 5 erros por e-mail ou 20 por IP em 15 minutos travam o login.</li>
            <li>Sessão de 12 horas em cookie que o JavaScript não lê, encerrada aqui a qualquer momento.</li>
            <li>CSP, HSTS e limite de pedidos na entrada do servidor.</li>
          </ul>
        </Pane>
        <Pane i={3} className="col-span-12 xl:col-span-5" title="Tentativas de login">
          <ul className="grid gap-1 text-[12.5px]">
            {attempts.map((t, i) => <li key={i} className="flex items-center justify-between gap-2"><span className="truncate">{t.email} <span className="cb-faint">{t.ip}</span></span><span className="flex items-center gap-2"><span className="cb-faint">{ago(t.at)}</span><Badge k={t.ok ? "ok" : "erro"}>{t.ok ? "entrou" : "errou"}</Badge></span></li>)}
          </ul>
        </Pane>
        <Pane i={4} className="col-span-12 xl:col-span-7" title="Auditoria">
          <div className="cb-scroll max-h-[520px] overflow-auto">
            <table className="w-full text-left text-[12.5px]">
              <tbody>
                {log.map((l, i) => (
                  <tr key={i} className="border-b border-[var(--cb-line)] last:border-0">
                    <td className="cb-faint whitespace-nowrap py-1.5 pr-3">{dateTime(l.at)}</td>
                    <td className="pr-3 font-semibold">{l.action.replaceAll("_", " ")}</td>
                    <td className="max-w-[260px] truncate pr-3">{l.target}</td>
                    <td className="cb-faint whitespace-nowrap">{l.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Pane>
      </div>
    </>
  );
}
