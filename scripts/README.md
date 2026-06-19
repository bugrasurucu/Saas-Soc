# Scripts

| Script | Açıklama |
|--------|----------|
| `dev-up.sh` | Docker Compose altyapısını başlat |
| `ingest-sample-alert.sh` | Örnek Wazuh alert ingest |
| `k8s-prepare-staging.sh` | kind self-contained staging deploy |
| `kind-refresh-images.sh` | GHCR/local image → kind load |
| `staging-smoke.sh` | E2E: health + ingest + investigation |
| `port-forward-staging.sh` | Ingress :8080 + web :3002 + agent :8001 (foreground) |
| `staging-connect.sh` | Aynı port-forward'lar arka planda (idempotent) |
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
./scripts/staging-smoke.sh
./scripts/staging-connect.sh    # background
# veya ./scripts/port-forward-staging.sh   # foreground
```

**GitHub Actions → kind:**
```bash
./scripts/install-actions-runner.sh
# runner başlat, sonra gh variable/secret (bkz. docs/how-to/self-hosted-runner-kind.md)
```
