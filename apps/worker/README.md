# Phase 2 worker — RabbitMQ investigation consumers

Planned consumers (Faz 2):

- `investigation_consumer` — dequeue `investigation.requested`, run `run_investigation`
- `enrichment_consumer` — optional async MCP enrichment batch jobs

Run locally (after `docker compose --profile phase2 up -d`):

```bash
export DATABASE_URL=postgresql+asyncpg://saassoc:saassoc_dev@localhost:5433/saassoc
export CLICKHOUSE_URL=http://localhost:8124
export RABBITMQ_URL=amqp://saassoc:saassoc_dev@localhost:5673/
cd apps/worker && pip install -r requirements.txt
PYTHONPATH=../agent python -m worker.main
```

Agent with external worker:

```bash
INVESTIGATION_WORKER_MODE=external RABBITMQ_URL=amqp://... uvicorn app.main:app --reload
```

Until Faz 2, investigations run inline via FastAPI `alert_listener` and Redis.
