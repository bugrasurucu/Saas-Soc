#!/usr/bin/env bash
# Local fallback when CD deploy-staging is queued/offline: load GHCR images + migrations.
# Secrets still come from CD apply-secrets step or manual K8s patch.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

TAG="${IMAGE_TAG:-$(git rev-parse HEAD)}"
NS="${K8S_NAMESPACE:-saassoc-staging}"

kubectl config use-context kind-saassoc >/dev/null 2>&1 || {
  echo "kind-saassoc missing. Run: ./scripts/k8s-prepare-staging.sh" >&2
  exit 1
}

echo "=== Saas-Soc staging local deploy (tag=$TAG) ==="
chmod +x scripts/kind-refresh-images.sh scripts/apply-postgres-migrations.sh
IMAGE_TAG="$TAG" ./scripts/kind-refresh-images.sh
./scripts/apply-postgres-migrations.sh

echo ""
echo "Restart app tier (pick up secret changes)..."
kubectl -n "$NS" rollout restart deployment/agent deployment/web deployment/worker
kubectl -n "$NS" rollout status deployment/web --timeout=180s

echo ""
echo "Next:"
echo "  ./scripts/port-forward-staging.sh   # keep terminal open"
echo "  ./scripts/staging-smoke.sh"
echo "  http://localhost:8080/sign-in"
