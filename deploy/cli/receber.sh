#!/bin/bash
# A VPS baixa os pacotes da versão no GitHub, confere a soma e recria o contêiner com o linux-x64. Nada passa pelo Mac.
# Uso: deploy/cli/receber.sh 1.4.0     Volta: docker tag ttyai-cli:anterior ttyai-cli:1 e recriar.
set -euo pipefail
cd "$(dirname "$0")"; V=$1; N=ttyai-cli
HOST=${VPS_HOST:-root@77.216.203.35}; KEY=${VPS_KEY:-$HOME/.ssh/nexodesk-vps}; SSH="ssh -i $KEY -o BatchMode=yes"
COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata -czf - Dockerfile ttyai-atalho.sh entrada.sh | $SSH "$HOST" "rm -rf /tmp/ttyai-monta && mkdir /tmp/ttyai-monta && tar -xzf - -C /tmp/ttyai-monta"
$SSH "$HOST" "V=$V N=$N bash -s" <<'R'
set -euo pipefail
D=/opt/ttyai/dados/pacotes; P=$D/.$V; rm -rf "$P"; mkdir -p "$P"; cd "$P"
U=https://github.com/estevam5s/ttyai/releases/download/v$V
curl -fsSLO "$U/SOMAS.txt"; awk '{print $2}' SOMAS.txt | xargs -P 4 -I{} curl -fsSLO "$U/{}"
sha256sum -c --quiet SOMAS.txt; [ "$(wc -l < SOMAS.txt)" = 12 ]
tar -xzf ttyai-linux-x64.tar.gz -C /tmp/ttyai-monta ./ttyai
cd "$D"; rm -rf "$V"; mv ".$V" "$V"; chmod -R a+rX "$V"
docker tag $N:1 $N:anterior; docker build -q --pull=false -t $N:1 /tmp/ttyai-monta; rm -rf /tmp/ttyai-monta
docker rm -f $N >/dev/null 2>&1 || true
docker run -d --name $N --restart unless-stopped --env-file /opt/ttyai/cli.env --network ttyai-net --memory 2g --memory-swap 2g --cpus 1.5 --pids-limit 512 -v /opt/ttyai/cli:/dados -v /opt/ttyai/projetos:/projetos --tmpfs /tmp:size=512m,exec --cap-drop ALL --security-opt no-new-privileges $N:1 >/dev/null
for i in $(seq 1 25); do sleep 2; [ "$(docker inspect -f '{{.State.Health.Status}}' $N)" = healthy ] && break; done
docker inspect -f '{{.State.Health.Status}}' $N; docker exec $N ttyai --version
R
