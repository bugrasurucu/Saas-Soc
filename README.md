# Saas-Soc

Autonomous SOC analysis SaaS for MSSPs. White-box AI triage with bounded reasoning, OCSF normalization, and headless TheHive/Jira integration.

## Architecture

- **apps/web** — Next.js MSSP control plane (tenants, ROI metrics, audit explorer)
- **apps/agent** — FastAPI + LangGraph investigation engine
- **mcp/** — Read-only MCP servers (Wazuh, threat-intel, ClickHouse)
- **infra/** — Docker Compose (PostgreSQL, ClickHouse, Vector, Redis)

## Quick Start

```bash
# 1. Copy environment (ports avoid common local conflicts)
cp .env.example .env
cp .env.example apps/agent/.env

# 2. Start infrastructure
docker compose -f infra/docker-compose.yml up -d

# 3. Agent service (local dev — separate terminal)
cd apps/agent && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# 4. Web dashboard
cd apps/web && npm run dev
# After npm run build, or if you see "Internal Server Error" / missing chunk errors:
npm run dev:web:clean
```

Open http://localhost:3000 — control plane at `/dashboard`.

## Troubleshooting

### Web returns `Internal Server Error` (500)

Usually a **stale `.next` cache** after `npm run build` or adding dependencies (Clerk, Stripe). Agent API is often still fine.

```bash
npm run dev:web:clean
```

See [ADR-0007](docs/adr/0007-nextjs-dev-cache.md).

Do **not** run `next dev` and `next build` in parallel on the same checkout.

## Ingest a test alert

From repo root (not `apps/web`):

```bash
chmod +x scripts/ingest-sample-alert.sh
./scripts/ingest-sample-alert.sh
```

Or manually:

```bash
curl -X POST http://localhost:8000/api/v1/alerts/ingest \
  -H "Content-Type: application/json" \
  -d "{\"alert\": $(cat infra/vector/samples/wazuh_alert.json)}"
```

## Run tests

```bash
cd apps/agent && pytest -v
```

## MCP servers (standalone)

```bash
cd mcp/wazuh && python server.py
cd mcp/threat-intel && python server.py
cd mcp/clickhouse-query && python server.py
```

## Documentation

- [Wiki](https://github.com/bugrasurucu/Saas-Soc/wiki) — operator guide (synced from `wiki/`)
- [Docs (GitHub Pages)](https://bugrasurucu.github.io/Saas-Soc/) — ADRs, deployment, how-to
- [CONTEXT.md](CONTEXT.md) — Domain glossary
- [docs/adr/](docs/adr/) — Architecture decision records
- [docs/deployment/github-staging.md](docs/deployment/github-staging.md) — Kind / self-contained staging
- [docs/deployment/production.md](docs/deployment/production.md) — K8s + GitHub Actions CD
- [docs/security/soc2-readiness.md](docs/security/soc2-readiness.md) — SOC 2 preparation checklist

## CI/CD

GitHub Actions on every PR and `main` push:

| Workflow | Purpose |
|----------|---------|
| [ci.yml](.github/workflows/ci.yml) | Agent pytest, web build, Docker dry-run |
| [cd.yml](.github/workflows/cd.yml) | Push images to GHCR → staging → production |
| [wiki-sync.yml](.github/workflows/wiki-sync.yml) | Sync `wiki/` → GitHub Wiki |
| [deploy-manual.yml](.github/workflows/deploy-manual.yml) | Manual K8s deploy (no rebuild) |

Configure GitHub Environments `staging` and `production` with secrets listed in [production.md](docs/deployment/production.md).

**Documentation site:** https://bugrasurucu.github.io/Saas-Soc/ (GitHub Pages from `/docs`)

**Wiki:** https://github.com/bugrasurucu/Saas-Soc/wiki (source: `wiki/`, run `./scripts/sync-wiki.sh`)

**Local K8s staging:** `./scripts/k8s-prepare-staging.sh` then `./scripts/port-forward-staging.sh`

**GitHub setup how-to:** [docs/how-to/github-full-access.md](docs/how-to/github-full-access.md)
