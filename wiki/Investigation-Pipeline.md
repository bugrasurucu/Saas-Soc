# Investigation Pipeline

Sıralı async pipeline (LangGraph-style, ADR-0005).

```
supervisor → bounded_rules → enrichment → triage → report
```

## 1. Supervisor

- Job context yükler (`tenant_id`, alert payload)
- Pipeline state başlatır
- Quota / billing kontrolü (Faz 3)

## 2. Bounded rules

- YAML kurallar (`apps/agent/rules/` veya API ile güncellenen)
- LLM **çağrılmadan** eşleşme varsa erken verdict
- Örnek: bilinen false-positive IP, severity override

Bkz. [[Rules-Designer]].

## 3. Enrichment

MCP araçları (read-only):

| MCP | Veri |
|-----|------|
| threat-intel | VirusTotal, AbuseIPDB |
| wazuh | Agent / alert detay |
| clickhouse-query | Geçmiş OCSF olayları |

Bkz. [[MCP-Servers]].

## 4. Triage

- `ANTHROPIC_API_KEY` varsa Claude triage
- Yoksa heuristic (severity, rule hints, enrichment skorları)
- Verdict: `true_positive`, `false_positive`, `needs_review`

## 5. Report

- Markdown rapor üretir
- TheHive / Jira headless publish (env yapılandırılmışsa)
- Postgres'te job `COMPLETED` + audit ClickHouse

## Guarded write MCP (Faz 4)

`WRITE_MCP_ENABLED=true` + onay secret ile sınırlı remediation aksiyonları.

```
POST /api/v1/remediation/execute
```

## API ile manuel çalıştırma

```bash
curl -X POST http://localhost:8000/api/v1/investigations/{job_id}/run \
  -H "X-API-Key: $AGENT_API_KEY"
```

Audit: `GET /api/v1/investigations/{job_id}/audit`
