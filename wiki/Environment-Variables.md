# Environment Variables

Kaynak: `.env.example` (repo root + `apps/agent/.env`).

## Altyapı portları

| Değişken | Varsayılan |
|----------|------------|
| `POSTGRES_PORT` | 5433 |
| `CLICKHOUSE_HTTP_PORT` | 8124 |
| `REDIS_PORT` | 6380 |
| `AGENT_PORT` | 8000 |

## Veri katmanı

| Değişken | Örnek |
|----------|-------|
| `DATABASE_URL` | `postgresql+asyncpg://saassoc:saassoc_dev@localhost:5433/saassoc` |
| `CLICKHOUSE_URL` | `http://localhost:8124` |
| `REDIS_URL` | `redis://localhost:6380/0` |
| `RABBITMQ_URL` | `amqp://saassoc:saassoc_dev@localhost:5673/` |

## LLM & intel

| Değişken | Açıklama |
|----------|----------|
| `ANTHROPIC_API_KEY` | Claude triage |
| `VIRUSTOTAL_API_KEY` | MCP threat intel |
| `ABUSEIPDB_API_KEY` | MCP threat intel |

## Ticketing

| Değişken |
|----------|
| `THEHIVE_URL`, `THEHIVE_API_KEY` |
| `JIRA_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` |

## Auth (Faz 2)

| Değişken | Taraf |
|----------|-------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | web (build-time) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | web (build-time) |
| `CLERK_SECRET_KEY` | web + agent |

## Billing (Faz 3)

| Değişken |
|----------|
| `STRIPE_SECRET_KEY` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` |
| `STRIPE_WEBHOOK_SECRET` |
| `BILLING_WEBHOOK_SECRET` |
| `BILLING_ENFORCEMENT` |
| `STRIPE_*_PRICE_ID` |

## Worker

| Değişken | Değerler |
|----------|----------|
| `INVESTIGATION_WORKER_MODE` | `embedded` \| `external` |

## Güvenlik

| Değişken | Açıklama |
|----------|----------|
| `AGENT_API_KEY` | Service-to-service |
| `RULES_ADMIN_SECRET` | Rules PUT koruması |
| `WRITE_MCP_ENABLED` | Remediation MCP |
| `WRITE_MCP_APPROVAL_SECRET` | Onay header |

## Web

| Değişken | Açıklama |
|----------|----------|
| `AGENT_API_URL` | Server-side rewrite hedefi |
| `NEXT_PUBLIC_AGENT_API_URL` | `/api/agent` (önerilen) |

## K8s staging (self-contained)

`STAGING_SELF_CONTAINED=true` iken agent secret'ları in-cluster DNS kullanır:

```
postgres:5432, clickhouse:8123, rabbitmq:5672, redis:6379
```

Bkz. [[GitHub-Staging]].
