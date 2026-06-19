# ADR 0006: Phased product roadmap and architectural evolution

## Status

Accepted — **all phases implemented** 2026-06-19

## Context

Saas-Soc targets Level 5 autonomous SOC triage for MSSPs. Phased rollout from MVP to commercial SaaS and scale.

## Decision

Modular monorepo with phase-gated capability rollout:

| Phase | Focus | Status |
|-------|-------|--------|
| **0** | MVP skeleton | ✅ Docker Compose, Wazuh-first, Postgres job queue |
| **1** | Investigation loop | ✅ Pipeline nodes, YAML rules, MCP audit, Wazuh enrichment |
| **2** | Multi-tenant SaaS | ✅ Clerk, RabbitMQ profile, worker, Drizzle, Jenkins |
| **3** | Commercial | ✅ Stripe quotas, rules designer, onboarding wizard |
| **4** | Scale & autonomy | ✅ Sentinel/Splunk Vector, guarded write MCP, K8s manifests |

### Faz 0

- Docker Compose stack, Postgres + ClickHouse + Redis + Vector
- Agent FastAPI, alert ingest, embedded Postgres polling worker

### Faz 1

- Investigation pipeline: supervisor → bounded_rules → enrichment → triage → report
- 8 YAML rules, MCP audit → ClickHouse, landing page repositioning
- Wazuh MCP wired in enrichment; real metrics from ClickHouse

### Faz 2

- Clerk optional middleware + `UserButton`
- Clerk org → tenant via `POST /api/v1/tenants/provision` (ADR-0009)
- Drizzle read-only on web (`apps/web/src/db/`)
- RabbitMQ + external worker (`--profile phase2`)
- Jenkins CI: agent, worker, web, docker builds
- Integrations UI on tenants page

### Faz 3

- Stripe checkout/portal/webhook + quota enforcement
- Bounded rules designer (ADR-0008)
- Onboarding wizard (`/onboarding`) — SIEM selection, integrations, tenant-scoped billing

### Faz 4

- Multi-SIEM Vector ingest Wazuh/Sentinel/Splunk (ADR-0011)
- Guarded write MCP remediation (ADR-0010)
- K8s Kustomize manifests (`infra/k8s/`)

## Deferred (post-roadmap)

- Per-tenant YAML rules in Postgres (until multi-tenant rules needed)
- True LangGraph `StateGraph` (sequential async pipeline sufficient for MVP)
- Managed Postgres/ClickHouse Helm charts for production

## References

- ADR-0001 through ADR-0011
- `infra/k8s/README.md`
- `docs/architecture/data-flow.md`
