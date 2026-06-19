# Kubernetes

Kustomize manifests — `infra/k8s/`.

## Yapı

```
infra/k8s/
├── agent.yaml, web.yaml, worker.yaml, vector.yaml, ingress.yaml
├── overlays/
│   ├── staging/     # + data-layer (Postgres, CH, Redis, RMQ)
│   └── production/  # + cert-issuer, 3 replicas
```

## Bileşenler

| Manifest | Replicas (base) | Port |
|----------|-----------------|------|
| agent | 2 (staging: 1) | 8000 |
| web | 2 (staging: 1) | 3000→80 |
| worker | 1 | — |
| vector | 1 | 9001-9003 |

## Secrets

Runtime: `saassoc-secrets` (kubectl create veya CD workflow).

Örnek: `infra/k8s/secrets.example.yaml`

## Apply

```bash
# Staging (self-contained)
./scripts/k8s-prepare-staging.sh

# Production (managed DB)
kubectl apply -k infra/k8s/overlays/production
```

Kustomize parent path kısıtı:

```bash
kubectl kustomize overlays/staging --load-restrictor LoadRestrictionsNone | kubectl apply -f -
```

## Image pull

Base manifest: `imagePullPolicy: IfNotPresent` (kind local load için).

GHCR tag: `ghcr.io/bugrasurucu/saassoc-*`

## Ingress

| Overlay | Class | Hosts |
|---------|-------|-------|
| staging | nginx | `staging.app.saassoc.io` |
| production | nginx + TLS | `app.saassoc.io` |

## Vector config

Staging ConfigMap: ClickHouse `http://clickhouse:8123`

## Health

```bash
kubectl -n saassoc-staging get pods
kubectl -n saassoc-staging logs deployment/agent --tail=20
```

Bkz. [[GitHub-Staging]], [[Production-Deploy]].
