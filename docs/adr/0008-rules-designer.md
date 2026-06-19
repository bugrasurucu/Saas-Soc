# ADR 0008: Bounded rules designer — file-backed, agent-authoritative

## Status

Accepted — implemented 2026-06-19

## Context

Faz 3 Stripe billing is complete. The dashboard `/dashboard/rules` page is read-only. MSSP operators need to design and test YAML triage rules without editing files manually or redeploying the agent.

Options considered:

| Option | Pros | Cons |
|--------|------|------|
| **A. Agent writes `triage_rules.yaml`** | Single source of truth; bounded_rules engine unchanged | File I/O in container |
| **B. Postgres `tenant_rules` table** | Per-tenant rules, multi-tenant native | Schema migration; engine refactor; premature before Clerk RBAC |
| **C. Git-backed rules (PR flow)** | Audit trail, review | Too heavy for MVP |

## Decision

**Option A** for this sprint:

- Agent remains **authoritative** for `apps/agent/rules/triage_rules.yaml`.
- New API: `PUT /api/v1/rules`, `POST /api/v1/rules/validate`, `POST /api/v1/rules/evaluate`.
- Web dashboard gets **RulesEditor** (YAML + validate + dry-run against sample event).
- Optional `RULES_ADMIN_SECRET` header for writes in production.

**Superseded for tenant scope:** Per-tenant rules now in Postgres — see ADR-0014. File-backed rules remain global default/fallback.

**Deferred:** Rule versioning and approval workflow.

## Consequences

- Fast operator UX without Drizzle on web.
- All tenants share one rule file in MVP — acceptable for demo; document limitation.
- Rule changes are immediate (no restart) via `load_rules()` on each evaluation.

## References

- ADR-0005 bounded reasoning
- ADR-0006 phased roadmap
