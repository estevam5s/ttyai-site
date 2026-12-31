#!/bin/bash
# Envia o programa e recria o contêiner ttyai-cli na VPS (a imagem só copia arquivos). Uso: deploy/cli/deploy.sh <executável linux-x64>
# Volta: docker tag ttyai-cli:anterior ttyai-cli:1 e recriar. Conversas e projetos ficam em /opt/ttyai/{cli,projetos}.
set -euo pipefail
cd "$(dirname "$0")"; EXE=$1; N=ttyai-cli
HOST=${VPS_HOST:-root@77.216.203.35}; KEY=${VPS_KEY:-$HOME/.ssh/nexodesk-vps}; SSH="ssh -i $KEY -o BatchMode=yes"
T=$(mktemp -d /Volumes/obra31/tmp/cli.XXXX 2>/dev/null || mktemp -d); cp "$EXE" "$T/ttyai"; cp Dockerfile ttyai-atalho.sh entrada.sh "$T/"
COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata -czf - -C "$T" . | $SSH "$HOST" "docker tag $N:1 $N:anterior 2>/dev/null || true; docker build -q --pull=false -t $N:1 -"
$SSH "$HOST" "set -e
  docker network inspect ttyai-net >/dev/null 2>&1 || docker network create ttyai-net >/dev/null
  mkdir -p /opt/ttyai/cli /opt/ttyai/projetos; chown 1000:1000 /opt/ttyai/cli /opt/ttyai/projetos
  docker rm -f $N >/dev/null 2>&1 || true
  docker run -d --name $N --restart unless-stopped --env-file /opt/ttyai/cli.env --network ttyai-net --memory 2g --memory-swap 2g --cpus 1.5 --pids-limit 512 -v /opt/ttyai/cli:/dados -v /opt/ttyai/projetos:/projetos --tmpfs /tmp:size=512m,exec --cap-drop ALL --security-opt no-new-privileges $N:1 >/dev/null
  for i in \$(seq 1 25); do sleep 2; [ \"\$(docker inspect -f '{{.State.Health.Status}}' $N)\" = healthy ] && break; done; docker inspect -f '{{.State.Health.Status}}' $N"
