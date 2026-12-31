import type { Metadata } from "next";
import { cookies } from "next/headers";
import { requireDono } from "@/lib/auth";
import { one } from "@/lib/db";
import { local, motor, RAIZ } from "@/lib/motor";
import { Shell } from "@/components/painel/shell";
import { JanelaConfirmar } from "@/components/seguranca/confirmar";
export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel ttyai" }, robots: { index: false } };
export const dynamic = "force-dynamic";
type S = { data: { id: string; title?: string; location: { directory: string } }[] };
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const a = await requireDono(), [n, s, p] = await Promise.all([one<{ m: number }>("select count(*)::int m from mensagens where not lida"), motor<S>("/api/session?limit=30&order=desc"), motor<{ data: unknown[] }>(`/api/permission/request?${local(RAIZ)}`)]);
  const fixa = (await cookies()).get("ttyai-lateral")?.value === "fixa";
  return <Shell fixa={fixa} admin={{ name: a.name, email: a.email }} avisos={{ "/painel/mensagens": n?.m ?? 0, "/painel/aprovacoes": p?.data.length ?? 0 }} itens={(s?.data ?? []).map((x) => ({ nome: x.title || "Sem título", sub: x.location.directory.split("/").pop() ?? "", href: `/painel/conversas/${x.id}` }))}>{children}<JanelaConfirmar /></Shell>;
}
