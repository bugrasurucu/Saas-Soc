# Production Deploy

Production checklist (ADR-0012).

## Önkoşullar

1. Kubernetes cluster (GKE, EKS, AKS, k3s)
2. Managed **PostgreSQL**, **ClickHouse**, **RabbitMQ**
3. DNS + TLS (cert-manager)
4. GitHub `production` environment secrets

## Secrets

| Secret | Açıklama |
|--------|----------|
| `KUBE_CONFIG` | Base64 kubeconfig |
| `DATABASE_URL` | `postgresql+asyncpg://...` |
| `CLICKHOUSE_URL` | `http://clickhouse:8123` |
| `RABBITMQ_URL` | `amqp://...` |
| `CLERK_SECRET_KEY` | Auth |
| `STRIPE_SECRET_KEY` | Billing |
| `AGENT_API_KEY` | API auth |
| `BILLING_WEBHOOK_SECRET` | Billing sync |
| `ANTHROPIC_API_KEY` | LLM (opsiyonel) |

Build-time: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`

## Overlay

```bash
kubectl apply -k infra/k8s/overlays/production
```

- 3 replica agent/web
- TLS: `cert-issuer.yaml` (Let's Encrypt)
- Hosts: `app.saassoc.io`, `ingest.saassoc.io`

## cert-manager

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.14.5/cert-manager.yaml
kubectl apply -k infra/k8s/overlays/production  # includes ClusterIssuer
```

## CD flow

```
main push → GHCR → staging → [production approval] → prod deploy
```

`K8S_DEPLOY_ENABLED=true` + `KUBE_CONFIG` gerekli.

## DNS

| Host | Backend |
|------|---------|
| `app.saassoc.io` | web:80 |
| `ingest.saassoc.io` | vector 9001/9002/9003 |

## İzleme

- Agent `/health`, `/api/v1/metrics`
- ClickHouse audit trail
- K8s rollout: `kubectl -n saassoc-prod rollout status deployment/agent`

Bkz. [[Kubernetes]], [[CI-CD-and-Deploy]].
