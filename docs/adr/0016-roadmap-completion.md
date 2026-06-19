# ADR 0016: Roadmap completion (Faz 0–5)

## Status

Accepted — 2026-06-19

## Context

Faz 0–4 shipped incrementally. Faz 5 added per-tenant rules, integration resolver, platform observability, and kind staging hardening. Commercial secrets (Clerk, Stripe, Anthropic) are **operator-provided** and do not block code-complete status.

## Decision

### Faz 0–5 — code complete

| Faz | Outcome |
|-----|---------|
| 0 | Compose, ingest, embedded worker |
| 1 | Investigation pipeline, YAML rules, MCP audit |
| 2 | Clerk RBAC, RabbitMQ worker, Drizzle, integrations UI |
| 3 | Stripe wiring, onboarding, rules designer |
| 4 | Multi-SIEM Vector, write MCP, K8s overlays |
| 5 | Per-tenant rules + integrations, staging CD/smoke, platform status |

### Operator gates (not code)

| Gate | Action |
|------|--------|
| Staging secrets | `docs/runbooks/staging-secrets.md` |
| Production | `PRODUCTION_DEPLOY_ENABLED=true` + managed data layer (ADR-0012) |
| LLM / auth / billing | GitHub environment secrets → CD rebuild |

### Explicitly deferred (post-roadmap)

- LangGraph `StateGraph` refactor
- Managed DB Helm charts for production
- Per-tenant rule versioning / diff audit

## Consequences

- MVP roadmap is **feature-complete**; remaining work is configuration and cloud production cutover.
- Demo mode (no Clerk/Stripe) remains supported via `PlatformStatusBanner`.

## References

- ADR-0006 phased roadmap
- ADR-0012 production deployment
- ADR-0014, ADR-0015
