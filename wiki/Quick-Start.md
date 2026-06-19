# Quick Start

5 dakikada local stack.

## Gereksinimler

- Docker Desktop
- Node.js 20+
- Python 3.12+

## Adımlar

```bash
git clone https://github.com/bugrasurucu/Saas-Soc.git
cd Saas-Soc

cp .env.example .env
cp .env.example apps/agent/.env

docker compose -f infra/docker-compose.yml up -d
```

**Agent** (ayrı terminal):

```bash
cd apps/agent
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Web**:

```bash
npm run dev:web:clean
```

→ http://localhost:3000/dashboard

## Test alert

```bash
./scripts/ingest-sample-alert.sh
```

## Phase 2 (opsiyonel)

RabbitMQ + external worker:

```bash
docker compose -f infra/docker-compose.yml --profile phase2 up -d
# apps/agent/.env → INVESTIGATION_WORKER_MODE=external
```

## Sonraki adımlar

- [[Local-Development]] — Clerk, Stripe, MCP
- [[Troubleshooting]] — 500, port çakışması
- [[API-Reference]] — ingest ve investigations
