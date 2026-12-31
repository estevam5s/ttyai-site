import { notFound } from "next/navigation";
import { local, motor } from "@/lib/motor";
import type { Sessao } from "@/components/painel/motor";
import { Conversa } from "@/components/painel/conversa";
export const metadata = { title: "Conversa" };
export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!/^ses_\w+$/.test(id)) notFound();
  const s = await motor<{ data: Sessao }>(`/api/session/${id}`); if (!s) notFound();
  const c = await motor<{ data: { name: string; description?: string }[] }>(`/api/command?${local(s.data.location.directory)}`);
  return <Conversa key={id} inicial={s.data} comandos={c?.data ?? []} />;
}
