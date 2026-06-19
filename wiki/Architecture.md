# Architecture

```mermaid
flowchart TB
  subgraph ingest [Ingest]
    V[Vector :9001-9003]
  end
  subgraph app [App tier]
    W[Next.js web]
    A[FastAPI agent]
    WK[RabbitMQ worker]
  end
  subgraph data [Data]
    PG[(PostgreSQL)]
    CH[(ClickHouse)]
    RMQ[RabbitMQ]
  end
  V --> CH
  W --> A
  A --> PG
  A --> CH
  WK --> A
  RMQ --> WK
```

## Investigation pipeline

```
supervisor → bounded_rules → enrichment → triage → report
```

1. **Bounded rules** — YAML, LLM'den önce
2. **Enrichment** — MCP (threat-intel, Wazuh, ClickHouse)
3. **Triage** — heuristic + optional Claude
4. **Report** — TheHive/Jira publish

## Multi-tenant

- Clerk org → `tenants.clerk_org_id`
- Agent `tenant_id` ile izolasyon
- Vector ingest body'de `tenant_id`

Detay: [ADR-Index](ADR-Index) · [docs](https://bugrasurucu.github.io/Saas-Soc/)
