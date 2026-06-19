# Data Flow

Alert'ten verdict'e tam akış.

```mermaid
sequenceDiagram
    participant SIEM as SIEM / EDR
    participant VEC as Vector
    participant CH as ClickHouse
    participant API as FastAPI Agent
    participant PG as PostgreSQL
    participant MQ as RabbitMQ
    participant WK as Worker
    participant LG as Pipeline
    participant MCP as MCP Gateway
    participant OUT as TheHive / Jira

    SIEM->>VEC: Raw alert JSON
    VEC->>CH: OCSF event (tenant_id)
    SIEM->>API: POST /api/v1/alerts/ingest
    API->>CH: OCSF insert
    API->>PG: InvestigationJob PENDING
    API->>MQ: investigation.requested (external mode)

    alt embedded worker
        API->>LG: AlertListener polls PG
    else external worker
        MQ->>WK: consume job
        WK->>LG: run_investigation
    end

    LG->>LG: supervisor → bounded_rules
    alt rule match
        LG->>PG: verdict + audit
    else LLM path
        LG->>MCP: threat intel, Wazuh, ClickHouse
        MCP-->>LG: enrichment
        LG->>CH: audit trail
        LG->>PG: verdict
    end
    LG->>OUT: headless Markdown report
```

## Ingest yolları

1. **Direct API** — `POST /api/v1/alerts/ingest`
2. **Vector HTTP** — SIEM webhook → OCSF → ClickHouse
3. **Sample script** — `./scripts/ingest-sample-alert.sh`

## OCSF alanları (özet)

- `tenant_id` — multi-tenant izolasyon
- `class_uid`, `severity_id`, `time`
- `raw_json` — ham alert

## Audit trail

Her pipeline adımı `agent_audit_trail` tablosuna (ClickHouse) yazılır. Dashboard'da investigation audit görüntülenir.

Bkz. [[Investigation-Pipeline]], [[SIEM-Ingest]].
