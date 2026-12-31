"use client";
import type { ReactNode } from "react";
import { Marca } from "@/components/marca";
import { CascaVt } from "@/components/vitrine/casca";
import { sairAction } from "@/app/painel/sair";
import { MARCA } from "@/lib/marca";
import { MENU } from "@/lib/menu";

export function Shell({ admin, avisos, itens, children }: { admin: { name: string; email: string }; avisos: Record<string, number>; itens: { nome: string; sub: string; href: string }[]; children: ReactNode }) {
  return <CascaVt id={MARCA.id} classe="cb" marca={{ nome: MARCA.nome, icone: <Marca /> }} inicio="/painel" conta={{ nome: admin.name, email: admin.email }} acaoSair={sairAction} extras={itens} grupos={MENU.map((g) => ({ nome: g.t, itens: g.itens.map((i) => ({ href: i.href, nome: i.label, icone: i.icon, aviso: avisos[i.href] })) }))}>{children}</CascaVt>;
}
