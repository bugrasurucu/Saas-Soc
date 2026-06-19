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
./scripts/port-forward-staging.sh
# → http://localhost:8080/        (ingress, /etc/hosts gerekmez)
# → http://127.0.0.1:3002/        (web svc)
# → http://127.0.0.1:8001/health   (agent)
```

`staging.app.saassoc.io:8080` için bir kez:

```bash
sudo sh -c 'echo "127.0.0.1 staging.app.saassoc.io staging.ingest.saassoc.io" >> /etc/hosts'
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
| `localhost` | web + `/api/agent` (kind local → `http://localhost:8080`) |
| `staging.app.saassoc.io` | web + `/api/agent` (+ `/etc/hosts`) |
| `staging.ingest.saassoc.io` | vector :9001 |

Overlay: `infra/k8s/overlays/staging/`
