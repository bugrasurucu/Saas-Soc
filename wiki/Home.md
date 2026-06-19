# Saas-Soc

**Autonomous SOC analysis SaaS for MSSPs.**

White-box AI triage · bounded YAML rules · OCSF normalization · TheHive/Jira headless output.

## Ne yapar?

1. SIEM alert'lerini alır (Wazuh, Sentinel, Splunk)
2. OCSF'e normalize eder (ClickHouse)
3. Bounded YAML kuralları ile LLM'den önce karar verir
4. Gerekirse MCP ile zenginleştirir (threat intel, Wazuh, ClickHouse)
5. Triage + audit trail üretir
6. TheHive / Jira'ya headless rapor yazar

## Stack

| Katman | Teknoloji |
|--------|-----------|
| Control plane | Next.js 14, Clerk, Stripe |
| Investigation engine | FastAPI, sequential pipeline |
| Telemetry | ClickHouse (OCSF, audit) |
| Metadata | PostgreSQL |
| Ingest | Vector (:9001–9003) |
| Queue | RabbitMQ + Postgres polling |

## Wiki rehberi

| Konu | Sayfa |
|------|--------|
| 5 dakikada local | [[Quick-Start]] |
| Geliştirici detay | [[Local-Development]] |
| Sistem mimarisi | [[Architecture]] |
| Alert → verdict akışı | [[Data-Flow]] |
| Pipeline adımları | [[Investigation-Pipeline]] |
| REST API | [[API-Reference]] |
| Kind / K8s staging | [[GitHub-Staging]] |
| Production | [[Production-Deploy]] |
| Mimari kararlar | [[ADR-Index]] |

## Faz durumu

| Faz | Odak | Durum |
|-----|------|--------|
| 0 | MVP skeleton | ✅ |
| 1 | Investigation loop | ✅ |
| 2 | Multi-tenant SaaS | ✅ |
| 3 | Billing + onboarding | ✅ |
| 4 | Multi-SIEM + write MCP + K8s | ✅ |
| 5 | Per-tenant rules/integrations + staging hardening | ✅ (secrets: operator) |

Operator adımları: `docs/runbooks/operator-checklist.md`

## Linkler

- Repo: https://github.com/bugrasurucu/Saas-Soc
- Wiki: https://github.com/bugrasurucu/Saas-Soc/wiki
- Docs (Pages): https://bugrasurucu.github.io/Saas-Soc/
- GHCR: `ghcr.io/bugrasurucu/saassoc-{agent,web,worker}`
