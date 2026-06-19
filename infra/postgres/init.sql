-- PostgreSQL schema for tenant metadata and investigation queue

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    clerk_org_id TEXT UNIQUE,
    onboarding_completed BOOLEAN NOT NULL DEFAULT false,
    siem_type TEXT NOT NULL DEFAULT 'wazuh',
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    stripe_price_id TEXT,
    subscription_status TEXT NOT NULL DEFAULT 'free',
    investigation_quota_monthly INTEGER NOT NULL DEFAULT 100,
    investigations_used_period INTEGER NOT NULL DEFAULT 0,
    quota_period_start TIMESTAMPTZ NOT NULL DEFAULT date_trunc('month', NOW()),
    stripe_current_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stripe_webhook_events (
    event_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    role TEXT NOT NULL DEFAULT 'admin',
    clerk_user_id TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(tenant_id, email)
);

CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('wazuh', 'thehive', 'jira')),
    config JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(tenant_id, type)
);

CREATE TYPE investigation_status AS ENUM (
    'pending', 'running', 'completed', 'failed'
);

CREATE TYPE verdict_type AS ENUM (
    'false_positive', 'true_positive', 'needs_review'
);

CREATE TABLE investigation_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    alert_id TEXT NOT NULL,
    ocsf_event_id TEXT,
    status investigation_status NOT NULL DEFAULT 'pending',
    verdict verdict_type,
    report JSONB,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE INDEX idx_investigation_jobs_status ON investigation_jobs(status) WHERE status = 'pending';
CREATE INDEX idx_investigation_jobs_tenant ON investigation_jobs(tenant_id);

CREATE TABLE tenant_rules (
    tenant_id UUID PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    rules_yaml TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed demo tenant
INSERT INTO tenants (id, name, slug, subscription_status, investigation_quota_monthly, onboarding_completed) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Demo MSSP', 'demo-mssp', 'active', 10000, true);

INSERT INTO users (tenant_id, email, name, role) VALUES
    ('00000000-0000-0000-0000-000000000001', 'admin@demo.local', 'Demo Admin', 'admin');
