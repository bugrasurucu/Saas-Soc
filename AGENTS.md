# Saas-Soc — Agent Instructions

Autonomous SOC analysis platform for MSSPs. Hybrid architecture: Next.js control plane + Python/LangGraph agent service.

## Agent skills

### Issue tracker

Issues live as local markdown under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles with default label strings. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `CONTEXT.md` at repo root and `docs/adr/` for architectural decisions. See `docs/agents/domain.md`.

## Repository layout

```
apps/web/     — Next.js MSSP control panel
apps/agent/   — FastAPI + LangGraph investigation engine
mcp/          — Read-only MCP servers (Wazuh, threat-intel, ClickHouse)
infra/        — Docker Compose (ClickHouse, PostgreSQL, Vector, Redis)
packages/shared/ — Shared types and API contracts
```

## Development

```bash
# Start infrastructure
docker compose -f infra/docker-compose.yml up -d

# Agent service
cd apps/agent && uvicorn app.main:app --reload

# Web dashboard
cd apps/web && npm run dev
```
