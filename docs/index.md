# Saas-Soc Documentation

Autonomous MSSP SOC platform — architecture, deployment, and operations.

## Start here

| Guide | Audience |
|-------|----------|
| [Quick start](../README.md) | Developers (local Compose) |
| [Wiki](https://github.com/bugrasurucu/Saas-Soc/wiki) | Operators — full guide (`wiki/` in repo) |
| [GitHub full access setup](how-to/github-full-access.md) | Repo admin — CI/CD, Pages, agent permissions |
| [Production deployment](deployment/production.md) | DevOps — K8s + secrets |
| [GitHub staging deploy](deployment/github-staging.md) | Self-contained K8s staging |
| [Data flow architecture](architecture/data-flow.md) | Architects |

## Architecture Decision Records (ADR)

| ADR | Topic |
|-----|--------|
| [0001](adr/0001-clickhouse-postgres-split.md) | ClickHouse + Postgres split |
| [0002](adr/0002-hybrid-python-nextjs.md) | Hybrid Python + Next.js |
| [0003](adr/0003-readonly-mcp-mvp.md) | Read-only MCP MVP |
| [0004](adr/0004-wazuh-first-siem.md) | Wazuh-first SIEM |
| [0005](adr/0005-bounded-reasoning.md) | Bounded reasoning |
| [0006](adr/0006-phased-roadmap.md) | Phased roadmap (Faz 0–4) |
| [0007](adr/0007-nextjs-dev-cache.md) | Next.js dev cache |
| [0008](adr/0008-rules-designer.md) | Rules designer |
| [0009](adr/0009-clerk-tenant-rbac.md) | Clerk → tenant RBAC |
| [0010](adr/0010-write-mcp-guarded.md) | Guarded write MCP |
| [0011](adr/0011-multi-siem-vector.md) | Multi-SIEM Vector |
| [0012](adr/0012-production-deployment.md) | Production + GitHub Actions |
| [0013](adr/0013-github-platform.md) | GitHub platform (Pages, Environments) |

## How-to

- **[GitHub full access setup](how-to/github-full-access.md)** — PAT, environments, agent permissions
- **[Self-hosted runner + kind](how-to/self-hosted-runner-kind.md)** — GitHub Actions → local cluster

## Security & compliance

- [SOC 2 readiness checklist](security/soc2-readiness.md)

## Agent / issue tracker

- [Domain glossary](agents/domain.md)
- [Issue tracker](agents/issue-tracker.md)
- [Triage labels](agents/triage-labels.md)

---

Published via [GitHub Pages](https://bugrasurucu.github.io/Saas-Soc/) from the `docs/` folder on `main`.
