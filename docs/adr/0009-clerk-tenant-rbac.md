# ADR 0009: Clerk Organizations → tenant RBAC

## Status

Accepted — implemented 2026-06-19

## Context

Faz 2 requires binding authenticated users to `tenants` for billing, investigations, and integrations. Options: Auth0, Clerk, custom JWT.

## Decision

- **Clerk Organizations** map 1:1 to `tenants.clerk_org_id`.
- Personal accounts (no org) use `clerk_user_id` as synthetic org key.
- **Agent** owns tenant provisioning via `POST /api/v1/tenants/provision` (idempotent upsert).
- **Web** resolves tenant in server components via `getTenantContext()`; passes `tenant_id` to agent calls.
- **Drizzle** on web for read-only tenant/user lookups (no dual-write).
- **Dev passthrough:** when Clerk keys unset, demo tenant `00000000-…0001` is used.

## Consequences

- Agent API remains open in dev; production should set `AGENT_API_KEY` and restrict network.
- Per-tenant Vector routing uses `tenant_id` in ingest payload (see ADR-0011).
