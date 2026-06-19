# Multi-Tenant and RBAC

Clerk org → Postgres tenant eşlemesi (ADR-0009).

## Model

```
Clerk Organization
    ↓ clerk_org_id
tenants (PostgreSQL)
    ↓ tenant_id
investigations, rules, OCSF events, audit
```

## Provision akışı

1. Kullanıcı Clerk ile giriş + org seçer
2. Web `POST /api/v1/tenants/provision` çağırır
3. Agent `tenants` satırı oluşturur veya mevcut döner
4. Sonraki isteklerde `tenant_id` header / context

```bash
curl -X POST http://localhost:8000/api/v1/tenants/provision \
  -H "Content-Type: application/json" \
  -d '{"clerk_org_id":"org_xxx","name":"Acme MSSP"}'
```

## Web tarafı

- `getTenantContext()` — Clerk session → tenant
- Drizzle read-only: dashboard metrikleri
- Route koruması: Clerk middleware

## İzolasyon

| Katman | Mekanizma |
|--------|-----------|
| Ingest | `tenant_id` body alanı |
| ClickHouse | `tenant_id` partition key |
| Postgres | FK `tenant_id` |
| API | `AGENT_API_KEY` + tenant scope |

## Onboarding

`/onboarding` wizard:

1. SIEM tipi seçimi
2. Entegrasyonlar (TheHive, Jira)
3. Stripe checkout (Faz 3)

`POST /api/v1/tenants/{id}/onboarding`

## Integrations

```bash
GET  /api/v1/tenants/{id}/integrations
POST /api/v1/tenants/{id}/integrations
```

ADR: [0009-clerk-tenant-rbac](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0009-clerk-tenant-rbac.md)
