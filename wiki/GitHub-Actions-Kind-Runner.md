# GitHub Actions + kind Runner

Local `kind` cluster'a GitHub Actions ile deploy.

## Problem

GitHub-hosted runner `127.0.0.1:kind-api` erişemez.

## Çözüm

Aynı Mac'te **self-hosted runner** + `KUBE_CONFIG` secret.

## Adımlar

1. `./scripts/k8s-prepare-staging.sh`
2. `./scripts/staging-smoke.sh` — e2e doğrula
3. `./scripts/install-actions-runner.sh` — runner kur
4. `cd ~/actions-runner-saassoc && ./run.sh` — runner başlat
5. Variables:

```bash
gh variable set DEPLOY_RUNNER --body "self-hosted" --repo bugrasurucu/Saas-Soc
gh variable set K8S_DEPLOY_ENABLED --body "true" --repo bugrasurucu/Saas-Soc
gh variable set STAGING_SELF_CONTAINED --body "true" --repo bugrasurucu/Saas-Soc
```

5. Secret (staging):

```bash
gh secret set KUBE_CONFIG --env staging --body "$(kubectl config view --raw --minify | base64 | tr -d '\n')"
```

6. `main` push → `cd.yml` deploy job self-hosted runner'da çalışır.

## Image refresh

```bash
./scripts/kind-refresh-images.sh
```

## Tam rehber

[docs/how-to/self-hosted-runner-kind.md](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/how-to/self-hosted-runner-kind.md)

Bkz. [[GitHub-Staging]], [[CI-CD-and-Deploy]].
