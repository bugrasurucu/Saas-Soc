# ADR-001: ClickHouse for analytics, PostgreSQL for metadata

## Status
Accepted

## Context
Security telemetry requires sub-second analytical queries at high volume. Tenant/user/auth data requires ACID transactions.

## Decision
- ClickHouse stores OCSF events, agent audit trails, and LLM usage metrics
- PostgreSQL stores tenants, users, integrations, and investigation job queue

## Consequences
- Two databases to operate; clear separation of concerns
- ClickHouse queries always scoped by tenant_id
