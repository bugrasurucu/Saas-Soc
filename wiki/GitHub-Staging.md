# GitHub Staging

Self-contained K8s staging overlay (kind + self-hosted runner).

## İçerik

Namespace `saassoc-staging`:

- **Data:** Postgres, ClickHouse, Redis, RabbitMQ (`data-layer.yaml`)
- **App:** agent, web, worker, vector
- **Ingress:** nginx

## Hızlı deploy (kind)

```bash
kind create cluster --name saassoc
./scripts/k8s-prepare-staging.sh   # .env yükleme — localhost URL secret'ı bozar
```

## Erişim

```bash
./scripts/port-forward-staging.sh   # terminal açık kalsın (önerilen)
# veya
./scripts/staging-connect.sh        # arka plan; deploy sonrası yeniden çalıştır
```

| URL | Açıklama |
|-----|----------|
| http://localhost:8080/sign-in | Clerk giriş (ingress) |
| http://localhost:8080/dashboard | Dashboard (auth gerekli) |
| http://127.0.0.1:3002/sign-in | Web doğrudan |
| http://127.0.0.1:8001/health | Agent health |

**Not:** Port-forward pod restart / Docker sleep sonrası ölür → `connection refused` normal; script'i tekrar çalıştır.

`staging.app.saassoc.io:8080` için `/etc/hosts` gerekir — bkz. `./scripts/local-staging-access.sh`.

## CD build secret'ları

`build-and-push` job **`environment: staging`** kullanır — `NEXT_PUBLIC_CLERK_*` / Stripe publishable key'ler **staging environment** secret'larından image'a gömülür (repo-level secret yetmez).

## CD deploy sıkışırsa

1. Self-hosted runner online mı: `./scripts/start-actions-runner.sh`
2. Runner durumu: `gh api repos/bugrasurucu/Saas-Soc/actions/runners`
3. Local fallback (image + migration):

```bash
./scripts/staging-local-deploy.sh
./scripts/port-forward-staging.sh
```

Deploy job `queued` kalıyorsa stuck run'ı cancel edip CD'yi yeniden tetikle.

## GitHub variables

| Variable | Değer |
|----------|-------|
| `STAGING_SELF_CONTAINED` | `true` |
| `K8S_DEPLOY_ENABLED` | `true` |
| `DEPLOY_RUNNER` | `self-hosted` |
| `PRODUCTION_DEPLOY_ENABLED` | `false` (production hazır olunca `true`) |

## CD akışı (main push)

1. GHCR image build + push
2. **kind load** (deploy öncesi — ImagePullBackOff önler)
3. Secret apply + kubectl deploy
4. Postgres migrations (`apply-postgres-migrations.sh`)
5. Staging smoke + port-forward refresh

## Operatör araçları

```bash
./scripts/staging-smoke.sh
./scripts/apply-postgres-migrations.sh
./scripts/kind-refresh-images.sh
./scripts/gh-staging-secrets-status.sh
```

Secret listesi: [[Operator-Checklist]]

## Init SQL + migrations

- Yeni cluster: `infra/postgres/init.sql` (ConfigMap)
- Mevcut PVC: `infra/postgres/migrations/*.sql` via CD veya `./scripts/apply-postgres-migrations.sh`

## Ingress host'lar

| Host | Servis |
|------|--------|
| `localhost` | web + `/api/agent` |
| `staging.app.saassoc.io` | web (+ `/etc/hosts`) |
| `staging.ingest.saassoc.io` | vector :9001 |

Overlay: `infra/k8s/overlays/staging/`
