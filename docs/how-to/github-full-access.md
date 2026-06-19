# How to grant full GitHub access (Saas-Soc)

Bu rehber, **Cursor agent**, **GitHub Actions CD**, ve **otomasyon** için repoda tam yetki vermenin adımlarını anlatır.

Repo: **https://github.com/bugrasurucu/Saas-Soc**

---

## 1. GitHub CLI (önerilen — zaten kurulu)

Terminalde bir kez giriş yap:

```bash
brew install gh   # yoksa
gh auth login
```

Seçenekler:
- **GitHub.com**
- **HTTPS**
- **Login with browser** (veya token)

Gerekli scope'lar (classic token için):
- `repo` (tam repo erişimi)
- `workflow` (Actions düzenleme)
- `write:packages` (GHCR image push)
- `read:org` (org repo varsa)

Doğrula:

```bash
gh auth status
gh repo view bugrasurucu/Saas-Soc
```

---

## 2. Fine-grained Personal Access Token (Cursor / harici araçlar)

1. GitHub → **Settings** → **Developer settings** → **Fine-grained tokens** → **Generate**
2. **Repository access:** Only `Saas-Soc`
3. **Permissions** (hepsini Read and write yap):

| Permission | Neden |
|------------|--------|
| Actions | Workflow çalıştırma / düzenleme |
| Administration | Environments, branch protection, Pages |
| Contents | Commit, push, branch |
| Issues | Issue/PR yönetimi |
| Pull requests | PR oluşturma |
| Workflows | `.github/workflows` yazma |
| Packages | `ghcr.io` container push |

4. Token'ı Cursor'da veya `GH_TOKEN` env olarak kullan:

```bash
export GH_TOKEN=ghp_xxxx
gh auth login --with-token <<< "$GH_TOKEN"
```

---

## 3. Classic PAT (alternatif)

**Settings → Developer settings → Personal access tokens → Tokens (classic)**

İşaretle:
- [x] `repo`
- [x] `workflow`
- [x] `write:packages`
- [x] `delete:packages` (opsiyonel)
- [x] `admin:repo_hook`

---

## 4. GitHub Environments (CD için zorunlu)

**Repo → Settings → Environments**

### `staging`
- Secrets ekle (aşağıdaki tablo)
- Deployment branches: `main` only

### `production`
- Aynı secrets (prod değerleriyle)
- **Required reviewers:** GitHub Pro/Team gerekir; free planda kapalı bırak veya CD'yi `workflow_dispatch` ile manuel çalıştır
- **Wait timer:** isteğe bağlı 5 dk

### Environment secrets tablosu

| Secret | Örnek |
|--------|--------|
| `KUBE_CONFIG` | `cat ~/.kube/config \| base64` |
| `DATABASE_URL` | `postgresql+asyncpg://...` |
| `CLICKHOUSE_URL` | `http://clickhouse:8123` |
| `RABBITMQ_URL` | `amqp://user:pass@host:5672/` |
| `ANTHROPIC_API_KEY` | `sk-ant-...` |
| `CLERK_SECRET_KEY` | `sk_live_...` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_...` |
| `STRIPE_SECRET_KEY` | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` |
| `BILLING_WEBHOOK_SECRET` | güçlü random string |
| `AGENT_API_KEY` | güçlü random string |

Repository-level secret olarak da eklenebilir; environment önceliklidir.

---

## 5. GitHub özelliklerini açma

### Dokümantasyon (GitHub Pages)

Docs `docs/` klasöründen yayınlanır:

```bash
# CLI ile (admin yetkisi gerekir)
gh api repos/bugrasurucu/Saas-Soc/pages -X POST \
  -f build_type=legacy \
  -f 'source[branch]=main' \
  -f 'source[path]=/docs'
```

Veya UI: **Settings → Pages → Build from branch → main → /docs**

Site: **https://bugrasurucu.github.io/Saas-Soc/**

### Wiki
Zaten açık. Wiki ana sayfasını `docs/index.md` ile senkron tut.

### Discussions
```bash
gh api repos/bugrasurucu/Saas-Soc -X PATCH -f has_discussions=true
```

### Issues & Projects
- Issues: açık
- Projects: Kanban için **Projects → New project**

### Branch protection (`main`)
**Settings → Branches → Add rule:**
- Require PR before merging (opsiyonel solo dev için kapalı bırakılabilir)
- Require status checks: `Agent tests`, `Web build`
- Require `production` environment approval for CD (environment seviyesinde)

---

## 6. Container registry (GHCR)

CD workflow `GITHUB_TOKEN` ile push eder. Paketleri public yapmak için:

**GitHub → Packages → saassoc-agent → Package settings → Change visibility**

Veya repo `Settings → Actions → General`:
- **Workflow permissions:** Read and write
- **Allow GitHub Actions to create and approve pull requests:** ON

---

## 7. Cursor agent için pratik akış

1. Repo clone: `git clone https://github.com/bugrasurucu/Saas-Soc.git`
2. `gh auth login` (bu makinede)
3. Cursor'da proje klasörünü aç
4. Agent'a şunu söyleyebilirsin:
   - *"PR aç, CI'ı izle, staging deploy et, issue oluştur"*

Agent şunları yapabilir (token yetkisiyle):
- `git push`, `gh pr create`, `gh workflow run`
- `gh secret set`, `gh api` ile environment yönetimi
- Issue/label/milestone

---

## 8. Hızlı doğrulama checklist

```bash
# Repo admin misin?
gh api repos/bugrasurucu/Saas-Soc --jq .permissions

# Actions çalışıyor mu?
gh run list --repo bugrasurucu/Saas-Soc

# Pages
gh api repos/bugrasurucu/Saas-Soc/pages

# Environments
gh api repos/bugrasurucu/Saas-Soc/environments
```

---

## 9. Güvenlik notları

- `.env` dosyalarını **asla** commit etme (`.gitignore` korumalı)
- Production secrets sadece **Environment** seviyesinde
- `AGENT_API_KEY` ve `RULES_ADMIN_SECRET` prod'da zorunlu
- Fine-grained token'ı sadece bu repo ile sınırla

---

## İlgili dokümanlar

- [Production deployment](../deployment/production.md)
- [ADR-0012 Production architecture](../adr/0012-production-deployment.md)
