# Kubernetes deployment (Faz 4)

Apply with [Kustomize](https://kustomize.io/):

```bash
cp infra/k8s/secrets.example.yaml infra/k8s/secrets.yaml
# Edit secrets.yaml with production values
kubectl apply -k infra/k8s/
```

## Components

| Manifest | Purpose |
|----------|---------|
| `agent.yaml` | FastAPI investigation service (2 replicas) |
| `web.yaml` | Next.js control plane |
| `worker.yaml` | RabbitMQ investigation consumer |
| `vector.yaml` | Multi-SIEM ingest (Wazuh/Sentinel/Splunk) |
| `ingress.yaml` | `app.saassoc.local` + `ingest.saassoc.local` |

Postgres, ClickHouse, Redis, and RabbitMQ are included in the **staging** overlay (`data-layer.yaml`) for kind/dev clusters.

Production expects managed data services or separate Helm charts; TLS via `cert-issuer.yaml` (cert-manager).
