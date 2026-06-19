# Operator Checklist

Faz 0–5 **kod tarafında tamam**. Clerk / Stripe / Anthropic ve production cutover operatör adımlarıdır.

## 1. Staging secrets

Detay: [staging-secrets runbook](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/runbooks/staging-secrets.md)

```bash
./scripts/gh-staging-secrets-status.sh   # GitHub env
./scripts/check-staging-config.sh        # local + K8s
```

Minimum tam UX için: Clerk (build + runtime), Stripe (build + runtime + price ID'ler), `ANTHROPIC_API_KEY`.

Secret ekledikten sonra `main` push veya CD re-run → web image `NEXT_PUBLIC_*` ile yeniden build olur.

## 2. Staging sağlık

```bash
./scripts/staging-connect.sh
./scripts/staging-smoke.sh
```

CD (self-hosted kind) otomatik: image load → deploy → migration → smoke.

## 3. Production (hazır olunca)

1. Managed Postgres, ClickHouse, RabbitMQ (ADR-0012)
2. GitHub **production** environment secrets
3. Repo variable: `PRODUCTION_DEPLOY_ENABLED=true`
4. CD veya `deploy-manual.yml`

## 4. Tenant config (GitHub secret değil)

| Ne | Nerede |
|----|--------|
| Triage kuralları | `/dashboard/rules` |
| Integrations | Tenants veya onboarding |
| Billing | Stripe checkout (secret sonrası) |

## Referans

- [[ADR-Index]] — ADR-0016 roadmap completion
- [[GitHub-Staging]]
- [[Environment-Variables]]
