# Saas-Soc

**Autonomous SOC analysis SaaS for MSSPs.**

White-box AI triage · bounded YAML rules · OCSF normalization · TheHive/Jira headless output.

## Stack

| Katman | Teknoloji |
|--------|-----------|
| Control plane | Next.js 14, Clerk, Stripe |
| Investigation engine | FastAPI, LangGraph-style pipeline |
| Telemetry | ClickHouse (OCSF events, audit) |
| Metadata | PostgreSQL |
| Ingest | Vector (Wazuh, Sentinel, Splunk) |
| Queue | RabbitMQ + Postgres polling |

## Hızlı linkler

- [[Quick-Start]] — local geliştirme
- [[Architecture]] — sistem diyagramı
- [[CI-CD-and-Deploy]] — GitHub'dan deploy
- [[ADR-Index]] — mimari kararlar
- [Docs (GitHub Pages)](https://bugrasurucu.github.io/Saas-Soc/)

## Faz durumu

| Faz | Durum |
|-----|--------|
| 0 MVP | ✅ |
| 1 Investigation loop | ✅ |
| 2 Multi-tenant SaaS | ✅ |
| 3 Billing + onboarding | ✅ |
| 4 Multi-SIEM + write MCP + K8s | ✅ |
