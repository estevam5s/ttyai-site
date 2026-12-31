"use client";
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/browser";

export type Tipo = "yubikey" | "biometria";
type Opcoes = { ok?: boolean; error?: string; confirmar?: boolean; desafio?: string; opcoes?: any };
export type Falhou = { ok?: false; error: string; confirmar?: boolean };

function amigavel(e: unknown, tipo: Tipo): string {
  const n = (e as { name?: string })?.name;
  if (n === "NotAllowedError" || n === "AbortError") return tipo === "yubikey"
    ? "A chave não foi tocada a tempo ou o pedido foi cancelado. Encoste o dedo no disco dourado quando ela piscar."
    : "A biometria foi cancelada ou o tempo acabou.";
  if (n === "InvalidStateError") return "Este aparelho ou chave já está cadastrado.";
  if (n === "SecurityError") return "Isto só funciona no endereço oficial do sistema.";
  if (n === "NotSupportedError") return "Este navegador ou aparelho não aceita esta forma de entrar.";
  return "O navegador não concluiu o pedido. Tente de novo.";
}
const semSuporte = () => (browserSupportsWebAuthn() ? null : { error: "Este navegador não aceita chaves de segurança. Use Chrome, Edge, Firefox ou Safari atualizados." });

/** Pede a chave (ou a biometria) e entrega a resposta para o servidor conferir. */
export async function usar<T>(tipo: Tipo, pedir: () => Promise<Opcoes>, entregar: (desafio: string, r: AuthenticationResponseJSON) => Promise<T>): Promise<T | Falhou> {
  const s = semSuporte(); if (s) return s;
  const o = await pedir();
  if (!o.ok || !o.desafio) return { error: o.error ?? "Tente de novo.", confirmar: o.confirmar };
  let r;
  try { r = await startAuthentication({ optionsJSON: o.opcoes }); } catch (e) { return { error: amigavel(e, tipo) }; }
  return entregar(o.desafio, r);
}
export async function cadastrar<T>(tipo: Tipo, pedir: () => Promise<Opcoes>, entregar: (desafio: string, r: RegistrationResponseJSON) => Promise<T>): Promise<T | Falhou> {
  const s = semSuporte(); if (s) return s;
  const o = await pedir();
  if (!o.ok || !o.desafio) return { error: o.error ?? "Tente de novo.", confirmar: o.confirmar };
  let r;
  try { r = await startRegistration({ optionsJSON: o.opcoes }); } catch (e) { return { error: amigavel(e, tipo) }; }
  return entregar(o.desafio, r);
}
