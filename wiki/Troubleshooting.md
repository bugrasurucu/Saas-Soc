# Troubleshooting

## Web 500 / Internal Server Error

**Sebep:** Stale `.next` cache (ADR-0007).

```bash
npm run dev:web:clean
```

`next dev` ve `next build` aynı checkout'ta paralel çalıştırma.

## Port çakışması

```bash
POSTGRES_PORT=5434 docker compose -f infra/docker-compose.yml up -d
```

`.env` içinde `DATABASE_URL` portunu eşle.

## Agent DB connection refused

Postgres hazır mı?

```bash
docker compose -f infra/docker-compose.yml ps
pg_isready -h localhost -p 5433 -U saassoc
```

## ClickHouse ingest uyarısı

`time` alanı ISO string ise insert başarısız olabilirdi — `3369aa6+` ile datetime normalize edildi. Hâlâ sorun:

```bash
curl http://localhost:8124/ping
docker compose -f infra/docker-compose.yml logs clickhouse
```

## Investigation job PENDING kalıyor

| Kontrol | Çözüm |
|---------|-------|
| `INVESTIGATION_WORKER_MODE=external` | RabbitMQ ayakta mı? Agent forwarder logları |
| RabbitMQ publish fail | Geçici — agent retry + pending forwarder (`e5e9976+`) |
| `tenant_rules` yok | `./scripts/apply-postgres-migrations.sh` |
| Embedded mode | `INVESTIGATION_WORKER_MODE=embedded` (local compose) |

```bash
kubectl -n saassoc-staging logs deployment/agent | rg -i rabbit
kubectl -n saassoc-staging logs deployment/worker --tail=30
```

## K8s ImagePullBackOff (GHCR 401)

kind private GHCR çekemez. CD sırası: **önce** `kind-refresh-images.sh --load-only`, **sonra** deploy.

Manuel:

```bash
IMAGE_TAG=<sha> ./scripts/kind-refresh-images.sh
```

## K8s web CrashLoop (MODULE_NOT_FOUND)

Monorepo standalone fix uygulandı (`next.config.mjs` + Dockerfile `node_modules` copy). Image'ı yeniden build et.

## Wiki sync fail

```
Repository not found → Wiki'de ilk sayfayı oluştur
```

https://github.com/bugrasurucu/Saas-Soc/wiki/_new

## CI pytest event loop

`conftest.py` engine dispose — güncel `main` kullan.

## K8s ingest 500 / Connection refused (Postgres)

**Sebep:** `source .env` sonrası `k8s-prepare-staging.sh` — secret'larda `localhost` URL.

**Çözüm:** Script'i `.env` yüklemeden çalıştır:

```bash
./scripts/k8s-prepare-staging.sh
```

## Kind ingress / localhost

| Belirti | Çözüm |
|---------|-------|
| Domain çözülmüyor | `/etc/hosts`: `127.0.0.1 staging.app.saassoc.io` |
| Port 80 timeout | `http://localhost:8080` |
| Port-forward düştü | `./scripts/staging-connect.sh` |

## Clerk / Stripe demo modu

Secret yoksa dashboard **demo tenant** + `PlatformStatusBanner`. Bkz. [[Operator-Checklist]].

## Daha fazla

- [ADR-0007](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0007-nextjs-dev-cache.md)
- [[Local-Development]]
- [[Operator-Checklist]]
