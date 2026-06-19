# Production deployment guide

## Prerequisites

1. Kubernetes cluster (GKE, EKS, AKS, or k3s)
2. `kubectl` configured locally
3. Managed PostgreSQL + ClickHouse (+ RabbitMQ for external worker mode)
4. GitHub repo secrets configured (see below)

## GitHub Environments

Create **staging** and **production** under Settings → Environments.

### Required secrets (both environments)

| Secret | Description |
|--------|-------------|
| `KUBE_CONFIG` | Base64-encoded kubeconfig for the target cluster |
| `DATABASE_URL` | `postgresql+asyncpg://...` for agent |
| `CLICKHOUSE_URL` | `http://clickhouse-host:8123` |
| `RABBITMQ_URL` | `amqp://user:pass@host:5672/` |
| `ANTHROPIC_API_KEY` | LLM triage (optional) |
| `CLERK_SECRET_KEY` | Auth |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Build-time / runtime for web |
| `STRIPE_SECRET_KEY` | Billing |
| `STRIPE_WEBHOOK_SECRET` | Webhook verification |
| `BILLING_WEBHOOK_SECRET` | Agent billing sync |
| `AGENT_API_KEY` | Service-to-service auth |

Enable **required reviewers** on the `production` environment for manual CD gate.

## Manual first deploy

```bash
# Build images locally (or wait for CD workflow)
docker build -t ghcr.io/bugrasurucu/saassoc-agent:latest apps/agent
docker build -f apps/web/Dockerfile -t ghcr.io/bugrasurucu/saassoc-web:latest .
docker build -f apps/worker/Dockerfile -t ghcr.io/bugrasurucu/saassoc-worker:latest .

# Staging
kubectl apply -k infra/k8s/overlays/staging

# Production (after validation)
kubectl apply -k infra/k8s/overlays/production
```

## CI/CD flow

```
PR → ci.yml (tests + build)
main → cd.yml → GHCR push → staging deploy → [approval] → production deploy
```

## DNS

| Host | Service |
|------|---------|
| `app.yourdomain.com` | web |
| `ingest.yourdomain.com` | vector (9001/9002/9003 paths) |

Update `infra/k8s/overlays/production/ingress-patch.yaml` with your domain.

## Rollback

```bash
kubectl rollout undo deployment/agent -n saassoc-prod
kubectl rollout undo deployment/web -n saassoc-prod
```

Or redeploy a previous image tag:

```bash
kubectl set image deployment/agent agent=ghcr.io/bugrasurucu/saassoc-agent:<sha> -n saassoc-prod
```
