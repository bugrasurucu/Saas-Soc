# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root
- **`docs/adr/`** — read ADRs that touch the area you're about to work in

## File structure

Single-context repo:

```
/
├── CONTEXT.md
├── docs/adr/
└── apps/
```

## Use the glossary's vocabulary

When naming domain concepts, use terms defined in `CONTEXT.md`: alert, investigation, triage, verdict, tenant, OCSF event, audit trail.

## Flag ADR conflicts

If output contradicts an existing ADR, surface it explicitly rather than silently overriding.
