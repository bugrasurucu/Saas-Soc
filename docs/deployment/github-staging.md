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
# En kolay: web + agent port-forward
./scripts/port-forward-staging.sh
# → http://localhost:3000

# Ingress (Host header ile)
kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller 8080:80
curl -H 'Host: staging.app.saassoc.io' http://127.0.0.1:8080/
```

`./scripts/local-staging-access.sh` — pod durumu ve hosts/port notları.

## Wiki senkron

İlk kez: GitHub → **Wiki** → **Create the first page** (boş Home kaydet).

Sonra otomatik:

```bash
./scripts/sync-wiki.sh
# veya push sonrası GitHub Actions: wiki-sync.yml
```
