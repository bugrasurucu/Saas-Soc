#!/usr/bin/env bash
# List which GitHub staging environment secrets are configured (names only).
set -euo pipefail

REPO="${GITHUB_REPOSITORY:-bugrasurucu/Saas-Soc}"
ENV="${1:-staging}"

if ! command -v gh >/dev/null; then
  echo "gh CLI required" >&2
  exit 1
fi

SECRETS=(
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  CLERK_SECRET_KEY
  STRIPE_SECRET_KEY
  STRIPE_WEBHOOK_SECRET
  STRIPE_STARTER_PRICE_ID
  STRIPE_PRO_PRICE_ID
  STRIPE_ENTERPRISE_PRICE_ID
  ANTHROPIC_API_KEY
  AGENT_API_KEY
  BILLING_WEBHOOK_SECRET
  KUBE_CONFIG
)

echo "=== GitHub environment: $ENV ($REPO) ==="
configured=$(gh api "repos/$REPO/environments/$ENV/secrets" --jq '.secrets[].name' 2>/dev/null || true)

for name in "${SECRETS[@]}"; do
  if echo "$configured" | grep -qx "$name"; then
    echo "  ✓ $name"
  else
    echo "  ✗ $name (not set)"
  fi
done

echo ""
echo "Set secrets: gh secret set NAME --env $ENV --body '...'"
echo "Docs: docs/runbooks/staging-secrets.md"
