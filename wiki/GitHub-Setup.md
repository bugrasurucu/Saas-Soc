# GitHub Setup

Repo admin rehberi — CI/CD, Pages, secrets.

Repo: https://github.com/bugrasurucu/Saas-Soc

## gh CLI

```bash
brew install gh
gh auth login
gh auth status
```

Gerekli scope'lar (classic PAT):

- `repo`, `workflow`, `write:packages`

## Environments

Settings → Environments:

| Env | Amaç |
|-----|------|
| `staging` | Otomatik deploy hedefi |
| `production` | Onaylı prod deploy |

## Variables

| Variable | Önerilen |
|----------|----------|
| `K8S_DEPLOY_ENABLED` | `false` (cluster yokken) |
| `STAGING_SELF_CONTAINED` | `true` (staging data-layer) |

## Secrets (staging + production)

`DATABASE_URL`, `CLICKHOUSE_URL`, `RABBITMQ_URL`, `AGENT_API_KEY`, `BILLING_WEBHOOK_SECRET`, `CLERK_SECRET_KEY`, `STRIPE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `KUBE_CONFIG`

## Pages

Kaynak: `docs/` branch `main` → https://bugrasurucu.github.io/Saas-Soc/

## Wiki

Kaynak: `wiki/` → `wiki-sync.yml` veya `./scripts/sync-wiki.sh`

İlk sayfa bir kez Wiki UI'dan oluşturulmalı.

## GHCR

Images private repo ile private kalır. Kind/local için:

```bash
docker build ... && kind load docker-image ...
```

## Discussions & güvenlik

- `SECURITY.md`, issue templates, Dependabot aktif
- `.github/CODEOWNERS`, PR template

Detay: [github-full-access.md](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/how-to/github-full-access.md)
