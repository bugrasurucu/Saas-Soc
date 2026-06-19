# Self-hosted runner + local kind (GitHub Actions deploy)

GitHub-hosted runners **cannot** reach `kind` on your Mac (`127.0.0.1`). To deploy staging from `cd.yml` to a local cluster, use a **self-hosted runner** on the same machine as `kind`.

## 1. kind cluster

```bash
kind create cluster --name saassoc
./scripts/k8s-prepare-staging.sh
./scripts/staging-smoke.sh
```

## 2. Register self-hosted runner

Repo → **Settings** → **Actions** → **Runners** → **New self-hosted runner** → macOS.

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
# GitHub'dan verilen curl | tar ve ./config.sh komutlarını çalıştır
./config.sh --url https://github.com/bugrasurucu/Saas-Soc --token <TOKEN>
./run.sh
```

Runner'ı arka planda tut (launchd veya `tmux`).

## 3. GitHub repo variables

```bash
gh variable set DEPLOY_RUNNER --body "self-hosted" --repo bugrasurucu/Saas-Soc
gh variable set K8S_DEPLOY_ENABLED --body "true" --repo bugrasurucu/Saas-Soc
gh variable set STAGING_SELF_CONTAINED --body "true" --repo bugrasurucu/Saas-Soc
```

## 4. Staging secret: KUBE_CONFIG

Runner ile **aynı makinede**:

```bash
kubectl config use-context kind-saassoc
gh secret set KUBE_CONFIG --env staging --repo bugrasurucu/Saas-Soc \
  --body "$(kubectl config view --raw --minify | base64 | tr -d '\n')"
```

## 5. Deploy

`main` push → `cd.yml` build (ubuntu) → deploy job (**self-hosted**) → `kubectl apply`.

Manuel:

```bash
gh workflow run deploy-manual.yml -f environment=staging -f image_tag=latest
```

## 6. GHCR pull on kind (private images)

Self-hosted runner build sonrası kind node GHCR'dan çekemeyebilir:

```bash
./scripts/kind-refresh-images.sh
```

## Güvenlik

- Self-hosted runner sadece güvendiğin makinede çalıştır
- `KUBE_CONFIG` staging secret'ı kind admin erişimi verir
- Production için cloud cluster + ayrı runner önerilir

## Alternatif

Cloud K8s (GKE/EKS/k3s) + GitHub-hosted runner + public/managed GHCR — bkz. [production.md](production.md).
