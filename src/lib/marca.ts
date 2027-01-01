export const MARCA = { id: "ttyai", nome: "ttyai", curta: "Agente de terminal", dono: "Estevam Souza", contato: "/suporte" } as const;
export const URL_SITE = process.env.APP_URL || "https://ttyai.77-216-203-35.sslip.io";
export const VERSAO = "1.4.0";
export const VERSAO_DATA = "2027-01-01";
/** Os doze pacotes que o montar.sh gera. */
export const ALVOS = [
  { id: "darwin-arm64", sis: "macOS", nome: "Apple Silicon (M1 em diante)" }, { id: "darwin-x64", sis: "macOS", nome: "Intel" }, { id: "darwin-x64-baseline", sis: "macOS", nome: "Intel sem AVX2" },
  { id: "windows-x64", sis: "Windows", nome: "64 bits" }, { id: "windows-arm64", sis: "Windows", nome: "ARM" }, { id: "windows-x64-baseline", sis: "Windows", nome: "64 bits sem AVX2" },
  { id: "linux-x64", sis: "Linux", nome: "64 bits (glibc)" }, { id: "linux-arm64", sis: "Linux", nome: "ARM (glibc)" }, { id: "linux-x64-baseline", sis: "Linux", nome: "64 bits sem AVX2" },
  { id: "linux-x64-musl", sis: "Linux", nome: "Alpine, 64 bits (musl)" }, { id: "linux-arm64-musl", sis: "Linux", nome: "Alpine, ARM (musl)" }, { id: "linux-x64-baseline-musl", sis: "Linux", nome: "Alpine sem AVX2" },
] as const;
