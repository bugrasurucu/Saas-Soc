# Scripts

| Script | Açıklama |
|--------|----------|
| `dev-up.sh` | Docker Compose altyapısını başlat |
| `ingest-sample-alert.sh` | Örnek Wazuh alert ingest |
| `k8s-prepare-staging.sh` | kind self-contained staging deploy |
| `kind-refresh-images.sh` | GHCR/local image → kind load (`--load-only` CD için) |
| `docker-ghcr-auth.sh` | GHCR login (keychain sorunu olmadan) |
| `apply-postgres-migrations.sh` | Mevcut staging PVC'ye migration uygula |
| `staging-smoke.sh` | E2E: health + platform status + ingest + investigation |
| `check-staging-config.sh` | Local + K8s secret doluluk raporu |
| `gh-staging-secrets-status.sh` | GitHub staging environment secret listesi |
| `port-forward-staging.sh` | Ingress :8080 + web :3002 + agent :8001 (foreground) |
| `staging-connect.sh` | Aynı port-forward'lar arka planda (idempotent) |
| `staging-local-deploy.sh` | CD offline iken GHCR image + migration (local kind) |
| `staging-sync-secrets.sh` | `.env` → K8s `saassoc-secrets` (CD apply-secrets fallback) |
| `start-actions-runner.sh` | Self-hosted runner'ı başlat (CD deploy için) |
| `staging-disconnect.sh` | `staging-connect.sh` process'lerini durdur |
| `local-staging-access.sh` | Pod durumu + erişim notları |
| `sync-wiki.sh` | `wiki/` → GitHub Wiki |
| `install-actions-runner.sh` | Self-hosted runner kurulumu |

## Tipik akışlar

**Local geliştirme:**
```bash
./scripts/dev-up.sh
npm run dev:web:clean
```

**kind staging:**
```bash
./scripts/k8s-prepare-staging.sh
./scripts/staging-connect.sh
./scripts/staging-smoke.sh
```

**CD sonrası / image güncelleme:**
```bash
IMAGE_TAG=$(git rev-parse HEAD) ./scripts/kind-refresh-images.sh
./scripts/apply-postgres-migrations.sh
```

**Secret hazırlığı (operatör):**
```bash
./scripts/gh-staging-secrets-status.sh
./scripts/check-staging-config.sh
```

**GitHub Actions → kind:**
```bash
./scripts/install-actions-runner.sh
```

Bkz. [[Operator-Checklist]] (wiki) ve `docs/runbooks/operator-checklist.md`.
