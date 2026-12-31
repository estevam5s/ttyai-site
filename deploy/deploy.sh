#!/bin/bash
# Publica o site e o painel: compila no Mac, envia só o resultado e recria o contêiner ttyai.
# Uso: deploy/deploy.sh, de uma cópia fora do HD exFAT, com as dependências instaladas (npm ci).
# Volta: na VPS, docker tag ttyai:anterior ttyai:1 e recriar com o mesmo docker run.
set -euo pipefail
cd "$(dirname "$0")/.."
N=ttyai; HOST=${VPS_HOST:-root@77.216.203.35}; KEY=${VPS_KEY:-$HOME/.ssh/nexodesk-vps}; SSH="ssh -i $KEY -o BatchMode=yes"
[ -e .env.local ] && { echo "Tire o .env.local desta cópia: ele entraria na compilação."; exit 1; }
APP_URL=https://ttyai.77-216-203-35.sslip.io npx next build
P=.next/standalone
cp -R .next/static "$P/.next/static"; cp -R public sql scripts conteudo "$P/"; mkdir -p "$P/src"; cp -R src/dados "$P/src/"; cp Dockerfile "$P/"
COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata --exclude '.env*' --exclude '._*' --exclude '@img' -czf - -C "$P" . | $SSH "$HOST" "set -e
  docker tag $N:1 $N:anterior 2>/dev/null || true
  docker build -q --pull=false -t $N:1 -"
$SSH "$HOST" "set -e
  docker network inspect ttyai-net >/dev/null 2>&1 || docker network create ttyai-net >/dev/null
  docker rm -f $N >/dev/null 2>&1 || true
  docker run -d --name $N --restart unless-stopped --env-file /opt/$N/.env --network supabase_supabase_default --memory 512m --cpus 0.7 --read-only -v /opt/$N/dados:/dados:ro --tmpfs /tmp:size=64m --tmpfs /app/.next/cache:size=64m,uid=1000 --cap-drop ALL --security-opt no-new-privileges $N:1 >/dev/null
  docker network connect easypanel $N; docker network connect ttyai-net $N
  for i in \$(seq 1 20); do sleep 2; docker exec $N node -e \"fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))\" && echo no ar && break; done"
scp -q -i "$KEY" -o BatchMode=yes "deploy/zz-$N.yaml" "$HOST:/etc/easypanel/traefik/config/zz-$N.yaml"
