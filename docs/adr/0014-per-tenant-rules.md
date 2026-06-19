# ADR 0014: Per-tenant bounded rules (Postgres)

## Status

Accepted — 2026-06-19

## Context

ADR-0008 shipped file-backed rules (`triage_rules.yaml`) shared by all tenants. Faz 2 Clerk → tenant RBAC is in place. MSSP operators need **isolated rule sets** per customer without redeploying the agent.

Senior-architect assessment: stay **modular monolith**; store tenant-scoped config in **PostgreSQL** (existing metadata DB); agent remains rules authority.

## Decision

| Layer | Choice |
|-------|--------|
| Storage | `tenant_rules` table (`tenant_id`, `rules_yaml`, `updated_at`) |
| Fallback | Global `apps/agent/rules/triage_rules.yaml` when tenant has no row |
| API | `tenant_id` query param on `/api/v1/rules*` (default: demo tenant) |
| Pipeline | `bounded_rules_node` loads config per `tenant_id` before evaluate |
| Web | `/dashboard/rules` scoped to `getTenantContext().tenantId` |

```mermaid
flowchart LR
  Web["RulesEditor"] -->|PUT yaml + tenant_id| Agent["FastAPI /rules"]
  Agent --> PG[(tenant_rules)]
  Graph["bounded_rules_node"] --> PG
  Graph --> File["triage_rules.yaml fallback"]
```

## Consequences

- Tenants can customize triage without affecting others.
- File rules remain seed/default for new tenants and local dev.
- No rule versioning/history in this slice (future ADR).

## References

- ADR-0005 bounded reasoning
- ADR-0008 rules designer
- ADR-0009 Clerk tenant RBAC
