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
chmod +x scripts/k8s-prepare-staging.sh scripts/port-forward-staging.sh
./scripts/k8s-prepare-staging.sh
```

### Erişim

```bash
./scripts/port-forward-staging.sh
# → http://localhost:8080/       (ingress, /etc/hosts gerekmez)
# → http://127.0.0.1:3002/       (web svc)
# → http://127.0.0.1:8001/health (agent)
```

`staging.app.saassoc.io:8080` için `/etc/hosts` satırı gerekir — bkz. `./scripts/local-staging-access.sh`.

## Wiki senkron

İlk kez: GitHub → **Wiki** → **Create the first page** (boş Home kaydet).

Sonra otomatik:

```bash
./scripts/sync-wiki.sh
# veya push sonrası GitHub Actions: wiki-sync.yml
```
