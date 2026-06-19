# GitHub Staging

Self-contained K8s staging overlay.

## İçerik

Namespace `saassoc-staging`:

- **Data:** Postgres, ClickHouse, Redis, RabbitMQ (`data-layer.yaml`)
- **App:** agent, web, worker, vector
- **Ingress:** nginx

## Hızlı deploy (kind)

```bash
kind create cluster --name saassoc
./scripts/k8s-prepare-staging.sh   # .env yükleme — localhost URL secret'ı bozar
```

## Erişim

```bash
# Kolay yol
./scripts/port-forward-staging.sh
# → http://localhost:3000

# Ingress
kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller 8080:80
curl -H 'Host: staging.app.saassoc.io' http://127.0.0.1:8080/
```

`./scripts/local-staging-access.sh` — pod durumu + notlar.

## GitHub variables

| Variable | Değer |
|----------|-------|
| `STAGING_SELF_CONTAINED` | `true` |
| `K8S_DEPLOY_ENABLED` | `false` (local kind için) |

## Secrets (staging environment)

Cloud deploy için: `KUBE_CONFIG`, Clerk, Stripe, `AGENT_API_KEY`.

Self-contained modda `DATABASE_URL` gerekmez — overlay data-layer kullanılır.

## Init SQL

Kustomize `configMapGenerator`:

- `infra/postgres/init.sql`
- `infra/clickhouse/init.sql`

## Ingress host'lar

| Host | Servis |
|------|--------|
| `staging.app.saassoc.io` | web + `/api/agent` |
| `staging.ingest.saassoc.io` | vector :9001 |

Overlay: `infra/k8s/overlays/staging/`
