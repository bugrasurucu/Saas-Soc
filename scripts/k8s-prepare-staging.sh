#!/usr/bin/env bash
# Prepare and deploy self-contained staging stack to current kubectl context.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NS="${K8S_NAMESPACE:-saassoc-staging}"
OVERLAY="$ROOT/infra/k8s/overlays/staging"

if ! command -v kubectl >/dev/null; then
  echo "kubectl required" >&2
  exit 1
fi

if ! command -v kustomize >/dev/null; then
  if command -v kubectl >/dev/null && kubectl kustomize --help >/dev/null 2>&1; then
    KUSTOMIZE="kubectl kustomize"
  else
    echo "kustomize or kubectl with kustomize required" >&2
    exit 1
  fi
else
  KUSTOMIZE="kustomize"
fi

kubectl create namespace "$NS" --dry-run=client -o yaml | kubectl apply -f -

kubectl -n "$NS" create secret generic saassoc-secrets \
  --from-literal=DATABASE_URL="${DATABASE_URL:-postgresql+asyncpg://saassoc:saassoc_dev@postgres:5432/saassoc}" \
  --from-literal=CLICKHOUSE_URL="${CLICKHOUSE_URL:-http://clickhouse:8123}" \
  --from-literal=REDIS_URL="${REDIS_URL:-redis://redis:6379/0}" \
  --from-literal=RABBITMQ_URL="${RABBITMQ_URL:-amqp://saassoc:saassoc_dev@rabbitmq:5672/}" \
  --from-literal=INVESTIGATION_WORKER_MODE="${INVESTIGATION_WORKER_MODE:-external}" \
  --from-literal=ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}" \
  --from-literal=CLERK_SECRET_KEY="${CLERK_SECRET_KEY:-}" \
  --from-literal=STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-}" \
  --from-literal=AGENT_API_KEY="${AGENT_API_KEY:-dev-local-key}" \
  --from-literal=BILLING_WEBHOOK_SECRET="${BILLING_WEBHOOK_SECRET:-local-webhook-secret}" \
  --from-literal=WRITE_MCP_ENABLED="${WRITE_MCP_ENABLED:-false}" \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl kustomize "$OVERLAY" --load-restrictor LoadRestrictionsNone | kubectl apply -f -

echo "Waiting for data layer..."
kubectl -n "$NS" rollout status deployment/postgres --timeout=180s
kubectl -n "$NS" rollout status deployment/clickhouse --timeout=180s
kubectl -n "$NS" rollout status deployment/redis --timeout=120s
kubectl -n "$NS" rollout status deployment/rabbitmq --timeout=180s

echo "Waiting for app tier..."
kubectl -n "$NS" rollout status deployment/agent --timeout=180s || true
kubectl -n "$NS" rollout status deployment/web --timeout=180s || true

echo "Staging deploy complete in namespace $NS"
kubectl -n "$NS" get pods
