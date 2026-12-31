"use server";
import { redirect } from "next/navigation";
import { login } from "@/lib/auth";

export async function loginAction(_: { error?: string } | undefined, fd: FormData) {
  const email = String(fd.get("email") || "");
  const password = String(fd.get("password") || "");
  if (!email || !password) return { error: "Preencha e-mail e senha." };
  const r = await login(email, password);
  if (!r.ok) return { error: r.error };
  const next = String(fd.get("next") || "");
  if (r.etapa) redirect(`/login?next=${encodeURIComponent(next)}`);
  redirect(/^\/(painel|apps)(\/[\w.\/-]*)?$/.test(next) ? next : "/painel");
}
