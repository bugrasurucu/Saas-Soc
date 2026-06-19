# CI/CD and Deploy

## GitHub Actions

| Workflow | Tetik | Amaç |
|----------|-------|------|
| `ci.yml` | push/PR `main` | pytest, web build |
| `cd.yml` | push `main` | GHCR image push |
| `deploy-manual.yml` | **manuel** | K8s staging deploy |

Pipeline'ı manuel tetiklemek için:

```bash
gh workflow run deploy-manual.yml --repo bugrasurucu/Saas-Soc
```

## Container images

```
ghcr.io/bugrasurucu/saassoc-agent:latest
ghcr.io/bugrasurucu/saassoc-web:latest
ghcr.io/bugrasurucu/saassoc-worker:latest
```

## K8s staging (self-contained)

Staging overlay Postgres + ClickHouse + Redis + RabbitMQ içerir.

```bash
# Cluster hazırlığı (kind örneği)
kind create cluster --name saassoc

# ConfigMap'ler + deploy
./scripts/k8s-prepare-staging.sh
```

`K8S_DEPLOY_ENABLED=true` ve `KUBE_CONFIG` secret'ı ile CD otomatik deploy eder.

## Secrets (GitHub Environments)

`staging` / `production` — bkz. [how-to](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/how-to/github-full-access.md)

## TLS

Production ingress: cert-manager + Let's Encrypt (`infra/k8s/overlays/production/cert-issuer.yaml`)
