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
  abertura "$versao" "$alvo"
  # o pacote tem uns 110 MB e o programa aberto, uns 300 MB: conferir antes evita parar no meio
  local pasta livre
  for pasta in "$tmp" "$HOME"; do
    livre="$(df -Pk "$pasta" 2>/dev/null | awk 'NR==2 { print int($4 / 1024) }')"
    if [ -n "$livre" ] && [ "$livre" -lt 600 ]; then falha "Há só $livre MB livres em $pasta. A instalação pede uns 600 MB. Esvazie a lixeira ou apague arquivos grandes e rode de novo."; fi
  done
  baixa "$base/$arquivo" "$tmp/$arquivo" || falha "O download falhou: $base/$arquivo. Confira a internet e o espaço no disco."
  curl -fsSL --retry 3 -o "$tmp/SOMAS.txt" "$base/SOMAS.txt" || falha "Não consegui baixar os códigos de conferência."

  local espera tem
  espera="$(awk -v f="$arquivo" '$2 == f { print $1 }' "$tmp/SOMAS.txt")"
  if command -v sha256sum >/dev/null 2>&1; then tem="$(sha256sum "$tmp/$arquivo" | cut -d' ' -f1)"
  elif command -v shasum >/dev/null 2>&1; then tem="$(shasum -a 256 "$tmp/$arquivo" | cut -d' ' -f1)"
  else falha "Falta sha256sum ou shasum para conferir o pacote."; fi
  { [ -n "$espera" ] && [ "$espera" = "$tem" ]; } || falha "O código SHA-256 não bate. Nada foi instalado."
  diz "Pacote conferido com o código SHA-256"

  passo "Abrindo o pacote"
  tar -xzf "$tmp/$arquivo" -C "$tmp" || falha "Não consegui abrir o pacote. Confira se há 400 MB livres no disco."
  [ -f "$tmp/ttyai$exe" ] || falha "O pacote veio incompleto."
  mkdir -p "$destino"
  chmod 755 "$tmp/ttyai$exe"
  # troca pelo nome: funciona mesmo com uma ttyai aberta
  mv -f "$tmp/ttyai$exe" "$destino/.ttyai-nova$exe"
  if [ "$so" = windows ] && [ -f "$destino/ttyai$exe" ]; then mv -f "$destino/ttyai$exe" "$destino/ttyai-anterior$exe" 2>/dev/null || true; fi
  mv -f "$destino/.ttyai-nova$exe" "$destino/ttyai$exe"
  passo "Testando o programa"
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
    fim "Abra um terminal novo, entre na pasta de um projeto"
  else
    fim "Entre na pasta de um projeto"
  fi
}

# ---- desenho: só quando há uma tela de verdade e cores ligadas
bonito() { [ -t 1 ] && [ -z "${NO_COLOR:-}" ] && [ "${TERM:-dumb}" != dumb ]; }
L=$'\033[38;5;209m'; F=$'\033[2m'; N=$'\033[1m'; Z=$'\033[0m'
abertura() {
  if ! bonito; then diz "ttyai $1 para $2"; return 0; fi
  # na atualização, quem já desenhou a marca foi o programa
  if [ -n "${TTYAI_ATUALIZA:-}" ]; then printf '  %sbaixando a %s para %s%s\n\n' "$F" "$1" "$2" "$Z"; return 0; fi
  local m=('  ▄▄▄▄▄▄▄▄   ' ' ██████████▄▄' ' █ ▀▄  ▒▒ █▀▄' '  ▀██████▀   ')
  local t=('  ▄   ▄           ▄ ' ' ▀█▀▀▀█▀▀█  █ ▀▀▀█ ▄' '  █   █  █▄▄█ █▀▀█ █' '  ▀▀  ▀▀ ▀▀▀█ ▀▀▀▀ ▀')
  local i x cor1 cor2
  # a marca acende da brasa até a cor cheia, em seis quadros, e uma faísca passa por cima
  printf '\n\033[?25l'
  for x in 52 88 130 173 223 209; do
    cor1=$'\033[38;5;'"${x}m"; cor2=$'\033[38;5;'"$((x == 52 ? 236 : x == 88 ? 239 : x == 130 ? 243 : x == 173 ? 248 : 255))m"
    for i in 0 1 2 3; do printf '\033[2K%s%s%s %s%s%s%s\n' "$cor1" "${m[$i]}" "$Z" "$N" "$cor2" "${t[$i]}" "$Z"; done
    sleep 0.08; [ "$x" = 209 ] || printf '\033[4A'
  done
  printf '\033[?25h'
  printf '\n  %sversão %s para %s%s\n\n' "$F" "$1" "$2" "$Z"
}
limpa() { if bonito; then printf '\r\033[2K'; fi; }
passo() { if bonito; then printf '\r\033[2K%s◌%s %s…' "$L" "$Z" "$1"; fi; }
mb() { awk -v b="$1" 'BEGIN { s = sprintf("%.1f", b / 1048576); sub(/\./, ",", s); print s }'; }
# Baixa em segundo plano e desenha a barra com o que já chegou ao disco.
baixa() {
  if ! bonito; then curl -fsSL --retry 3 -o "$2" "$1"; return; fi
  local total pid feito=0 antes=0 vel=0 n=0 p cheio i b larg=30 falta cor
  local quadros=(⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏)
  total="$(curl -fsSLI --retry 2 "$1" 2>/dev/null | tr -d '\r' | awk 'tolower($1) == "x-tamanho:" || tolower($1) == "content-length:" { v = $2 } END { print v + 0 }')" || total=0
  : > "$2"
  curl -fsSL --retry 3 -o "$2" "$1" & pid=$!
  trap 'kill "$pid" 2>/dev/null; rm -rf "$tmp"; printf "\033[?25h\n"; exit 130' INT TERM
  printf '\033[?25l'
  while kill -0 "$pid" 2>/dev/null; do
    feito="$(wc -c < "$2" 2>/dev/null | tr -d ' ')" || feito=0; feito="${feito:-0}"
    n=$((n + 1))
    if [ $((n % 10)) -eq 0 ]; then vel=$((feito - antes)); antes="$feito"; fi
    if [ "${total:-0}" -gt 0 ]; then
      p=$((feito * 100 / total)); [ "$p" -le 100 ] || p=100; cheio=$((p * larg / 100)); b=""
      for ((i = 0; i < larg; i++)); do
        if [ "$i" -lt "$cheio" ]; then
          cor=209; if [ "$i" -eq $((n % larg)) ]; then cor=223; fi
          b="$b"$'\033[38;5;'"${cor}m━"
        else b="$b"$'\033[38;5;238m─'; fi
      done
      falta=""; if [ "$vel" -gt 0 ]; then falta="  $(mb "$vel") MB/s, faltam $(((total - feito) / vel)) s"; fi
      printf '\r\033[2K%s%s%s %s%s %3d%%  %s%s de %s MB%s%s' "$L" "${quadros[$((n % 10))]}" "$Z" "$b" "$Z" "$p" "$F" "$(mb "$feito")" "$(mb "$total")" "$falta" "$Z"
    else printf '\r\033[2K%s%s%s Baixando  %s MB' "$L" "${quadros[$((n % 10))]}" "$Z" "$(mb "$feito")"; fi
    sleep 0.1
  done
  printf '\033[?25h'; trap - INT TERM
  if wait "$pid"; then diz "Baixado: $(mb "$(wc -c < "$2" | tr -d ' ')") MB"; else limpa; return 1; fi
}
fim() {
  if ! bonito; then printf '\n%s e rode:\n\n  ttyai\n\n' "$1"; return 0; fi
  # uma linha de brasa corre a tela antes do recado final
  local i; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18; do printf '%s━━%s' $'\033[38;5;'"$((i < 7 ? 209 : i < 13 ? 216 : 223))m" "$Z"; sleep 0.015; done; printf '\n'
  # quem atualiza vê as novidades em seguida, contadas pelo programa novo
  [ -z "${TTYAI_ATUALIZA:-}" ] || return 0
  printf '\n  %sPronto.%s %s e rode:\n\n' "$N" "$Z" "$1"
  printf '    %sttyai%s                abre o agente\n' "$L" "$Z"
  printf '    %sttyai local baixar%s   baixa um modelo que roda aqui, sem chave\n' "$L" "$Z"
  printf '    %sttyai run "pedido"%s   responde e sai\n' "$L" "$Z"
  printf '    %sttyai upgrade%s        atualiza, sem instalar de novo\n\n' "$L" "$Z"
}
diz() { limpa; printf '\033[38;5;209m✓\033[0m %s\n' "$1"; }
falha() { limpa; printf '\033[31mNão deu:\033[0m %s\n' "$1" >&2; exit 1; }
# tudo dentro de uma função: se o download do script cair no meio, nada roda pela metade
principal "$@"
