# GitHub staging deploy

Self-contained staging: Postgres, ClickHouse, Redis, RabbitMQ + app tier in one namespace.

## Repo variables

| Variable | Value | Açıklama |
|----------|-------|----------|
| `K8S_DEPLOY_ENABLED` | `true` | CD deploy job'ları çalışır |
| `STAGING_SELF_CONTAINED` | `true` | In-cluster DB URL'leri kullan |
| `DEPLOY_RUNNER` | `self-hosted` | kind Mac runner |
| `PRODUCTION_DEPLOY_ENABLED` | `false` | Production gated |

## Secrets (environment: `staging`)

Operatör checklist: [operator-checklist.md](../runbooks/operator-checklist.md)

| Secret | Not |
|--------|-----|
| `KUBE_CONFIG` | base64 kubeconfig |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | web **build** (repo veya env) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | web **build** |
| `CLERK_SECRET_KEY`, `STRIPE_*` | runtime |
| `ANTHROPIC_API_KEY` | LLM triage |
| `AGENT_API_KEY`, `BILLING_WEBHOOK_SECRET` | service auth |

`DATABASE_URL` / `CLICKHOUSE_URL` / `RABBITMQ_URL` — self-contained modda gerekmez.

Durum kontrolü:

```bash
./scripts/gh-staging-secrets-status.sh
```

## CD pipeline (main)

1. Build & push GHCR
2. `kind-refresh-images.sh --load-only` (deploy öncesi)
3. Apply secrets + kubectl deploy
4. `apply-postgres-migrations.sh`
5. `staging-smoke.sh` + `staging-connect.sh`

## Manuel deploy (image build yok)

```bash
gh workflow run deploy-manual.yml -f environment=staging -f image_tag=latest
```

## Local kind

```bash
kind create cluster --name saassoc
./scripts/k8s-prepare-staging.sh
./scripts/staging-connect.sh
```

| URL | |
|-----|---|
| http://localhost:8080 | Ingress |
| http://127.0.0.1:3002 | Web |
| http://127.0.0.1:8001/health | Agent |

## Wiki senkron

```bash
./scripts/sync-wiki.sh
```

Push sonrası `wiki-sync.yml` otomatik çalışır.
