"use server";
import { requireDono } from "@/lib/auth";
import { md } from "@/lib/md";
export async function emHtml(t: string[]) { await requireDono(); return Promise.all(t.slice(0, 80).map(async (x) => (await md(x.slice(0, 60_000), true)).html)); }
