# ADR-002: LangGraph Python agent service, Next.js control plane

## Status
Accepted

## Context
LangGraph SOC examples and MCP tooling are Python-native. MSSP admin UI needs modern React/Next.js stack.

## Decision
Hybrid monorepo: `apps/agent` (FastAPI + LangGraph) and `apps/web` (Next.js 14 App Router).

## Consequences
- OpenAPI contract between services via `packages/shared`
- Separate deployment units (Railway/Fly for agent, Vercel for web)
