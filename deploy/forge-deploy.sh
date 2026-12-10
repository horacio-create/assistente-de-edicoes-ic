#!/usr/bin/env bash
# Deploy no servidor do Laravel Forge. O script de deploy do site, no Forge, fica assim:
#   cd $FORGE_SITE_PATH
#   git pull origin $FORGE_SITE_BRANCH
#   bash deploy/forge-deploy.sh
#
# Passos: backup do banco → guarda a imagem no ar como :anterior → build e sobe a nova → checagem de saúde.
# Se a checagem falhar, volta a imagem anterior (o código vai dentro da imagem, então a volta é completa) e sai com
# erro, para o Forge marcar o deploy como falho. O banco não volta sozinho (as migrações só acrescentam colunas); a cópia
# fica em /dados/backups para restaurar à mão se for preciso.
set -euo pipefail

cd "$(dirname "$0")/.."
COMPOSE=(docker compose -f deploy/compose.forge.yaml)
CONTAINER=assistente-edicoes
IMAGEM=assistente-edicoes
SAUDE=http://127.0.0.1:8080
TENTATIVAS="${TENTATIVAS:-60}"   # × 2 s
ts=$(date +%Y%m%d-%H%M%S)
log() { echo "[deploy $ts] $*"; }

if docker inspect -f '{{.State.Running}}' "$CONTAINER" 2>/dev/null | grep -q true; then
  docker exec -i "$CONTAINER" python - "$ts" <<'PY'
import os, sqlite3, sys
pasta = os.path.join(os.environ.get('INDOOR_DATA', '/dados'), 'backups')
os.makedirs(pasta, exist_ok=True)
origem, destino = sqlite3.connect(os.path.join(os.path.dirname(pasta), 'historico.sqlite')), os.path.join(pasta, f'historico-{sys.argv[1]}.sqlite')
copia = sqlite3.connect(destino); origem.backup(copia); copia.close()
print('[deploy] backup do banco:', destino)
PY
else
  log "container parado (ou primeiro deploy): segue sem backup do banco"
fi

tem_anterior=0
if docker image inspect "$IMAGEM:latest" >/dev/null 2>&1; then
  docker tag "$IMAGEM:latest" "$IMAGEM:anterior" && tem_anterior=1
fi

saudavel() {
  for _ in $(seq "$TENTATIVAS"); do
    if curl -fsS -m 5 "$SAUDE/api/info" 2>/dev/null | grep -q '"version"' && curl -fsS -m 5 -o /dev/null "$SAUDE/login.html"; then return 0; fi
    sleep 2
  done
  return 1
}

log "build e subida do commit $(git rev-parse --short HEAD)"
if "${COMPOSE[@]}" up -d --build && saudavel; then
  log "no ar: $(curl -fsS -m 5 "$SAUDE/api/info" | grep -o '"version": *"[^"]*"')"
else
  log "FALHOU"
  docker logs --tail 50 "$CONTAINER" 2>&1 || true
  if [[ $tem_anterior == 1 ]]; then
    log "voltando para a imagem anterior"
    docker tag "$IMAGEM:anterior" "$IMAGEM:latest"
    if "${COMPOSE[@]}" up -d --no-build --force-recreate && saudavel; then log "voltou para a versão anterior (no ar)"
    else log "ERRO: a versão anterior também não respondeu; veja docker logs $CONTAINER"; fi
  fi
  exit 1
fi

# limpeza: imagens sem uso (camadas antigas de build) e os 10 últimos backups do banco
docker image prune -f >/dev/null || true
docker exec "$CONTAINER" sh -c 'ls -1t /dados/backups/historico-*.sqlite 2>/dev/null | tail -n +11 | xargs -r rm -f' || true
