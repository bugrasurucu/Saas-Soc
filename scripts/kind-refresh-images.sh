#!/usr/bin/env bash
# Load latest saassoc images into kind and restart app deployments.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

CLUSTER="${KIND_CLUSTER:-saassoc}"
NS="${K8S_NAMESPACE:-saassoc-staging}"
PREFIX="ghcr.io/bugrasurucu"
TAG="${IMAGE_TAG:-latest}"

IMAGES=(
  "$PREFIX/saassoc-agent:$TAG"
  "$PREFIX/saassoc-web:$TAG"
  "$PREFIX/saassoc-worker:$TAG"
)

# launchd/macOS runners cannot use osxkeychain — isolate docker config
if [[ -z "${DOCKER_CONFIG:-}" ]]; then
  export DOCKER_CONFIG="${TMPDIR:-/tmp}/saassoc-docker-$$"
  mkdir -p "$DOCKER_CONFIG"
  echo '{}' > "$DOCKER_CONFIG/config.json"
fi

if [[ -n "${GHCR_TOKEN:-}" ]]; then
  echo "$GHCR_TOKEN" | docker login ghcr.io -u "${GHCR_USER:-bugrasurucu}" --password-stdin
elif command -v gh >/dev/null && [[ -z "${CI:-}" ]]; then
  TOKEN=$(gh auth token 2>/dev/null || true)
  if [[ -n "$TOKEN" ]]; then
    echo "$TOKEN" | docker login ghcr.io -u bugrasurucu --password-stdin 2>/dev/null || true
  fi
fi

for img in "${IMAGES[@]}"; do
  if ! docker pull "$img" 2>/dev/null; then
    name="${img##*/}"
    name="${name%%:*}"
    case "$name" in
      saassoc-agent) docker build -t "$img" apps/agent ;;
      saassoc-web)   docker build -f apps/web/Dockerfile -t "$img" . ;;
      saassoc-worker) docker build -f apps/worker/Dockerfile -t "$img" . ;;
    esac
  fi
done

kind load docker-image "${IMAGES[@]}" --name "$CLUSTER"

kubectl -n "$NS" rollout restart deployment/agent deployment/web deployment/worker
kubectl -n "$NS" rollout status deployment/agent --timeout=180s
kubectl -n "$NS" rollout status deployment/web --timeout=180s
kubectl -n "$NS" rollout status deployment/worker --timeout=180s

echo "Images refreshed on kind cluster $CLUSTER"
