# SOC 2 Readiness Checklist (Pre-Certification)

This document supports enterprise sales conversations before formal SOC 2 Type II certification.

## Data protection controls (implemented)

- [x] PII masking before external LLM API calls (regex/NER layer)
- [x] Tenant-scoped data isolation in ClickHouse queries
- [x] Read-only MCP tools for MVP (no auto-remediation)
- [x] MCP gateway input validation and rate limiting
- [x] White-box audit trail for all agent decisions

## Access control (MVP baseline)

- [x] Multi-tenant PostgreSQL schema with tenant_id foreign keys
- [ ] Production RBAC for dashboard (Phase 2 — NextAuth/Clerk)
- [x] API keys stored in environment variables, not in tool schemas

## Documentation

- [x] Architecture decision records in `docs/adr/`
- [x] Data flow diagram in README architecture section
- [x] Domain glossary in `CONTEXT.md`

## Encryption

- [ ] TLS in transit for production (Railway/Fly/Vercel default)
- [ ] Encryption at rest for PostgreSQL (Neon/Supabase managed)
- [ ] ClickHouse Cloud encryption at rest

## Incident response

- [ ] Formal incident response plan (pre-PO)
- [x] Agent error rate monitoring SLI defined

## Certification trigger

Per product strategy: initiate Vanta/A-SCEND process when first enterprise PO covers audit cost.

## Sales talking points

1. Sensitive log data is masked before any external LLM processing
2. Every agent decision has a step-by-step audit trail
3. No write/remediation actions without human approval (MVP)
4. Vendor-agnostic OCSF normalization — no SIEM lock-in
