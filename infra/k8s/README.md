# Kubernetes deployment (Faz 4–5)

Apply with [Kustomize](https://kustomize.io/):

```bash
cp infra/k8s/secrets.example.yaml infra/k8s/secrets.yaml
# Edit secrets.yaml with production values
kubectl apply -k infra/k8s/
```

## Components

| Manifest | Purpose |
|----------|---------|
| `agent.yaml` | FastAPI investigation service |
| `web.yaml` | Next.js control plane |
| `worker.yaml` | RabbitMQ investigation consumer |
| `vector.yaml` | Multi-SIEM ingest (Wazuh/Sentinel/Splunk) |
| `ingress.yaml` | `app.saassoc.local` + `ingest.saassoc.local` |

## Overlays

| Overlay | Namespace | Data layer |
|---------|-----------|------------|
| `overlays/staging` | `saassoc-staging` | Self-contained (`data-layer.yaml`) for kind |
| `overlays/production` | `saassoc-prod` | External managed DB (secrets) |

Staging CD: image load before deploy, Postgres migrations, smoke test — see `docs/deployment/github-staging.md`.

Production gated by `PRODUCTION_DEPLOY_ENABLED` (ADR-0012).
