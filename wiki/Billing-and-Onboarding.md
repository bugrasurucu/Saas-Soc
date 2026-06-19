# Billing and Onboarding

Stripe subscription + investigation quota (Faz 3).

## Planlar

| Plan | Quota (varsayılan) |
|------|-------------------|
| free | 100 investigation / ay |
| starter | Stripe price ID |
| pro | Stripe price ID |
| enterprise | Stripe price ID |

## Env

```bash
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
BILLING_WEBHOOK_SECRET=shared-agent-secret
STRIPE_STARTER_PRICE_ID=price_...
STRIPE_PRO_PRICE_ID=price_...
BILLING_ENFORCEMENT=false   # local dev
```

Production: `BILLING_ENFORCEMENT=true`

## Webhook akışı

1. Stripe → web webhook route
2. Web → agent `POST /api/v1/billing/sync`
3. Agent `tenants` subscription alanlarını günceller

## API

```bash
GET  /api/v1/billing?tenant_id=...
POST /api/v1/billing/sync
```

## Quota enforcement

Investigation başlamadan önce:

- `investigations_used_period` vs `investigation_quota_monthly`
- Aşımda job reddedilir veya `needs_review` fallback

## Onboarding wizard

Route: `/onboarding`

Adımlar:

1. Org / tenant bilgisi
2. SIEM seçimi (`wazuh` | `sentinel` | `splunk`)
3. TheHive / Jira credentials
4. Stripe Checkout (opsiyonel upgrade)

Tamamlanınca `onboarding_completed=true`.

## Dashboard

Billing portal: Stripe Customer Portal entegrasyonu (web).
