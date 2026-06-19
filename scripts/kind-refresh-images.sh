#!/usr/bin/env bash
# Load latest saassoc images into kind and restart app deployments.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

CLUSTER="${KIND_CLUSTER:-saassoc}"
NS="${K8S_NAMESPACE:-saassoc-staging}"
PREFIX="ghcr.io/bugrasurucu"
TAG="${IMAGE_TAG:-latest}"
LOAD_ONLY=false

if [[ "${1:-}" == "--load-only" ]]; then
  LOAD_ONLY=true
fi

IMAGES=(
  "$PREFIX/saassoc-agent:$TAG"
  "$PREFIX/saassoc-web:$TAG"
  "$PREFIX/saassoc-worker:$TAG"
)

# launchd/macOS runners cannot use osxkeychain — never run `docker login`
export DOCKER_CONFIG="${DOCKER_CONFIG:-${TMPDIR:-/tmp}/saassoc-docker-$$}"
mkdir -p "$DOCKER_CONFIG"

if [[ -n "${GHCR_TOKEN:-}" ]]; then
  # shellcheck source=scripts/docker-ghcr-auth.sh
  source "$ROOT/scripts/docker-ghcr-auth.sh" "${GHCR_USER:-bugrasurucu}" "$GHCR_TOKEN"
elif command -v gh >/dev/null; then
  TOKEN=$(gh auth token 2>/dev/null || true)
  if [[ -n "$TOKEN" ]]; then
    source "$ROOT/scripts/docker-ghcr-auth.sh" bugrasurucu "$TOKEN"
  fi
fi

for img in "${IMAGES[@]}"; do
  if ! docker pull "$img"; then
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

if [[ "$LOAD_ONLY" == "true" ]]; then
  echo "Images loaded on kind cluster $CLUSTER (tag=$TAG, no rollout)"
  exit 0
fi

kubectl -n "$NS" rollout restart deployment/agent deployment/web deployment/worker
kubectl -n "$NS" rollout status deployment/agent --timeout=180s
kubectl -n "$NS" rollout status deployment/web --timeout=180s
kubectl -n "$NS" rollout status deployment/worker --timeout=180s

echo "Images refreshed on kind cluster $CLUSTER"
