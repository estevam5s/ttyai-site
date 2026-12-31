#!/usr/bin/env bash
# Instalador da ttyai para macOS, Linux e Windows (Git Bash).
# Uso: curl -fsSL @SITE@/instalar | bash
#      curl -fsSL @SITE@/instalar | bash -s -- --version 1.0.0
# Opções: --version X.Y.Z   --no-modify-path (não mexe no arquivo do shell)   --help
set -euo pipefail

principal() {
  local site="${TTYAI_SITE:-@SITE@}" versao="" mexe=1 destino="${TTYAI_PASTA:-$HOME/.ttyai/bin}"
  while [ $# -gt 0 ]; do
    case "$1" in
      --version|-v) versao="${2:-}"; [ -n "$versao" ] || falha "Diga a versão depois de --version."; shift 2 ;;
      --no-modify-path) mexe=0; shift ;;
      --help|-h) printf 'Instala a ttyai em %s\n\n  --version X.Y.Z    versão desejada\n  --no-modify-path   não altera o arquivo do shell\n' "$destino"; exit 0 ;;
      *) shift ;;
    esac
  done
  versao="${versao#v}"
  for c in curl tar uname; do command -v "$c" >/dev/null 2>&1 || falha "Falta o programa '$c'. Instale e tente de novo."; done

  local so arq exe=""
  case "$(uname -s)" in
    Darwin) so=darwin ;;
    Linux) so=linux ;;
    MINGW*|MSYS*|CYGWIN*) so=windows; exe=.exe ;;
    *) falha "Sistema não atendido: $(uname -s). Veja os pacotes em $site/instalar" ;;
  esac
  case "$(uname -m)" in
    arm64|aarch64) arq=arm64 ;;
    x86_64|amd64) arq=x64 ;;
    *) falha "Processador não atendido: $(uname -m)." ;;
  esac
  # terminal em modo Intel num Mac com Apple Silicon
  if [ "$so" = darwin ] && [ "$arq" = x64 ] && [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || echo 0)" = 1 ]; then arq=arm64; fi

  local alvo="$so-$arq"
  if [ "$arq" = x64 ]; then
    if [ "$so" = linux ] && ! grep -qwi avx2 /proc/cpuinfo 2>/dev/null; then alvo="$alvo-baseline"; fi
    if [ "$so" = darwin ] && [ "$(sysctl -n hw.optional.avx2_0 2>/dev/null || echo 0)" != 1 ]; then alvo="$alvo-baseline"; fi
  fi
  if [ "$so" = linux ] && { [ -f /etc/alpine-release ] || ldd --version 2>&1 | grep -qi musl; }; then alvo="$alvo-musl"; fi

  if [ -z "$versao" ]; then
    versao="$(curl -fsSL "$site/api/versao/latest/cli/npm" | sed -n 's/.*"version":"\([0-9][0-9.]*\)".*/\1/p')" || true
    [ -n "$versao" ] || falha "Não consegui saber a versão mais nova. Confira a internet e tente de novo."
  fi

  local arquivo="ttyai-$alvo.tar.gz" base="$site/baixar/$versao"
  # sem "local": a limpeza roda depois que a função termina
  tmp="$(mktemp -d "${TMPDIR:-/tmp}/ttyai.XXXXXX")"; trap 'rm -rf "$tmp"' EXIT
  diz "ttyai $versao para $alvo"
  # o pacote tem uns 110 MB e o programa aberto, uns 300 MB: conferir antes evita parar no meio
  local pasta livre
  for pasta in "$tmp" "$HOME"; do
    livre="$(df -Pk "$pasta" 2>/dev/null | awk 'NR==2 { print int($4 / 1024) }')"
    if [ -n "$livre" ] && [ "$livre" -lt 600 ]; then falha "Há só $livre MB livres em $pasta. A instalação pede uns 600 MB. Esvazie a lixeira ou apague arquivos grandes e rode de novo."; fi
  done
  curl -fL --retry 3 --progress-bar -o "$tmp/$arquivo" "$base/$arquivo" || falha "O download falhou: $base/$arquivo. Confira a internet e o espaço no disco."
  curl -fsSL --retry 3 -o "$tmp/SOMAS.txt" "$base/SOMAS.txt" || falha "Não consegui baixar os códigos de conferência."

  local espera tem
  espera="$(awk -v f="$arquivo" '$2 == f { print $1 }' "$tmp/SOMAS.txt")"
  if command -v sha256sum >/dev/null 2>&1; then tem="$(sha256sum "$tmp/$arquivo" | cut -d' ' -f1)"
  elif command -v shasum >/dev/null 2>&1; then tem="$(shasum -a 256 "$tmp/$arquivo" | cut -d' ' -f1)"
  else falha "Falta sha256sum ou shasum para conferir o pacote."; fi
  { [ -n "$espera" ] && [ "$espera" = "$tem" ]; } || falha "O código SHA-256 não bate. Nada foi instalado."
  diz "Pacote conferido"

  tar -xzf "$tmp/$arquivo" -C "$tmp" || falha "Não consegui abrir o pacote. Confira se há 400 MB livres no disco."
  [ -f "$tmp/ttyai$exe" ] || falha "O pacote veio incompleto."
  mkdir -p "$destino"
  chmod 755 "$tmp/ttyai$exe"
  # troca pelo nome: funciona mesmo com uma ttyai aberta
  mv -f "$tmp/ttyai$exe" "$destino/.ttyai-nova$exe"
  if [ "$so" = windows ] && [ -f "$destino/ttyai$exe" ]; then mv -f "$destino/ttyai$exe" "$destino/ttyai-anterior$exe" 2>/dev/null || true; fi
  mv -f "$destino/.ttyai-nova$exe" "$destino/ttyai$exe"
  "$destino/ttyai$exe" --version >/dev/null 2>&1 || falha "Instalei em $destino, mas o programa não abriu. Tente outro pacote em $site/instalar"
  diz "Instalada em $destino/ttyai$exe"

  case ":$PATH:" in *":$destino:"*) mexe=0 ;; esac
  if [ "$mexe" = 1 ]; then
    local rc linha="export PATH=\"$destino:\$PATH\""
    case "$(basename "${SHELL:-bash}")" in
      zsh) rc="${ZDOTDIR:-$HOME}/.zshrc" ;;
      fish) rc="${XDG_CONFIG_HOME:-$HOME/.config}/fish/config.fish"; linha="fish_add_path \"$destino\"" ;;
      *) rc="$HOME/.bashrc"; [ "$so" = darwin ] && rc="$HOME/.bash_profile" ;;
    esac
    mkdir -p "$(dirname "$rc")"
    if ! grep -qsF "$destino" "$rc"; then printf '\n# ttyai\n%s\n' "$linha" >> "$rc"; diz "Acrescentei a pasta ao PATH em $rc"; fi
    [ -z "${GITHUB_PATH:-}" ] || echo "$destino" >> "$GITHUB_PATH"
    printf '\nAbra um terminal novo, entre na pasta de um projeto e rode:\n\n  ttyai\n\n'
  else
    printf '\nEntre na pasta de um projeto e rode:\n\n  ttyai\n\n'
  fi
}
diz() { printf '\033[38;5;209m>_\033[0m %s\n' "$1"; }
falha() { printf '\033[31mNão deu:\033[0m %s\n' "$1" >&2; exit 1; }
# tudo dentro de uma função: se o download do script cair no meio, nada roda pela metade
principal "$@"
