# ADR 0010: Guarded write MCP (remediation)

## Status

Accepted — implemented 2026-06-19

## Context

Faz 4 requires remediation actions (block IP, disable account). Write tools increase blast radius and require human-in-the-loop (HITL) controls per ADR-0003 deferral.

## Decision

- New `remediation` MCP server with **dry-run by default**.
- `WRITE_MCP_ENABLED=false` (default) — tools return `{ dry_run: true, would_execute: … }`.
- When enabled, actions require `approval_token` matching `WRITE_MCP_APPROVAL_SECRET`.
- Gateway allowlist separates read vs write servers; write calls logged to `mcp_audit_log`.
- No automatic invocation from investigation graph in MVP — ops/API only.

## Consequences

- Safe demo and SOC2 path: enable writes only after runbook + approval workflow.
- Future: queue approved actions via RabbitMQ remediation topic.
