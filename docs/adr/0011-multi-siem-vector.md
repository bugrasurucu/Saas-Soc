# ADR 0011: Multi-SIEM Vector ingest (Wazuh, Sentinel, Splunk)

## Status

Accepted — implemented 2026-06-19

## Context

Faz 4 requires Sentinel and Splunk alongside Wazuh. All sources must normalize to OCSF before ClickHouse.

## Decision

- Single `vector.toml` with three HTTP sources:
  - Wazuh `:9001/alerts`
  - Sentinel `:9002/alerts`
  - Splunk `:9003/alerts`
- Per-SIEM VRL remap transforms → shared ClickHouse sink.
- `tenant_id` from JSON body field (fallback: demo tenant UUID).
- Sample payloads under `infra/vector/samples/`.

## Consequences

- MSSPs send `tenant_id` in ingest body for isolation.
- K8s Vector DaemonSet mounts same config (see `infra/k8s/`).
