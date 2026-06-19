# ADR 0013: GitHub platform as documentation & delivery hub

## Status

Accepted — 2026-06-19

## Context

Saas-Soc is hosted on `bugrasurucu/Saas-Soc`. Operators and Cursor agents need a single place for docs, CI/CD, issues, and deployment gates without external wikis.

## Decision

Use **GitHub-native** features as the platform layer:

| Feature | Purpose |
|---------|-----------|
| **`docs/` + GitHub Pages** | Published documentation (ADRs, how-to, deployment) |
| **GitHub Actions** | CI (`ci.yml`) + CD (`cd.yml`) |
| **Environments** | `staging` / `production` secrets + approval gate |
| **Issues + templates** | Triage workflow |
| **Discussions** | Q&A (enabled) |
| **Wiki** | Operator guide; canonical source `wiki/` in git, synced via `wiki-sync.yml` |
| **SECURITY.md** | Vulnerability reporting |
| **GHCR** | Container images |

Agent/Cursor access via **fine-grained PAT** or **`gh auth login`** scoped to this repo.

## Consequences

- Docs live in git; Pages rebuilds on push to `main`.
- How-to for full permissions: `docs/how-to/github-full-access.md`.

## References

- ADR-0012
- `docs/index.md`
