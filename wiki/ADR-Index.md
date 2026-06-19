# ADR Index

Architecture Decision Records — tam metin `docs/adr/`.

| ADR | Konu | Wiki |
|-----|------|------|
| [0001](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0001-clickhouse-postgres-split.md) | ClickHouse + Postgres split | [[Architecture]] |
| [0002](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0002-hybrid-python-nextjs.md) | Hybrid Python + Next.js | [[Local-Development]] |
| [0003](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0003-readonly-mcp-mvp.md) | Read-only MCP MVP | [[MCP-Servers]] |
| [0004](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0004-wazuh-first-siem.md) | Wazuh-first SIEM | [[SIEM-Ingest]] |
| [0005](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0005-bounded-reasoning.md) | Bounded reasoning | [[Investigation-Pipeline]] |
| [0006](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0006-phased-roadmap.md) | Phased roadmap Faz 0–5 | [[Home]] |
| [0007](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0007-nextjs-dev-cache.md) | Next.js dev cache | [[Troubleshooting]] |
| [0008](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0008-rules-designer.md) | Rules designer | [[Rules-Designer]] |
| [0009](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0009-clerk-tenant-rbac.md) | Clerk → tenant RBAC | [[Multi-Tenant-and-RBAC]] |
| [0010](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0010-write-mcp-guarded.md) | Guarded write MCP | [[MCP-Servers]] |
| [0011](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0011-multi-siem-vector.md) | Multi-SIEM Vector | [[SIEM-Ingest]] |
| [0012](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0012-production-deployment.md) | Production deploy | [[Production-Deploy]] |
| [0013](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0013-github-platform.md) | GitHub platform | [[GitHub-Setup]] |
| [0014](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0014-per-tenant-rules.md) | Per-tenant rules | [[Rules-Designer]] |
| [0015](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0015-tenant-integrations-auth-plane.md) | Tenant integrations + auth plane | [[Multi-Tenant-and-RBAC]] |
| [0016](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0016-roadmap-completion.md) | Faz 0–5 completion | [[Home]] |

## Faz özeti (ADR-0006)

| Faz | Deliverable |
|-----|-------------|
| 0 | Compose, ingest, embedded worker |
| 1 | Pipeline, YAML rules, MCP audit |
| 2 | Clerk, RabbitMQ, Drizzle, integrations UI |
| 3 | Stripe, onboarding, rules designer |
| 4 | Sentinel/Splunk, write MCP, K8s |
| 5 | Per-tenant rules/integrations, staging CD, platform status |

Tüm fazlar ✅ kod tarafında (2026-06-19). Clerk/Stripe/Anthropic secret'leri operatör adımı.
