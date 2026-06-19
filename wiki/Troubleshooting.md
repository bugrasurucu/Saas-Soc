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

## ClickHouse ingest yok

```bash
curl http://localhost:8124/ping
docker compose -f infra/docker-compose.yml logs clickhouse
```

## Investigation job PENDING kalıyor

| Kontrol | Çözüm |
|---------|-------|
| Worker mode | `INVESTIGATION_WORKER_MODE=embedded` (default) |
| RabbitMQ | `--profile phase2` + external worker |
| Logs | `docker compose logs agent` |

## K8s ImagePullBackOff

GHCR private → local build + kind load:

```bash
docker build -t ghcr.io/bugrasurucu/saassoc-agent:latest apps/agent
kind load docker-image ghcr.io/bugrasurucu/saassoc-agent:latest --name saassoc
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

Script artık her zaman in-cluster DNS kullanır (`postgres:5432`).

## Kind ingress / staging.app.saassoc.io açılmıyor

| Belirti | Çözüm |
|---------|-------|
| Domain çözülmüyor | `/etc/hosts`: `127.0.0.1 staging.app.saassoc.io` |
| Port 80 timeout | Port-forward **8080** — URL: `http://staging.app.saassoc.io:8080` |
| Hosts istemiyorum | `http://localhost:8080` (ingress `localhost` host) |
| `127.0.0.1:8080` 404 | Ingress IP host desteklemez — `localhost:8080` veya `:3002` kullan |
| Port-forward düştü | Pod rollout sonrası normal — `./scripts/port-forward-staging.sh` |

## Port-forward lost connection to pod

Deploy sonrası pod yenilenir; kubectl port-forward kopar. Script'i yeniden çalıştır.

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` + tenant provision.

## Daha fazla

- [ADR-0007](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0007-nextjs-dev-cache.md)
- [[Local-Development]]
