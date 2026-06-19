# Saas-Soc

Autonomous SOC analysis SaaS for MSSPs. White-box AI triage with bounded reasoning, OCSF normalization, and headless TheHive/Jira integration.

**Roadmap:** Faz 0–5 code-complete (ADR-0016). Remaining: operator secrets + production cutover.

## Architecture

| Component | Role |
|-----------|------|
| **apps/web** | Next.js MSSP control plane (tenants, ROI metrics, audit explorer) |
| **apps/agent** | FastAPI investigation engine (sequential pipeline) |
| **apps/worker** | RabbitMQ investigation consumer (external mode) |
| **mcp/** | Read-only MCP servers (Wazuh, threat-intel, ClickHouse) |
| **infra/** | Docker Compose + K8s Kustomize (staging/production) |

## Quick Start

```bash
cp .env.example .env
cp .env.example apps/agent/.env

docker compose -f infra/docker-compose.yml up -d

cd apps/agent && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && uvicorn app.main:app --reload

cd apps/web && npm run dev
# Stale cache: npm run dev:web:clean
```

Open http://localhost:3000 — control plane at `/dashboard`.

## Kind staging (local)

```bash
./scripts/k8s-prepare-staging.sh
./scripts/staging-connect.sh
# → http://localhost:8080
./scripts/staging-smoke.sh
```

## Ingest a test alert

```bash
./scripts/ingest-sample-alert.sh
```

## Run tests

```bash
cd apps/agent && pytest -v
```

## Operator checklist (secrets & production)

```bash
./scripts/gh-staging-secrets-status.sh
./scripts/check-staging-config.sh
```

See [docs/runbooks/operator-checklist.md](docs/runbooks/operator-checklist.md).

## Documentation

- [Wiki](https://github.com/bugrasurucu/Saas-Soc/wiki) — operator guide (`wiki/`)
- [Docs (GitHub Pages)](https://bugrasurucu.github.io/Saas-Soc/) — ADRs, deployment
- [docs/adr/](docs/adr/) — Architecture decision records (0001–0016)
- [CONTEXT.md](CONTEXT.md) — Domain glossary

## CI/CD

| Workflow | Purpose |
|----------|---------|
| [ci.yml](.github/workflows/ci.yml) | Agent pytest, web build |
| [cd.yml](.github/workflows/cd.yml) | GHCR → kind staging (smoke) → production (gated) |
| [wiki-sync.yml](.github/workflows/wiki-sync.yml) | `wiki/` → GitHub Wiki |
| [deploy-manual.yml](.github/workflows/deploy-manual.yml) | Manual K8s deploy |

**Local staging:** `./scripts/staging-connect.sh` · **Scripts index:** [scripts/README.md](scripts/README.md)
