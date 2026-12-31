import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual, X509Certificate } from "node:crypto";
import {
  generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { decodeAttestationObject } from "@simplewebauthn/server/helpers";
import { q, one } from "../db";
import { decrypt, encrypt, sha256, token } from "../crypto";
import { ANCORAS, MODELOS } from "./yubico";
import { SISTEMA } from "./config";

/** Política do yubico.json, com os dois endurecimentos do Zynio: PIN obrigatório e só YubiKey original. */
export const POLITICA = {
  tempoMs: 60_000, desafioBytes: 32, desafioSegundos: 300, algoritmos: [-8, -7, -257],
  maxChaves: 5, codigos: 8, confirmacaoMinutos: 10,
} as const;

export type Tipo = "yubikey" | "biometria";
export type Metodo = "senha" | "autenticador" | "yubikey" | "biometria" | "recuperacao";
export class Recusa extends Error {}

const ORIGEM = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
const RP = new URL(ORIGEM).hostname;
const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64url");
const chave = (uso: string) => {
  const mestra = process.env.CRED_KEY || "";
  if (Buffer.from(mestra, "base64").length !== 32) throw new Error("CRED_KEY ausente ou inválida");
  return createHmac("sha256", mestra).update(uso).digest();
};

// ---------------- estado ----------------
export type Estado = {
  yubikeys: number; biometrias: number; totp: boolean; totpDesde: string | null; codigos: number;
  exigeChave: boolean; inatividade: number;
};
export async function estado(adminId: number): Promise<Estado> {
  const r = await one<any>(
    `select (select count(*)::int from webauthn_keys where admin_id=$1 and kind='yubikey') yubikeys,
            (select count(*)::int from webauthn_keys where admin_id=$1 and kind='biometria') biometrias,
            (select count(*)::int from recovery_codes where admin_id=$1 and used_at is null) codigos,
            s.totp_enc is not null totp, s.totp_since, coalesce(s.require_key,false) require_key, coalesce(s.idle_minutes,0) idle_minutes
       from (select 1) x left join admin_security s on s.admin_id=$1`, [adminId]);
  return {
    yubikeys: r.yubikeys, biometrias: r.biometrias, codigos: r.codigos, totp: !!r.totp,
    totpDesde: r.totp_since ? new Date(r.totp_since).toISOString() : null, exigeChave: r.require_key, inatividade: r.idle_minutes,
  };
}
export const temSegunda = (e: Estado) => e.yubikeys + e.biometrias > 0 || e.totp;

/** Formas aceitas na segunda etapa (e para confirmar algo sensível). */
export function metodosAceitos(e: Estado): Metodo[] {
  if (!temSegunda(e)) return ["senha"];
  const m: Metodo[] = [];
  if (e.yubikeys) m.push("yubikey");
  if (!e.exigeChave && e.biometrias) m.push("biometria");
  if (!e.exigeChave && e.totp) m.push("autenticador");
  if (e.codigos) m.push("recuperacao");
  return m;
}

export async function ajustar(adminId: number, campos: { require_key?: boolean; idle_minutes?: number }) {
  await q(
    `insert into admin_security (admin_id, require_key, idle_minutes) values ($1, coalesce($2,false), coalesce($3,0))
     on conflict (admin_id) do update set require_key=coalesce($2,admin_security.require_key), idle_minutes=coalesce($3,admin_security.idle_minutes), updated_at=now()`,
    [adminId, campos.require_key ?? null, campos.idle_minutes ?? null]);
}

// ---------------- desafios (uso único, 5 minutos) ----------------
async function guardarDesafio(purpose: string, challenge: string, adminId: number | null, ip: string) {
  const id = token(18);
  await q("delete from webauthn_challenges where expires_at < now()");
  await q(`insert into webauthn_challenges (id,purpose,challenge,admin_id,ip,expires_at) values ($1,$2,$3,$4,$5, now() + interval '${POLITICA.desafioSegundos} seconds')`,
    [id, purpose, challenge, adminId, ip]);
  return id;
}
async function usarDesafio(id: string, purpose: string, adminId: number | null) {
  const d = await one<{ challenge: string }>(
    "delete from webauthn_challenges where id=$1 and purpose=$2 and admin_id is not distinct from $3 and expires_at > now() returning challenge",
    [String(id), purpose, adminId]);
  if (!d) throw new Recusa("O pedido venceu ou já foi usado. Tente de novo.");
  return d.challenge;
}

// ---------------- chaves (YubiKey e biometria) ----------------
export type Chave = { id: number; kind: Tipo; name: string; model: string | null; genuine: boolean; created_at: string; last_used_at: string | null };
export const chaves = (adminId: number) =>
  q<Chave>("select id, kind, name, model, genuine, created_at, last_used_at from webauthn_keys where admin_id=$1 order by created_at", [adminId]);

const USB = ["usb", "nfc"];

export async function opcoesCadastro(admin: { id: number; email: string; name: string }, tipo: Tipo, ip: string) {
  const existentes = await q<{ credential_id: string; kind: Tipo }>("select credential_id, kind from webauthn_keys where admin_id=$1", [admin.id]);
  if (existentes.filter((c) => c.kind === tipo).length >= POLITICA.maxChaves) throw new Recusa(`Limite de ${POLITICA.maxChaves} por tipo. Remova uma antes.`);
  const opcoes = await generateRegistrationOptions({
    rpName: SISTEMA.nome, rpID: RP, userName: admin.email, userDisplayName: admin.name,
    userID: new Uint8Array(createHmac("sha256", chave("webauthn-usuario")).update(String(admin.id)).digest()),
    challenge: new Uint8Array(randomBytes(POLITICA.desafioBytes)), timeout: POLITICA.tempoMs,
    attestationType: tipo === "yubikey" ? "direct" : "none",
    excludeCredentials: existentes.map((c) => ({ id: c.credential_id })),
    authenticatorSelection: {
      authenticatorAttachment: tipo === "yubikey" ? "cross-platform" : "platform", residentKey: "required", userVerification: "required",
    },
    supportedAlgorithmIDs: [...POLITICA.algoritmos],
    preferredAuthenticatorType: tipo === "yubikey" ? "securityKey" : "localDevice",
  });
  return { desafio: await guardarDesafio(`cadastro:${tipo}`, opcoes.challenge, admin.id, ip), opcoes };
}

/** O certificado de fábrica precisa levar a uma raiz da Yubico, e o modelo precisa estar na lista oficial. */
export function conferirFabrica(attestationObject: Uint8Array, aaguid: string): string {
  const att = decodeAttestationObject(new Uint8Array(attestationObject));
  const x5c = (att.get("attStmt").get("x5c") as Uint8Array[] | undefined) ?? [];
  if (att.get("fmt") !== "packed" || !x5c.length)
    throw new Recusa("O navegador não mostrou o certificado de fábrica da chave. Na janela dele, permita ver a marca e o modelo da chave e tente de novo.");
  const ancoras = ANCORAS.map((p) => new X509Certificate(p));
  const fixas = new Set(ancoras.map((a) => a.fingerprint256));
  const cadeia = [...x5c.slice(1).map((c) => new X509Certificate(Buffer.from(c))), ...ancoras];
  let atual = new X509Certificate(Buffer.from(x5c[0])), original = false;
  for (let i = 0; i < 5 && !original; i++) {
    const pai = cadeia.find((c) => c.fingerprint256 !== atual.fingerprint256 && atual.checkIssued(c) && atual.verify(c.publicKey));
    if (!pai) break;
    original = fixas.has(pai.fingerprint256);
    atual = pai;
  }
  if (!original) throw new Recusa("Esta chave não é uma YubiKey original: o certificado de fábrica dela não foi emitido pela Yubico.");
  const modelo = MODELOS[aaguid];
  if (!modelo) throw new Recusa("Modelo de chave não reconhecido como YubiKey.");
  return modelo;
}

export async function cadastrarChave(adminId: number, tipo: Tipo, desafio: string, resposta: RegistrationResponseJSON, nome: string) {
  const expectedChallenge = await usarDesafio(desafio, `cadastro:${tipo}`, adminId);
  if (tipo === "yubikey" && resposta?.authenticatorAttachment === "platform") throw new Recusa("Essa é a biometria do aparelho, não uma chave física. Use o cartão Biometria.");
  if (tipo === "biometria" && resposta?.authenticatorAttachment === "cross-platform") throw new Recusa("Essa é uma chave física, não a biometria do aparelho. Use o cartão YubiKey.");
  let v;
  try {
    v = await verifyRegistrationResponse({
      response: resposta, expectedChallenge, expectedOrigin: ORIGEM, expectedRPID: RP, requireUserVerification: true,
      supportedAlgorithmIDs: [...POLITICA.algoritmos],
    });
  } catch { throw new Recusa("O aparelho respondeu, mas a conferência falhou. Tente de novo."); }
  if (!v.verified) throw new Recusa("O aparelho não foi confirmado.");
  const i = v.registrationInfo;
  const modelo = tipo === "yubikey" ? conferirFabrica(i.attestationObject, i.aaguid) : null;
  const total = await one<{ n: number }>("select count(*)::int n from webauthn_keys where admin_id=$1 and kind=$2", [adminId, tipo]);
  if ((total?.n ?? 0) >= POLITICA.maxChaves) throw new Recusa("Limite de chaves atingido.");
  const rotulo = nome.trim().slice(0, 60) || modelo || "Biometria deste aparelho";
  const r = await one<{ id: number }>(
    `insert into webauthn_keys (admin_id,kind,credential_id,public_key,counter,transports,name,model,aaguid,genuine)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) on conflict (credential_id) do nothing returning id`,
    [adminId, tipo, i.credential.id, b64(i.credential.publicKey), i.credential.counter, JSON.stringify(i.credential.transports ?? []), rotulo, modelo, i.aaguid, tipo === "yubikey"]);
  if (!r) throw new Recusa("Esta chave já está cadastrada.");
  return rotulo;
}

/** adminId nulo: entrada sem senha. Com adminId: segunda etapa ou confirmação. */
export async function opcoesUso(tipo: Tipo, adminId: number | null, purpose: string, ip: string) {
  const lista = await q<{ credential_id: string }>(
    "select credential_id from webauthn_keys where kind=$1 and ($2::int is null or admin_id=$2) order by id desc limit 50", [tipo, adminId]);
  if (!lista.length) throw new Recusa(tipo === "yubikey" ? "Nenhuma YubiKey cadastrada." : "Nenhuma biometria cadastrada.");
  const opcoes = await generateAuthenticationOptions({
    rpID: RP, timeout: POLITICA.tempoMs, userVerification: "required", challenge: new Uint8Array(randomBytes(POLITICA.desafioBytes)),
    // sem a lista com USB/NFC o navegador oferece o Touch ID antes da chave física
    allowCredentials: lista.map((c) => ({ id: c.credential_id, transports: tipo === "yubikey" ? USB : ["internal"] })),
  });
  const hints = [tipo === "yubikey" ? "security-key" : "client-device"] as ("security-key" | "client-device")[];
  return { desafio: await guardarDesafio(`${purpose}:${tipo}`, opcoes.challenge, adminId, ip), opcoes: { ...opcoes, hints } };
}

export async function usarChave(tipo: Tipo, adminId: number | null, purpose: string, desafio: string, resposta: AuthenticationResponseJSON) {
  const expectedChallenge = await usarDesafio(desafio, `${purpose}:${tipo}`, adminId);
  const k = await one<any>("select * from webauthn_keys where credential_id=$1 and kind=$2 and ($3::int is null or admin_id=$3)", [String(resposta?.id ?? ""), tipo, adminId]);
  if (!k) throw new Recusa("Essa chave não está cadastrada aqui.");
  let v;
  try {
    v = await verifyAuthenticationResponse({
      response: resposta, expectedChallenge, expectedOrigin: ORIGEM, expectedRPID: RP, requireUserVerification: true,
      credential: { id: k.credential_id, publicKey: new Uint8Array(Buffer.from(k.public_key, "base64url")), counter: Number(k.counter), transports: k.transports },
    });
  } catch (e) {
    if (/counter/i.test(String((e as Error)?.message))) throw new Recusa("A chave respondeu com um contador antigo, sinal de cópia. Ela foi recusada.");
    throw new Recusa("A chave não foi confirmada.");
  }
  if (!v.verified) throw new Recusa("A chave não foi confirmada.");
  const novo = v.authenticationInfo.newCounter;
  // grava só se o contador ainda não andou: duas respostas com o mesmo número não passam juntas
  const ok = await one("update webauthn_keys set counter=$2, last_used_at=now() where id=$1 and (counter < $2 or ($2=0 and counter=0)) returning id", [k.id, novo]);
  if (!ok) throw new Recusa("A chave respondeu com um contador antigo, sinal de cópia. Ela foi recusada.");
  return { adminId: k.admin_id as number, nome: k.name as string };
}

export const removerChave = (adminId: number, id: number) =>
  one<{ name: string; kind: Tipo }>("delete from webauthn_keys where id=$1 and admin_id=$2 returning name, kind", [id, adminId]);
export const renomearChave = (adminId: number, id: number, nome: string) =>
  one("update webauthn_keys set name=$3 where id=$1 and admin_id=$2 returning id", [id, adminId, nome.trim().slice(0, 60)]);

// ---------------- autenticador (TOTP, RFC 6238) ----------------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(b: Buffer) {
  let bits = "", s = "";
  for (const x of b) bits += x.toString(2).padStart(8, "0");
  for (let i = 0; i < bits.length; i += 5) s += B32[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  return s;
}
export function codigoTotp(segredo: Buffer, passo: number) {
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(passo));
  const h = createHmac("sha1", segredo).update(m).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
function acharPasso(segredo: Buffer, codigo: string, depoisDe: number) {
  const c = codigo.replace(/\D/g, ""), agora = Math.floor(Date.now() / 30_000);
  if (c.length !== 6) return null;
  for (const p of [agora, agora - 1, agora + 1])
    if (p > depoisDe && timingSafeEqual(Buffer.from(codigoTotp(segredo, p)), Buffer.from(c))) return p;
  return null;
}
export async function iniciarTotp(admin: { id: number; email: string }) {
  const segredo = randomBytes(20);
  await q(`insert into admin_security (admin_id, totp_new_enc, totp_new_at) values ($1,$2,now())
           on conflict (admin_id) do update set totp_new_enc=excluded.totp_new_enc, totp_new_at=now()`, [admin.id, encrypt(segredo.toString("base64"))]);
  const texto = base32(segredo);
  const uri = `otpauth://totp/${encodeURIComponent(`${SISTEMA.nome}:${admin.email}`)}?secret=${texto}&issuer=${encodeURIComponent(SISTEMA.nome)}&algorithm=SHA1&digits=6&period=30`;
  return { texto, uri };
}
export async function ativarTotp(adminId: number, codigo: string) {
  const r = await one<{ totp_new_enc: string }>("select totp_new_enc from admin_security where admin_id=$1 and totp_new_at > now() - interval '15 minutes'", [adminId]);
  if (!r?.totp_new_enc) throw new Recusa("O QR Code venceu. Comece de novo.");
  const passo = acharPasso(Buffer.from(decrypt(r.totp_new_enc), "base64"), codigo, 0);
  if (passo === null) throw new Recusa("Código errado. Confira se a hora do celular está no automático.");
  await q("update admin_security set totp_enc=totp_new_enc, totp_new_enc=null, totp_new_at=null, totp_since=now(), totp_last_step=$2, updated_at=now() where admin_id=$1", [adminId, passo]);
}
export async function conferirTotp(adminId: number, codigo: string) {
  const r = await one<{ totp_enc: string | null; totp_last_step: string }>("select totp_enc, totp_last_step from admin_security where admin_id=$1", [adminId]);
  if (!r?.totp_enc) return false;
  const passo = acharPasso(Buffer.from(decrypt(r.totp_enc), "base64"), codigo, Number(r.totp_last_step));
  if (passo === null) return false;
  // o mesmo código não vale duas vezes
  return !!(await one("update admin_security set totp_last_step=$2 where admin_id=$1 and totp_last_step < $2 returning admin_id", [adminId, passo]));
}
export const removerTotp = (adminId: number) =>
  q("update admin_security set totp_enc=null, totp_since=null, totp_last_step=0, totp_new_enc=null, updated_at=now() where admin_id=$1", [adminId]);

// ---------------- códigos de recuperação ----------------
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I
const hashCodigo = (adminId: number, c: string) =>
  createHmac("sha256", chave("codigos-recuperacao")).update(`${adminId}:${c.toUpperCase().replace(/[^A-Z0-9]/g, "")}`).digest("hex");
export async function gerarCodigos(adminId: number) {
  const novos = Array.from({ length: POLITICA.codigos }, () => {
    const s = Array.from({ length: 10 }, () => ALFABETO[randomInt(ALFABETO.length)]).join("");
    return `${s.slice(0, 5)}-${s.slice(5)}`;
  });
  await q("with fora as (delete from recovery_codes where admin_id=$1) insert into recovery_codes (admin_id, hash) select $1, unnest($2::text[])",
    [adminId, novos.map((c) => hashCodigo(adminId, c))]);
  return novos;
}
export const usarCodigo = async (adminId: number, c: string) =>
  !!(await one("update recovery_codes set used_at=now() where admin_id=$1 and hash=$2 and used_at is null returning id", [adminId, hashCodigo(adminId, c)]));

/** Sem nenhuma camada, os códigos e a exigência da chave perdem o sentido. */
export async function limparSeVazio(adminId: number) {
  if (temSegunda(await estado(adminId))) return;
  await q("delete from recovery_codes where admin_id=$1", [adminId]);
  await ajustar(adminId, { require_key: false });
}

// ---------------- passe da segunda etapa ----------------
export async function abrirEtapa(adminId: number, ip: string) {
  const raw = token();
  await q("delete from login_steps where expires_at < now()");
  await q("insert into login_steps (admin_id, token_hash, ip, expires_at) values ($1,$2,$3, now() + interval '10 minutes')", [adminId, sha256(raw), ip]);
  return raw;
}
export const lerEtapa = (raw: string | undefined) => raw
  ? one<{ id: number; admin_id: number; email: string }>(
    "select e.id, e.admin_id, a.email from login_steps e join admins a on a.id=e.admin_id where e.token_hash=$1 and e.expires_at > now() and e.fails < 5", [sha256(raw)])
  : Promise.resolve(null);
/** Conta a tentativa antes de conferir: pedidos em paralelo não ganham chances extras. */
export const gastarTentativa = (id: number) => one("update login_steps set fails=fails+1 where id=$1 and fails < 5 and expires_at > now() returning id", [id]);
export const fecharEtapa = async (id: number) => !!(await one("delete from login_steps where id=$1 returning id", [id]));
