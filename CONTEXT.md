# Saas-Soc Domain Glossary

## Core concepts

| Term | Definition |
|------|------------|
| **Alert** | A security signal from a SIEM (Wazuh) requiring analyst review |
| **Investigation** | End-to-end autonomous analysis of one alert by the agent swarm |
| **Triage** | Process of determining verdict: False Positive, True Positive, or Needs Review |
| **Verdict** | Final investigation outcome assigned by the Triage agent |
| **Tenant** | An MSSP customer with isolated data and integration credentials |
| **OCSF event** | Normalized security log in Open Cybersecurity Schema Framework format |
| **Audit trail** | White-box record of every agent step, tool call, and reasoning |
| **Bounded reasoning** | Deterministic YAML rules applied before optional LLM triage |
| **Headless output** | Investigation reports written to TheHive/Jira, not the admin dashboard |

## OCSF classes (MVP)

- `class_uid: 2004` — Security Finding (detection)
- `category_uid: 2` — Findings

## MITRE ATT&CK

Investigations map tactics/techniques when evidence supports it. Tags appear in TheHive/Jira reports.

## Verdict values

- `false_positive` — Benign activity, auto-close candidate
- `true_positive` — Confirmed threat, escalate to Tier 2
- `needs_review` — Insufficient evidence, human required

## Multi-tenancy

Every ClickHouse query MUST filter by `tenant_id`. PostgreSQL stores tenant metadata, users, and integration credentials (encrypted at rest in production).
