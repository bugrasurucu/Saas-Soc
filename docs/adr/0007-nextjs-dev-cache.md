# ADR 0007: Next.js dev cache hygiene

## Status

Accepted — 2026-06-19

## Context

The web app (`apps/web`) returned **HTTP 500 Internal Server Error** on all routes (`/`, `/dashboard`, `/dashboard/billing`) while the agent API remained healthy (`/health` → 200).

Investigation showed:

1. **Agent and Postgres were fine** — errors isolated to Next.js.
2. **Stale `.next` webpack chunks** — e.g. `Cannot find module './948.js'` or silent 500 after running `npm run build` then `npm run dev` without clearing cache.
3. **Clerk middleware** was not the cause when keys are unset (dev passthrough works).

This is a known Next.js 14 dev/prod artifact mismatch, amplified by rapid feature work (Stripe, Clerk, landing rewrites) that triggers frequent rebuilds.

## Decision

### Immediate remediation

```bash
cd apps/web && npm run dev:clean
# or from repo root:
npm run dev:web:clean
```

### Permanent conventions

| Practice | Rationale |
|----------|-----------|
| Add `dev:clean` and `clean` npm scripts | One-command recovery without tribal knowledge |
| Run `build` and `dev` **sequentially**, not in parallel | Avoids chunk hash races |
| After major dependency adds (`@clerk/nextjs`, `stripe`), prefer `dev:clean` | Forces fresh webpack graph |
| Production uses `next start` after `next build` — never mix with `next dev` on same `.next` | Separate artifacts |

### Clerk configuration guard (already implemented)

Middleware enables Clerk **only when both** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are set. Partial config must not half-enable auth (would cause opaque 500s).

### Not chosen

- **Turbopack** (`next dev --turbo`) — deferred; evaluate when Next 15+ migration planned.
- **Deleting `.next` on every `predev`** — rejected; adds ~5–10s cold start every session.

## Consequences

- Developers recover from 500s with `npm run dev:web:clean`.
- CI continues to use `npm run build` only (Jenkinsfile unchanged).
- No runtime architecture change — operational DX only.

## References

- ADR-0006 phased roadmap
- `README.md` troubleshooting section
