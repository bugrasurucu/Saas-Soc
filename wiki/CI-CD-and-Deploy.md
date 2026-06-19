# CI/CD and Deploy

GitHub Actions — canonical pipeline.

## Workflow'lar

| Workflow | Tetik | Amaç |
|----------|-------|------|
| `ci.yml` | push/PR `main` | pytest, web build, docker dry-run |
| `cd.yml` | push `main` | GHCR push + K8s deploy (gated) |
| `deploy-manual.yml` | manuel | K8s only (image build yok) |
| `wiki-sync.yml` | push `wiki/**` | Wiki senkron |
| Pages | push `docs/**` | GitHub Pages |

## Images

```
ghcr.io/bugrasurucu/saassoc-agent:latest
ghcr.io/bugrasurucu/saassoc-web:latest
ghcr.io/bugrasurucu/saassoc-worker:latest
```

## Deploy gate

| Variable | Açıklama |
|----------|----------|
| `K8S_DEPLOY_ENABLED` | `true` → CD deploy job |
| `PRODUCTION_DEPLOY_ENABLED` | `false` (kind-only); `true` + cloud `KUBE_CONFIG` for prod |
| `STAGING_SELF_CONTAINED` | `true` → in-cluster DB URL |
| `DEPLOY_RUNNER` | `self-hosted` → kind/Mac deploy (bkz. [[GitHub-Actions-Kind-Runner]]) |

Secret: `KUBE_CONFIG` (base64 kubeconfig) — **cloud cluster veya self-hosted runner** gerekir.

## Manuel deploy

```bash
gh workflow run deploy-manual.yml \
  -f environment=staging \
  -f image_tag=latest
```

## Akış

```
PR → ci.yml
main → cd.yml → build/push GHCR
  → [self-hosted] kind load → deploy → migrations → smoke → port-forward refresh
  → [PRODUCTION_DEPLOY_ENABLED] → production
```

## Wiki senkron

```bash
./scripts/sync-wiki.sh
```

## İlgili

- [[GitHub-Staging]] — kind local
- [[Operator-Checklist]] — secrets & go-live
- [[Production-Deploy]] — prod checklist
- [[GitHub-Setup]] — secrets & PAT
