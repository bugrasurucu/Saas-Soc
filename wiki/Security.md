# Security

Güvenlik özeti ve uyumluluk.

## Tasarım ilkeleri

| Konu | Karar |
|------|-------|
| MCP MVP | Read-only (ADR-0003) |
| Write actions | Guarded + approval secret (ADR-0010) |
| Multi-tenant | `tenant_id` her katmanda |
| Secrets | GitHub Environments, `.env` gitignore |
| API auth | `AGENT_API_KEY` header |

## Threat model (özet)

| Tehdit | Mitigasyon |
|--------|------------|
| Cross-tenant data leak | tenant_id FK + query filter |
| Prompt injection → tool abuse | Bounded rules önce; read-only MCP |
| Unauthorized remediation | `WRITE_MCP_ENABLED` + secret |
| Billing bypass | `BILLING_ENFORCEMENT` prod |
| Rules tampering | `RULES_ADMIN_SECRET` |

## SOC 2 readiness

Checklist: [soc2-readiness.md](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/security/soc2-readiness.md)

Öne çıkanlar:

- Audit trail (ClickHouse `agent_audit_trail`)
- Access control (Clerk RBAC)
- Encryption in transit (TLS ingress prod)
- Secret rotation hazırlığı (`env-secrets-manager` skill)

## GDPR / DSGVO

PII: alert `raw_json`, user email (Clerk). Data retention politikası tenant bazlı planlanmalı.

Skill: `gdpr-dsgvo-expert` (repo `.cursor/skills/`).

## Reporting

`SECURITY.md` — responsible disclosure.

## Production hardening

- [ ] `BILLING_ENFORCEMENT=true`
- [ ] `WRITE_MCP_ENABLED=false` (default)
- [ ] Production environment reviewers (GitHub)
- [ ] Managed DB + backup
- [ ] cert-manager TLS
- [ ] `AGENT_API_KEY` rotate

Bkz. [[Production-Deploy]], [[Environment-Variables]].
