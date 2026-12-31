import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_ETAPA, currentAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { MARCA } from "@/lib/marca";
import { estado, lerEtapa, metodosAceitos, type Tipo } from "@/lib/seguranca";
import { EntrarSemSenha, SegundaEtapa } from "@/components/seguranca/entrar";
import { Marca, Simbolo } from "@/components/marca";
import { LoginForm } from "./form";
export const metadata: Metadata = { title: "Entrar", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentAdmin()) redirect("/painel");
  const { next } = await searchParams, destino = /^\/(painel)(\/[\w.\/-]*)?$/.test(next ?? "") ? next! : "/painel";
  const etapa = await lerEtapa((await cookies()).get(COOKIE_ETAPA)?.value), formas = etapa ? metodosAceitos(await estado(etapa.admin_id)) : [];
  const tipos = etapa ? [] : (await q<{ kind: Tipo }>("select distinct k.kind from webauthn_keys k left join admin_security s on s.admin_id=k.admin_id where k.kind='yubikey' or not coalesce(s.require_key,false) order by k.kind desc")).map((x) => x.kind);
  return <div className="cb dark min-h-dvh"><div className="mx-auto flex min-h-dvh max-w-[1160px] flex-col px-5 py-8">
    <Link href="/" className="flex w-fit items-center gap-3" aria-label="Voltar ao site"><Marca className="size-10" /><b className="text-[17px] font-semibold tracking-[-0.03em]">{MARCA.nome}</b></Link>
    <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[430px_1fr]"><main id="conteudo" tabIndex={-1} className="cb-pane w-full p-7 outline-none sm:p-9"><h1 className="text-[26px] font-semibold tracking-[-0.035em]">{etapa ? "Falta uma etapa" : "Entrar"}</h1><p className="mt-1.5 text-[14px] text-muted-foreground">{etapa ? "A senha está certa. Agora prove que é você." : "O painel é particular: daqui se roda comando num servidor de verdade."}</p><div className="mt-7">{etapa ? <SegundaEtapa formas={formas} destino={destino} /> : <><LoginForm next={next} /><EntrarSemSenha tipos={tipos} destino={destino} /></>}</div></main>
      <div className="hidden justify-items-center lg:grid" aria-hidden="true"><Simbolo className="size-[340px]" /></div></div>
    <p className="text-[13px] text-muted-foreground">Não há cadastro aberto. Perdeu a senha? <Link href="/suporte?assunto=acesso" className="text-foreground underline">Escreva para o suporte</Link>.</p></div></div>;
}
