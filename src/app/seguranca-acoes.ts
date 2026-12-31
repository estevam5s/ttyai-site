"use server";
import QRCode from "qrcode";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { q, one } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { abrirSessao, audit, bloqueado, clientIp, COOKIE_ETAPA, confirmada, marcarConfirmada, registrarTentativa, requireAdmin } from "@/lib/auth";
import {
  ajustar, ativarTotp, cadastrarChave, conferirTotp, estado, fecharEtapa, gastarTentativa, gerarCodigos, iniciarTotp, lerEtapa,
  limparSeVazio, metodosAceitos, opcoesCadastro, opcoesUso, Recusa, removerChave, removerTotp, renomearChave, temSegunda, usarChave, usarCodigo,
  type Metodo, type Tipo,
} from "@/lib/seguranca";

type Falha = { ok?: false; error: string; confirmar?: boolean };
type Feito<T = object> = ({ ok: true; error?: undefined; confirmar?: undefined } & T) | Falha;

const TIPOS = ["yubikey", "biometria"];
const conferirTipo = (t: Tipo) => { if (!TIPOS.includes(t)) throw new Recusa("Tipo inválido."); };
const CONFIRME: Falha = { error: "Confirme que é você para continuar.", confirmar: true };

async function comRecusa<T>(fn: () => Promise<T>): Promise<T | Falha> {
  try { return await fn(); } catch (e) {
    if (e instanceof Recusa) return { error: e.message };
    throw e;
  }
}

// ---------------- entrar sem senha ----------------
export async function opcoesEntrar(tipo: Tipo) {
  return comRecusa(async () => {
    conferirTipo(tipo);
    const ip = await clientIp();
    if (await bloqueado(null, ip)) throw new Recusa("Muitas tentativas. Espere 15 minutos.");
    return { ok: true as const, ...(await opcoesUso(tipo, null, "entrar", ip)) };
  });
}
export async function entrarComChave(tipo: Tipo, desafio: string, resposta: AuthenticationResponseJSON): Promise<Feito> {
  return comRecusa(async () => {
    conferirTipo(tipo);
    const ip = await clientIp();
    if (await bloqueado(null, ip)) throw new Recusa("Muitas tentativas. Espere 15 minutos.");
    let r;
    try { r = await usarChave(tipo, null, "entrar", desafio, resposta); } catch (e) {
      await registrarTentativa(`(${tipo})`, ip, false);
      await audit(null, "chave_recusada", tipo);
      throw e;
    }
    if (tipo !== "yubikey" && (await estado(r.adminId)).exigeChave) throw new Recusa("Esta conta só entra com a YubiKey.");
    await abrirSessao(r.adminId, tipo);
    return { ok: true as const };
  });
}

// ---------------- segunda etapa ----------------
async function etapaAtual() {
  const e = await lerEtapa((await cookies()).get(COOKIE_ETAPA)?.value);
  if (!e) throw new Recusa("O tempo desta etapa acabou. Entre de novo com a senha.");
  if (await bloqueado(`etapa:${e.email}`, await clientIp())) throw new Recusa("Muitas tentativas. Espere 15 minutos.");
  return e;
}
async function concluirEtapa(e: { id: number; admin_id: number; email: string }, metodo: Metodo, confere: () => Promise<boolean>): Promise<Feito> {
  if (!metodosAceitos(await estado(e.admin_id)).includes(metodo)) throw new Recusa("Esta forma não está liberada para a conta.");
  if (!(await gastarTentativa(e.id))) throw new Recusa("Muitas tentativas. Entre de novo com a senha.");
  const ip = await clientIp();
  let certo = false, motivo = "Código errado ou já usado.";
  try { certo = await confere(); } catch (x) { if (!(x instanceof Recusa)) throw x; motivo = x.message; }
  await registrarTentativa(`etapa:${e.email}`, ip, certo);
  if (!certo) { await audit(e.admin_id, "segunda_etapa_errada", metodo); throw new Recusa(motivo); }
  if (!(await fecharEtapa(e.id))) throw new Recusa("Esta etapa já foi concluída.");
  (await cookies()).delete(COOKIE_ETAPA);
  await abrirSessao(e.admin_id, metodo);
  return { ok: true };
}
export async function etapaOpcoes(tipo: Tipo) {
  return comRecusa(async () => {
    conferirTipo(tipo);
    const e = await etapaAtual();
    return { ok: true as const, ...(await opcoesUso(tipo, e.admin_id, "etapa", await clientIp())) };
  });
}
export async function etapaChave(tipo: Tipo, desafio: string, resposta: AuthenticationResponseJSON) {
  return comRecusa(async () => {
    conferirTipo(tipo);
    const e = await etapaAtual();
    return concluirEtapa(e, tipo, async () => !!(await usarChave(tipo, e.admin_id, "etapa", desafio, resposta)));
  });
}
export async function etapaCodigo(metodo: "autenticador" | "recuperacao", codigo: string) {
  return comRecusa(async () => {
    const e = await etapaAtual(), c = String(codigo).slice(0, 30);
    return concluirEtapa(e, metodo === "recuperacao" ? "recuperacao" : "autenticador",
      () => (metodo === "recuperacao" ? usarCodigo(e.admin_id, c) : conferirTotp(e.admin_id, c)));
  });
}
export async function desistirEtapa() {
  const c = await cookies(), e = await lerEtapa(c.get(COOKIE_ETAPA)?.value);
  if (e) await fecharEtapa(e.id);
  c.delete(COOKIE_ETAPA);
}

// ---------------- confirmar que é você (antes de algo sensível) ----------------
export async function formasDeConfirmar() {
  const a = await requireAdmin();
  return metodosAceitos(await estado(a.id));
}
export async function confirmarOpcoes(tipo: Tipo) {
  const a = await requireAdmin();
  return comRecusa(async () => { conferirTipo(tipo); return { ok: true as const, ...(await opcoesUso(tipo, a.id, "confirmar", await clientIp())) }; });
}
export async function confirmar(metodo: Metodo, dado: string | { desafio: string; resposta: AuthenticationResponseJSON }): Promise<Feito> {
  const a = await requireAdmin();
  return comRecusa(async () => {
    const ip = await clientIp(), quem = `confirmar:${a.email}`;
    if (await bloqueado(quem, ip)) throw new Recusa("Muitas tentativas. Espere 15 minutos.");
    if (!metodosAceitos(await estado(a.id)).includes(metodo)) throw new Recusa("Esta forma não está liberada para a conta.");
    let certo = false, motivo = metodo === "senha" ? "A senha não confere." : "Código errado ou já usado.";
    const texto = typeof dado === "string" ? dado.slice(0, 200) : "";
    try {
      if (metodo === "senha") {
        const r = await one<{ password_hash: string }>("select password_hash from admins where id=$1", [a.id]);
        certo = !!r && (await verifyPassword(texto, r.password_hash));
      } else if (metodo === "autenticador") certo = await conferirTotp(a.id, texto);
      else if (metodo === "recuperacao") certo = await usarCodigo(a.id, texto);
      else if (typeof dado === "object" && dado) certo = !!(await usarChave(metodo, a.id, "confirmar", dado.desafio, dado.resposta));
    } catch (x) { if (!(x instanceof Recusa)) throw x; motivo = x.message; }
    await registrarTentativa(quem, ip, certo);
    if (!certo) { await audit(a.id, "confirmacao_errada", metodo); throw new Recusa(motivo); }
    await marcarConfirmada(a.session_id, metodo);
    await audit(a.id, "identidade_confirmada", metodo);
    return { ok: true as const };
  });
}

// ---------------- cadastro das camadas ----------------
/** Depois da primeira camada: códigos de recuperação e fim das sessões que entraram só com a senha. */
async function depoisDeLigar(adminId: number, sessao: number, primeira: boolean) {
  if (primeira) await q("update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [adminId, sessao]);
  const codigos = (await estado(adminId)).codigos ? null : await gerarCodigos(adminId);
  if (codigos) await audit(adminId, "codigos_gerados", String(codigos.length));
  revalidatePath("/painel/seguranca");
  return codigos;
}
export async function cadastroOpcoes(tipo: Tipo) {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  return comRecusa(async () => { conferirTipo(tipo); return { ok: true as const, ...(await opcoesCadastro(a, tipo, await clientIp())) }; });
}
export async function cadastroConcluir(tipo: Tipo, desafio: string, resposta: RegistrationResponseJSON, nome: string): Promise<Feito<{ codigos: string[] | null; nome: string }>> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  return comRecusa(async () => {
    conferirTipo(tipo);
    const primeira = !temSegunda(await estado(a.id));
    let rotulo;
    try { rotulo = await cadastrarChave(a.id, tipo, desafio, resposta, String(nome ?? "")); } catch (e) {
      if (e instanceof Recusa) await audit(a.id, "chave_recusada", `${tipo}: ${e.message}`.slice(0, 200));
      throw e;
    }
    await audit(a.id, tipo === "yubikey" ? "yubikey_cadastrada" : "biometria_cadastrada", rotulo);
    return { ok: true as const, nome: rotulo, codigos: await depoisDeLigar(a.id, a.session_id, primeira) };
  });
}
export async function removerChaveAcao(id: number): Promise<Feito> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  return comRecusa(async () => {
    const e = await estado(a.id);
    const alvo = await one<{ kind: Tipo }>("select kind from webauthn_keys where id=$1 and admin_id=$2", [Number(id), a.id]);
    if (e.exigeChave && alvo?.kind === "yubikey" && e.yubikeys <= 1) throw new Recusa("Desligue \"Só entrar com a YubiKey\" antes de remover a última.");
    const r = await removerChave(a.id, Number(id));
    if (!r) throw new Recusa("Chave não encontrada.");
    await limparSeVazio(a.id);
    await audit(a.id, r.kind === "yubikey" ? "yubikey_removida" : "biometria_removida", r.name);
    revalidatePath("/painel/seguranca");
    return { ok: true as const };
  });
}
export async function renomearChaveAcao(id: number, nome: string): Promise<Feito> {
  const a = await requireAdmin();
  if (!String(nome).trim()) return { error: "Escreva um nome." };
  await renomearChave(a.id, Number(id), String(nome));
  revalidatePath("/painel/seguranca");
  return { ok: true };
}
export async function totpIniciar(): Promise<Feito<{ qr: string; texto: string }>> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  const { texto, uri } = await iniciarTotp(a);
  return { ok: true, texto, qr: await QRCode.toDataURL(uri, { margin: 1, width: 400, errorCorrectionLevel: "M" }) };
}
export async function totpAtivar(codigo: string): Promise<Feito<{ codigos: string[] | null }>> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  return comRecusa(async () => {
    const ip = await clientIp(), quem = `ativar:${a.email}`;
    if (await bloqueado(quem, ip)) throw new Recusa("Muitas tentativas. Espere 15 minutos.");
    const primeira = !temSegunda(await estado(a.id));
    try { await ativarTotp(a.id, String(codigo).slice(0, 12)); } catch (e) { await registrarTentativa(quem, ip, false); throw e; }
    await audit(a.id, "autenticador_ligado");
    return { ok: true as const, codigos: await depoisDeLigar(a.id, a.session_id, primeira) };
  });
}
export async function totpRemover(): Promise<Feito> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  await removerTotp(a.id);
  await limparSeVazio(a.id);
  await audit(a.id, "autenticador_removido");
  revalidatePath("/painel/seguranca");
  return { ok: true };
}
export async function codigosNovos(): Promise<Feito<{ codigos: string[] }>> {
  const a = await requireAdmin();
  if (!(await confirmada(a.session_id))) return CONFIRME;
  if (!temSegunda(await estado(a.id))) return { error: "Ligue uma das camadas antes." };
  const codigos = await gerarCodigos(a.id);
  await audit(a.id, "codigos_gerados", String(codigos.length));
  revalidatePath("/painel/seguranca");
  return { ok: true, codigos };
}
export async function exigirChave(ligar: boolean): Promise<Feito> {
  const a = await requireAdmin();
  // ligar pede a própria YubiKey nesta sessão: prova que ela funciona antes de fechar as outras portas
  if (!(await confirmada(a.session_id, ligar ? "yubikey" : undefined))) return ligar ? { ...CONFIRME, error: "Confirme com a YubiKey para ligar." } : CONFIRME;
  const e = await estado(a.id);
  if (ligar && !e.yubikeys) return { error: "Cadastre uma YubiKey antes." };
  if (ligar && !e.codigos) return { error: "Gere os códigos de recuperação antes: sem eles, perder a chave tranca você fora." };
  await ajustar(a.id, { require_key: !!ligar });
  await audit(a.id, ligar ? "so_yubikey_ligado" : "so_yubikey_desligado");
  revalidatePath("/painel/seguranca");
  return { ok: true };
}
export async function definirInatividade(minutos: number): Promise<Feito> {
  const a = await requireAdmin();
  if (![0, 15, 30, 60, 120].includes(minutos)) return { error: "Valor inválido." };
  if (!(await confirmada(a.session_id))) return CONFIRME;
  await ajustar(a.id, { idle_minutes: minutos });
  await audit(a.id, "inatividade_alterada", minutos ? `${minutos} min` : "desligada");
  revalidatePath("/painel/seguranca");
  return { ok: true };
}
export async function encerrarOutras(): Promise<Feito> {
  const a = await requireAdmin();
  const r = await q("update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null and expires_at > now() returning id", [a.id, a.session_id]);
  await audit(a.id, "outras_sessoes_encerradas", String(r.length));
  revalidatePath("/painel/seguranca");
  return { ok: true };
}
export async function trocarSenha(atual: string, nova: string, repete: string): Promise<Feito> {
  const a = await requireAdmin();
  if (temSegunda(await estado(a.id)) && !(await confirmada(a.session_id))) return CONFIRME;
  const r = await one<{ password_hash: string }>("select password_hash from admins where id=$1", [a.id]);
  if (!r || !(await verifyPassword(String(atual), r.password_hash))) return { error: "A senha atual não confere." };
  if (nova !== repete) return { error: "As duas senhas novas não são iguais." };
  if (nova.length < 12 || !/[a-z]/.test(nova) || !/[A-Z]/.test(nova) || !/[0-9]/.test(nova)) return { error: "Use 12 ou mais caracteres, com maiúscula, minúscula e número." };
  await q("update admins set password_hash=$2, password_changed_at=now() where id=$1", [a.id, await hashPassword(nova)]);
  await q("update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, a.session_id]);
  await audit(a.id, "senha_trocada");
  return { ok: true };
}
