#!/usr/bin/env bash
# One-shot local dev stack: compose + hints for agent/web.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  cp .env.example .env
  cp .env.example apps/agent/.env
  echo "Created .env from .env.example"
fi

docker compose -f infra/docker-compose.yml up -d

echo ""
echo "Infrastructure up. Next terminals:"
echo "  Agent: cd apps/agent && source .venv/bin/activate 2>/dev/null; uvicorn app.main:app --reload"
echo "  Web:   npm run dev:web:clean"
echo ""
echo "Test: ./scripts/ingest-sample-alert.sh"
docker compose -f infra/docker-compose.yml ps
