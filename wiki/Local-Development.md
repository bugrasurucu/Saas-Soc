# Local Development

## Monorepo yapısı

| Dizin | Rol |
|-------|-----|
| `apps/web` | Next.js control plane |
| `apps/agent` | FastAPI investigation engine |
| `apps/worker` | RabbitMQ consumer |
| `mcp/` | Read-only MCP sunucuları |
| `infra/` | Docker Compose, K8s, Vector |
| `wiki/` | GitHub Wiki kaynağı (CI sync) |

## Portlar (varsayılan)

| Servis | Port |
|--------|------|
| Web | 3000 |
| Agent | 8000 |
| Postgres | 5433 |
| ClickHouse HTTP | 8124 |
| Redis | 6380 |
| Vector Wazuh | 9001 |
| Vector Sentinel | 9002 |
| Vector Splunk | 9003 |
| RabbitMQ (phase2) | 5673 |

## Clerk (Faz 2)

```bash
# apps/web/.env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
```

Dashboard korumalı route'lar Clerk middleware ile çalışır. Org → tenant: `POST /api/v1/tenants/provision`.

## Stripe (Faz 3)

```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
BILLING_WEBHOOK_SECRET=local-secret
```

Webhook: agent `POST /api/v1/billing/sync`.

## LLM triage

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

Yoksa heuristic triage devreye girer.

## Testler

```bash
cd apps/agent && pytest -v
npm run build --workspace=apps/web
```

## MCP standalone

```bash
cd mcp/wazuh && python server.py
cd mcp/threat-intel && python server.py
cd mcp/clickhouse-query && python server.py
```

## Kind staging (local K8s)

```bash
kind create cluster --name saassoc
./scripts/k8s-prepare-staging.sh
./scripts/port-forward-staging.sh
```

Detay: [[GitHub-Staging]].
