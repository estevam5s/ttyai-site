import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_ETAPA, currentAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { MARCA, URL_SITE } from "@/lib/marca";
import { estado, lerEtapa, metodosAceitos, type Tipo } from "@/lib/seguranca";
import { EntrarSemSenha, SegundaEtapa } from "@/components/seguranca/entrar";
import { Marca } from "@/components/marca";
import "./login.css";
import { LoginForm } from "./form";
import { Lado } from "./lado";
import { Folha, Troca } from "./tema";
export const metadata: Metadata = { title: "Entrar", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentAdmin()) redirect("/painel");
  const { next } = await searchParams, destino = /^\/(painel)(\/[\w.\/-]*)?$/.test(next ?? "") ? next! : "/painel";
  const etapa = await lerEtapa((await cookies()).get(COOKIE_ETAPA)?.value), formas = etapa ? metodosAceitos(await estado(etapa.admin_id)) : [];
  const tipos = etapa ? [] : (await q<{ kind: Tipo }>("select distinct k.kind from webauthn_keys k left join admin_security s on s.admin_id=k.admin_id where k.kind='yubikey' or not coalesce(s.require_key,false) order by k.kind desc")).map((x) => x.kind);
  const destinoDito = next && next !== "/painel" && destino === next ? "Depois de entrar, você volta para onde estava." : "O painel, o terminal do servidor e as suas conversas.";
  return <Folha><div className="lg-g">
    <section className="lg-f"><div className="lg-t"><Link href="/" aria-label="Voltar ao site"><Marca className="size-9" />{MARCA.nome}</Link><Troca /></div>
      <main id="conteudo" tabIndex={-1} className="lg-c outline-none"><h1>{etapa ? "Falta uma etapa" : "Entrar na ttyai"}</h1><p className="lg-s">{etapa ? "A senha está certa. Agora prove que é você." : destinoDito}</p>
        <div className="mt-9">{etapa ? <SegundaEtapa formas={formas} destino={destino} /> : <><EntrarSemSenha tipos={tipos} destino={destino} />{tipos.length > 0 && <p className="lg-ou">ou</p>}<LoginForm next={next} /></>}</div>
        <p className="lg-suave mt-8 text-[14.5px]">Não há cadastro aberto: daqui se roda comando num servidor de verdade. <Link className="lg-u" href="/suporte?assunto=acesso">Pedir acesso</Link></p></main>
      <nav className="lg-r" aria-label="Documentos"><Link href="/legal/privacidade">Privacidade</Link><Link href="/legal/termos">Termos</Link><Link href="/legal/seguranca-informacao">Segurança</Link><Link href="/docs">Documentação</Link></nav></section>
    <Lado site={URL_SITE} /></div></Folha>;
}
