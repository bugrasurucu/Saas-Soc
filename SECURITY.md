# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| `main` branch | Yes |

## Reporting a vulnerability

**Do not** open public issues for security vulnerabilities.

Email: **bugrasurucu42@gmail.com**

Include:
- Description and impact
- Steps to reproduce
- Affected component (web, agent, vector, MCP)

We aim to respond within **72 hours**.

## Scope

In scope:
- Saas-Soc application code in this repository
- Authentication / tenant isolation bypass
- Unauthenticated write MCP execution
- Secrets exposure in CI or defaults

Out of scope:
- Third-party services (Clerk, Stripe, Wazuh) — report to vendor
- Social engineering
