# SIEM Ingest

Vector ile multi-SIEM ingest (ADR-0011).

## Endpoint'ler

| Kaynak | Vector port | Path (local) | Body |
|--------|-------------|---------------|------|
| Wazuh | 9001 | `/alerts` | JSON + `tenant_id` |
| Sentinel | 9002 | `/alerts` | JSON + `tenant_id` |
| Splunk | 9003 | `/alerts` | JSON + `tenant_id` |

Docker Compose:

```bash
docker compose -f infra/docker-compose.yml up -d vector
```

## Örnek ingest

```bash
curl -X POST http://localhost:9001/alerts \
  -H "Content-Type: application/json" \
  -d '{"tenant_id":"00000000-0000-0000-0000-000000000001","rule":{"level":10},"data":{}}'
```

## OCSF transform

Vector `to_ocsf` remap:

- `tenant_id` zorunlu (yoksa default dev tenant)
- `class_uid`, `severity_id`, `time`, `raw_json`

ClickHouse tablo: `saassoc.ocsf_events`

## K8s ingress

Staging host: `staging.ingest.saassoc.io` → vector port 9001.

Production: `ingest.saassoc.io` alt path'ler (`/wazuh`, `/sentinel`, `/splunk`).

## Direct API (alternatif)

SIEM Vector bypass:

```bash
curl -X POST http://localhost:8000/api/v1/alerts/ingest \
  -H "Content-Type: application/json" \
  -d '{"alert": {...}, "tenant_id": "..."}'
```

## Sample

```bash
./scripts/ingest-sample-alert.sh
```

Config: `infra/vector/vector.toml`
