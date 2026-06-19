# API Reference

FastAPI agent — base URL `http://localhost:8000` (dev).

Auth: `X-API-Key: $AGENT_API_KEY` (yapılandırılmışsa).

## Health

```
GET /health
→ {"status":"ok","service":"saassoc-agent"}
```

## Alerts

```
POST /api/v1/alerts/ingest
Body: { "alert": {...}, "tenant_id": "uuid" }
```

## Investigations

```
GET  /api/v1/investigations
GET  /api/v1/investigations/{job_id}/audit
POST /api/v1/investigations/{job_id}/run
```

## Tenants

```
GET  /api/v1/tenants
POST /api/v1/tenants
POST /api/v1/tenants/provision
GET  /api/v1/tenants/by-clerk/{clerk_org_id}
POST /api/v1/tenants/{tenant_id}/onboarding
GET  /api/v1/tenants/{tenant_id}/integrations
POST /api/v1/tenants/{tenant_id}/integrations
```

## Rules

```
GET  /api/v1/rules
GET  /api/v1/rules/yaml
PUT  /api/v1/rules
POST /api/v1/rules/validate
POST /api/v1/rules/evaluate
```

## Billing

```
GET  /api/v1/billing?tenant_id=...
POST /api/v1/billing/sync
```

## Metrics

```
GET /api/v1/metrics
```

ClickHouse'tan dashboard metrikleri.

## Remediation (Faz 4)

```
POST /api/v1/remediation/execute
```

`WRITE_MCP_ENABLED=true` gerekir.

## Web proxy

Next.js rewrite:

```
/api/agent/* → agent /api/v1/*
```

Env: `AGENT_API_URL=http://localhost:8000`

## OpenAPI

Dev: http://localhost:8000/docs
