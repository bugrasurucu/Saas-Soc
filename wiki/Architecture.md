# Architecture

## Sistem diyagramı

```mermaid
flowchart TB
  subgraph ingest [Ingest]
    WZ[Wazuh]
    SE[Sentinel]
    SP[Splunk]
    V[Vector]
  end
  subgraph app [App tier]
    WEB[Next.js web]
    AG[FastAPI agent]
    WK[Worker]
  end
  subgraph data [Data]
    PG[(PostgreSQL)]
    CH[(ClickHouse)]
    RMQ[RabbitMQ]
    RD[Redis]
  end
  subgraph out [Output]
    TH[TheHive]
    JR[Jira]
  end
  WZ & SE & SP --> V
  V --> CH
  WEB --> AG
  AG --> PG
  AG --> CH
  AG --> RD
  RMQ --> WK
  WK --> AG
  AG --> TH
  AG --> JR
```

## Katmanlar

### Control plane (`apps/web`)

- Tenant dashboard, metrikler, audit explorer
- Onboarding wizard (`/onboarding`)
- Rules designer (`/dashboard/rules`)
- Clerk auth + Stripe billing UI
- Drizzle read-only Postgres

### Investigation engine (`apps/agent`)

- Alert ingest → OCSF → job queue
- Pipeline: supervisor → bounded_rules → enrichment → triage → report
- MCP gateway (read-only + guarded write)
- Billing quota enforcement

### Ingest (`infra/vector`)

HTTP endpoint'ler tenant başına `tenant_id` body alanı ile çok kiracılı.

### Data split (ADR-0001)

| Store | Veri |
|-------|------|
| PostgreSQL | tenants, users, jobs, billing |
| ClickHouse | OCSF events, agent audit trail |

## Worker modları

| Mod | Env | Davranış |
|-----|-----|----------|
| `embedded` | default | Agent Postgres poll (5s) |
| `external` | `INVESTIGATION_WORKER_MODE=external` | `apps/worker` + RabbitMQ |

## İlgili sayfalar

- [[Data-Flow]] — sequence diagram
- [[Investigation-Pipeline]] — node detayı
- [[ADR-Index]] — karar kayıtları
