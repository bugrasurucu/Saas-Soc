# ADR 0012: Production deployment — GitHub Actions + K8s + managed data

## Status

Accepted — 2026-06-19

## Context

Saas-Soc is on GitHub (`bugrasurucu/Saas-Soc`). Local dev uses Docker Compose; Faz 4 added K8s manifests. We need a production topology and CI/CD without operating Postgres/ClickHouse inside the app cluster at scale.

## Decision

### Environment tiers

| Environment | Purpose | Deploy trigger | Namespace |
|-------------|---------|----------------|-----------|
| **dev** | Local Compose | manual | — |
| **staging** | Pre-prod integration | push to `main` (auto) | `saassoc-staging` |
| **production** | Customer traffic | `main` after staging + manual approval | `saassoc-prod` |

### Runtime topology (staging + prod)

```
                    ┌─────────────────────────────────────┐
  Internet          │  Ingress (TLS, cert-manager)        │
       │            │  app.saassoc.io → web               │
       └──────────►│  ingest.saassoc.io → vector         │
                    └──────────┬──────────────────────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         ▼                     ▼                     ▼
    ┌─────────┐          ┌──────────┐         ┌──────────┐
    │  web    │─────────►│  agent   │◄────────│  worker  │
    │ (Next)  │          │ (FastAPI)│         │(RabbitMQ)│
    └─────────┘          └────┬─────┘         └──────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
      Managed PostgreSQL  Managed ClickHouse  RabbitMQ
      (tenant metadata)   (OCSF + audit)      (jobs)
```

- **Stateless app tier** in Kubernetes (web, agent, worker, vector).
- **Managed data tier** outside the cluster (RDS/Cloud SQL, ClickHouse Cloud, CloudAMQP or self-hosted RabbitMQ).
- **Redis** optional in prod (caching only); job queue = RabbitMQ + Postgres fallback.

### CI/CD — GitHub Actions (primary)

| Workflow | Trigger | Actions |
|----------|---------|---------|
| `ci.yml` | PR + push `main` | Agent pytest, worker smoke, web build |
| `cd.yml` | push `main` | Build/push GHCR images → deploy staging → deploy prod (gated) |

Jenkinsfile retained for on-prem CI; GitHub Actions is canonical for this repo.

### Container registry

`ghcr.io/bugrasurucu/saassoc-{agent,web,worker}:${{ github.sha }}`

### Secrets & config

- **GitHub Environments** `staging` / `production` with required reviewers on production.
- Secrets: `KUBE_CONFIG`, `DATABASE_URL`, `CLICKHOUSE_URL`, `CLERK_*`, `STRIPE_*`, `AGENT_API_KEY`, `ANTHROPIC_API_KEY`.
- K8s `saassoc-secrets` created from GitHub Actions at deploy time (not committed).

### Production hardening checklist

- [ ] `BILLING_ENFORCEMENT=true`
- [ ] `AGENT_API_KEY` set; agent not public
- [ ] `WRITE_MCP_ENABLED=false` until runbook approved
- [ ] `RULES_ADMIN_SECRET` for YAML writes
- [ ] Clerk production keys + custom domain
- [ ] Stripe live mode + webhook signing secret
- [ ] NetworkPolicy: agent only reachable from web namespace

## Consequences

- First deploy requires a K8s cluster + kubeconfig secret in GitHub.
- Vector ConfigMap must be applied per environment (ClickHouse endpoint differs).
- Web image uses Next.js `standalone` output for smaller prod containers.

## References

- `infra/k8s/overlays/`
- `.github/workflows/`
- `docs/deployment/production.md`
