-- Clerk RBAC + onboarding (Faz 2/3)

ALTER TABLE tenants ADD COLUMN IF NOT EXISTS clerk_org_id TEXT UNIQUE;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS siem_type TEXT NOT NULL DEFAULT 'wazuh';

ALTER TABLE users ADD COLUMN IF NOT EXISTS clerk_user_id TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_tenants_clerk_org ON tenants(clerk_org_id);
