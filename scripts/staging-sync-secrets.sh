#!/usr/bin/env bash
# Apply staging K8s secrets from local .env (mirrors CD self-contained apply-secrets).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

NS="${K8S_NAMESPACE:-saassoc-staging}"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
else
  echo "No .env — create from .env.example or wait for CD deploy-staging." >&2
  exit 1
fi

kubectl config use-context kind-saassoc >/dev/null 2>&1 || {
  echo "kind-saassoc missing" >&2
  exit 1
}

kubectl create namespace "$NS" --dry-run=client -o yaml | kubectl apply -f -

kubectl -n "$NS" create secret generic saassoc-secrets \
  --from-literal=DATABASE_URL="postgresql+asyncpg://saassoc:saassoc_dev@postgres:5432/saassoc" \
  --from-literal=CLICKHOUSE_URL="http://clickhouse:8123" \
  --from-literal=REDIS_URL="redis://redis:6379/0" \
  --from-literal=RABBITMQ_URL="amqp://saassoc:saassoc_dev@rabbitmq:5672/" \
  --from-literal=ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}" \
  --from-literal=CLERK_SECRET_KEY="${CLERK_SECRET_KEY:-}" \
  --from-literal=CLERK_PUBLISHABLE_KEY="${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-${CLERK_PUBLISHABLE_KEY:-}}" \
  --from-literal=NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-}" \
  --from-literal=NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:-}" \
  --from-literal=STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-}" \
  --from-literal=STRIPE_WEBHOOK_SECRET="${STRIPE_WEBHOOK_SECRET:-}" \
  --from-literal=STRIPE_STARTER_PRICE_ID="${STRIPE_STARTER_PRICE_ID:-}" \
  --from-literal=STRIPE_PRO_PRICE_ID="${STRIPE_PRO_PRICE_ID:-}" \
  --from-literal=STRIPE_ENTERPRISE_PRICE_ID="${STRIPE_ENTERPRISE_PRICE_ID:-}" \
  --from-literal=AGENT_API_KEY="${AGENT_API_KEY:-}" \
  --from-literal=BILLING_WEBHOOK_SECRET="${BILLING_WEBHOOK_SECRET:-}" \
  --from-literal=INVESTIGATION_WORKER_MODE="${INVESTIGATION_WORKER_MODE:-external}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "Secret applied. Restarting app tier..."
kubectl -n "$NS" rollout restart deployment/agent deployment/web deployment/worker
kubectl -n "$NS" rollout status deployment/agent --timeout=180s

echo "Done. Run: ./scripts/check-staging-config.sh"
