# Operator checklist (post-roadmap)

Code for Faz 0–5 is complete. Enable commercial and production features with these steps.

## 1. Staging secrets

See [staging-secrets.md](./staging-secrets.md). Minimum for full UX:

- Clerk (build + runtime)
- Stripe (build + runtime + price IDs)
- `ANTHROPIC_API_KEY` (LLM triage beyond heuristics)

Verify:

```bash
./scripts/gh-staging-secrets-status.sh   # GitHub env (names only)
./scripts/check-staging-config.sh        # local + K8s runtime
git push origin main   # rebuilds web image with NEXT_PUBLIC_* keys
```

## 2. Staging health

```bash
./scripts/staging-connect.sh
./scripts/staging-smoke.sh
```

CD on self-hosted kind also runs migrations + smoke automatically.

## 3. Production (when ready)

1. Provision managed Postgres, ClickHouse, RabbitMQ (ADR-0012)
2. Set GitHub **production** environment secrets
3. Set repo variable `PRODUCTION_DEPLOY_ENABLED=true`
4. Deploy via CD or `Deploy (manual)` workflow

## 4. Per-tenant config (no GitHub secrets)

- Rules: `/dashboard/rules`
- Integrations: Tenants page or onboarding wizard
- Billing: Stripe checkout after secrets are set
