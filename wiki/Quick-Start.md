# Quick Start

## Gereksinimler

- Docker Desktop
- Node.js 20+
- Python 3.12+

## 1. Ortam

```bash
cp .env.example .env
cp .env.example apps/agent/.env
```

## 2. Altyapı

```bash
docker compose -f infra/docker-compose.yml up -d
```

## 3. Agent

```bash
cd apps/agent && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 4. Web

```bash
npm run dev:web:clean
```

→ http://localhost:3000/dashboard

## Test alert

```bash
./scripts/ingest-sample-alert.sh
```

## Sorun giderme

500 hatası → `npm run dev:web:clean` (stale `.next` cache)
