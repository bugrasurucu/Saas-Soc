# Data flow — Autonomous SOC pipeline

See ADR-0001, ADR-0004, ADR-0006.

```mermaid
sequenceDiagram
    participant SIEM as Wazuh / EDR
    participant VEC as Vector
    participant CH as ClickHouse
    participant API as FastAPI Agent
    participant PG as PostgreSQL
    participant MQ as RabbitMQ
    participant WK as Worker
    participant LG as LangGraph
    participant MCP as MCP Gateway
    participant OUT as TheHive / Jira

    SIEM->>VEC: Raw alert JSON
    VEC->>CH: OCSF event (tenant_id)
    SIEM->>API: POST /api/v1/alerts/ingest
    API->>CH: OCSF insert
    API->>PG: InvestigationJob PENDING
    API->>MQ: investigation.requested (Faz 2)

    alt embedded worker (default)
        API->>LG: AlertListener polls PG
    else external worker
        MQ->>WK: consume job
        WK->>LG: run_investigation
    end

    LG->>LG: supervisor → bounded_rules
    alt rule match
        LG->>PG: verdict + audit
    else LLM path
        LG->>MCP: threat intel, ClickHouse
        MCP-->>LG: enrichment
        LG->>CH: audit trail
        LG->>PG: verdict
    end
    LG->>OUT: headless Markdown report
```

## Worker modes

| Mode | Env | Behavior |
|------|-----|----------|
| `embedded` | default | Agent `AlertListener` polls Postgres every 5s |
| `external` | `INVESTIGATION_WORKER_MODE=external` + RabbitMQ | `apps/worker` consumes queue |

Enable RabbitMQ:

```bash
docker compose -f infra/docker-compose.yml --profile phase2 up -d
```
