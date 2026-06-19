# GitHub staging deploy

Self-contained staging: Postgres, ClickHouse, Redis, RabbitMQ + app tier in one namespace.

## Repo variables

| Variable | Value | Açıklama |
|----------|-------|----------|
| `K8S_DEPLOY_ENABLED` | `true` | CD deploy job'ları çalışır |
| `STAGING_SELF_CONTAINED` | `true` | In-cluster DB URL'leri kullan |

## Secrets (environment: `staging`)

| Secret | Self-contained staging |
|--------|------------------------|
| `KUBE_CONFIG` | `base64 < ~/.kube/config` |
| `ANTHROPIC_API_KEY` | opsiyonel |
| `CLERK_SECRET_KEY` | Clerk |
| `STRIPE_SECRET_KEY` | Stripe |
| `AGENT_API_KEY` | API key |
| `BILLING_WEBHOOK_SECRET` | webhook |

`DATABASE_URL` / `CLICKHOUSE_URL` / `RABBITMQ_URL` — `STAGING_SELF_CONTAINED=true` iken gerekmez (overlay data-layer kullanılır).

## Manuel deploy (image build yok)

```bash
gh workflow run deploy-manual.yml -f environment=staging -f image_tag=latest
```

## Local kind

```bash
kind create cluster --name saassoc
chmod +x scripts/k8s-prepare-staging.sh
./scripts/k8s-prepare-staging.sh
```

Ingress: `infra/k8s/overlays/staging/ingress-patch.yaml` host'larını `/etc/hosts` ile eşle.

## Wiki senkron

```bash
chmod +x scripts/sync-wiki.sh
./scripts/sync-wiki.sh
```

Kaynak: `wiki/` klasörü.
