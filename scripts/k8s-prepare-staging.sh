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

# Self-contained staging always uses in-cluster service DNS.
# Do not source host .env before this script (localhost URLs break pods).
DB_URL="postgresql+asyncpg://saassoc:saassoc_dev@postgres:5432/saassoc"
CH_URL="http://clickhouse:8123"
REDIS_URL_IN="redis://redis:6379/0"
RMQ_URL="amqp://saassoc:saassoc_dev@rabbitmq:5672/"

kubectl -n "$NS" create secret generic saassoc-secrets \
  --from-literal=DATABASE_URL="$DB_URL" \
  --from-literal=CLICKHOUSE_URL="$CH_URL" \
  --from-literal=REDIS_URL="$REDIS_URL_IN" \
  --from-literal=RABBITMQ_URL="$RMQ_URL" \
  --from-literal=INVESTIGATION_WORKER_MODE="${INVESTIGATION_WORKER_MODE:-external}" \
  --from-literal=ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}" \
  --from-literal=CLERK_SECRET_KEY="${CLERK_SECRET_KEY:-}" \
  --from-literal=CLERK_PUBLISHABLE_KEY="${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-${CLERK_PUBLISHABLE_KEY:-}}" \
  --from-literal=NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-}" \
  --from-literal=NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-}" \
  --from-literal=STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-}" \
  --from-literal=AGENT_API_KEY="${AGENT_API_KEY:-dev-local-key}" \
  --from-literal=BILLING_WEBHOOK_SECRET="${BILLING_WEBHOOK_SECRET:-local-webhook-secret}" \
  --from-literal=WRITE_MCP_ENABLED="${WRITE_MCP_ENABLED:-false}" \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl -n "$NS" rollout restart deployment/agent deployment/worker 2>/dev/null || true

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
