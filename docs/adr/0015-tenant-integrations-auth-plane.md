# ADR 0015: Tenant integrations and auth/billing config plane

## Status

Accepted — 2026-06-19

## Context

Faz 2 stored per-tenant integration rows in Postgres and exposed a UI, but TheHive/Jira publish still read **global** agent env vars. Faz 5 also needs a clear split between **build-time** Clerk/Stripe public keys and **runtime** secrets in staging K8s.

Senior-architect: stay modular monolith; use **hexagonal-style resolver** — tenant DB config first, env fallback for single-tenant dev.

## Decision

### Integrations

| Layer | Choice |
|-------|--------|
| Storage | Existing `integrations` table (`tenant_id`, `type`, `config` JSONB) |
| Resolver | `app/integrations/resolver.py` — `fetch_integration_config` + credential helpers |
| TheHive config | `{ "url", "api_key" }` |
| Jira config | `{ "base_url", "email", "api_token", "issue_key" }` |
| Wazuh config | `{ "api_url", "username", "password" }` — MCP enrichment path |
| Fallback | `THEHIVE_*` / `JIRA_*` / `WAZUH_*` env on agent for local dev |

```mermaid
flowchart LR
  Graph["report_node"] --> TH["publish_to_thehive"]
  Graph --> JR["publish_to_jira"]
  TH --> R["resolver"]
  JR --> R
  R --> PG[(integrations)]
  R --> Env["agent settings fallback"]
```

### Auth & billing (Clerk / Stripe)

| Variable | When | Where |
|----------|------|-------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Build | Docker build-arg → web image |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Build | Docker build-arg → web image |
| `CLERK_SECRET_KEY` | Runtime | K8s `saassoc-secrets` → web + agent |
| `STRIPE_SECRET_KEY` | Runtime | K8s secret → web |
| `STRIPE_WEBHOOK_SECRET` | Runtime | K8s secret → web |
| `STRIPE_*_PRICE_ID` | Runtime | K8s secret → web (checkout) |

Empty Clerk keys → existing demo-tenant UX. Stripe checkout disabled until both publishable + secret keys exist.

GitHub **staging** environment secrets feed CD `Apply secrets` and image build args.

## Consequences

- MSSP customers can wire TheHive/Jira per tenant without shared credentials.
- Global env remains valid for compose and smoke tests.
- Web image must be **rebuilt** after changing `NEXT_PUBLIC_*` keys.

## References

- ADR-0006 phased roadmap (Faz 5)
- ADR-0009 Clerk tenant RBAC
- ADR-0014 per-tenant rules
