-- Billing columns for investigation quota (Faz 3)
-- Apply to existing DB: psql $DATABASE_URL -f infra/postgres/migrations/002_billing.sql

ALTER TABLE tenants
    ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
    ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
    ADD COLUMN IF NOT EXISTS stripe_price_id TEXT,
    ADD COLUMN IF NOT EXISTS subscription_status TEXT NOT NULL DEFAULT 'free',
    ADD COLUMN IF NOT EXISTS investigation_quota_monthly INTEGER NOT NULL DEFAULT 100,
    ADD COLUMN IF NOT EXISTS investigations_used_period INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS quota_period_start TIMESTAMPTZ NOT NULL DEFAULT date_trunc('month', NOW()),
    ADD COLUMN IF NOT EXISTS stripe_current_period_end TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
    event_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Demo tenant: generous dev quota
UPDATE tenants
SET investigation_quota_monthly = 10000,
    subscription_status = 'active'
WHERE id = '00000000-0000-0000-0000-000000000001';
