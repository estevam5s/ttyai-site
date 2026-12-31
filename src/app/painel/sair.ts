"use server";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth";
export async function sairAction() { await logout(); redirect("/login"); }
