#!/usr/bin/env bash
# Report which auth/billing/integration env vars are set (local .env or staging secret).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CTX="${KUBE_CONTEXT:-kind-saassoc}"
NS="${KUBE_NAMESPACE:-saassoc-staging}"
SECRET="${KUBE_SECRET:-saassoc-secrets}"

check_var() {
  local name="$1"
  local val="${!name:-}"
  if [[ -n "$val" ]]; then
    echo "  ✓ $name"
  else
    echo "  ✗ $name (empty)"
  fi
}

echo "=== Local .env (if present) ==="
if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a && source .env && set +a
fi

echo "Build-time (web image):"
check_var NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
check_var NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

echo "Runtime (web/agent):"
check_var CLERK_SECRET_KEY
check_var STRIPE_SECRET_KEY
check_var STRIPE_WEBHOOK_SECRET
check_var STRIPE_STARTER_PRICE_ID
check_var ANTHROPIC_API_KEY

echo ""
echo "=== Staging secret ($NS/$SECRET) ==="
if kubectl --context "$CTX" -n "$NS" get secret "$SECRET" &>/dev/null; then
  for key in CLERK_SECRET_KEY CLERK_PUBLISHABLE_KEY NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET STRIPE_STARTER_PRICE_ID ANTHROPIC_API_KEY AGENT_API_KEY; do
    val="$(kubectl --context "$CTX" -n "$NS" get secret "$SECRET" -o "jsonpath={.data.$key}" 2>/dev/null | base64 -d 2>/dev/null || true)"
    if [[ -n "$val" ]]; then
      echo "  ✓ $key"
    else
      echo "  ✗ $key (empty or missing)"
    fi
  done
else
  echo "  Secret not found — run CD deploy or create manually"
fi

echo ""
echo "Tip: set GitHub staging environment secrets, then push main for CD to apply."
echo "See docs/adr/0015-tenant-integrations-auth-plane.md"
