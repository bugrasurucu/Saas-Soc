# Staging secrets runbook

Configure GitHub **Environment: staging** (and repo secrets for image build) before enabling full commercial UX.

## Quick check

```bash
./scripts/check-staging-config.sh
```

## GitHub secrets

| Secret | Used by | Notes |
|--------|---------|-------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | CD web **build** | Baked into image; rebuild after change |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | CD web **build** | Same |
| `CLERK_SECRET_KEY` | K8s `saassoc-secrets` → web | Runtime auth |
| `STRIPE_SECRET_KEY` | K8s secret → web | Checkout / portal |
| `STRIPE_WEBHOOK_SECRET` | K8s secret → web | `/api/webhooks/stripe` |
| `STRIPE_STARTER_PRICE_ID` | K8s secret → web | Plan mapping |
| `STRIPE_PRO_PRICE_ID` | K8s secret → web | |
| `STRIPE_ENTERPRISE_PRICE_ID` | K8s secret → web | |
| `ANTHROPIC_API_KEY` | K8s secret → agent | LLM triage beyond heuristics |
| `AGENT_API_KEY` | K8s secret → web + agent | Optional service auth |
| `BILLING_WEBHOOK_SECRET` | K8s secret | Internal billing sync |
| `KUBE_CONFIG` | CD deploy | base64 kubeconfig |

Empty Clerk/Stripe → demo tenant mode; dashboard shows **PlatformStatusBanner**.

## Apply flow

1. Add secrets in GitHub → Settings → Environments → **staging**
2. Push `main` or re-run **CD** workflow
3. `./scripts/staging-connect.sh` then open http://localhost:8080
4. `GET /api/v1/platform/status` on agent for capability flags

## Per-tenant integrations

Not in GitHub secrets — saved via onboarding or **Dashboard → Tenants → Integrations** (ADR-0015).

## References

- [ADR-0015](../adr/0015-tenant-integrations-auth-plane.md)
- [ADR-0012](../adr/0012-production-deployment.md)
