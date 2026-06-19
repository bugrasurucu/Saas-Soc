# ADR-003: Read-only MCP servers for MVP

## Status
Accepted

## Context
MCP servers with write access (EDR block, user disable) create prompt injection blast radius.

## Decision
MVP MCP servers are read-only: Wazuh API, threat intel, ClickHouse OCSF queries. Central gateway enforces rate limits and audit logging.

## Consequences
- Remediation deferred to Phase 2 with human-in-the-loop
- Lower security risk for pilot MSSP deployments
