-- Per-tenant bounded rules (ADR-0014)

CREATE TABLE IF NOT EXISTS tenant_rules (
    tenant_id UUID PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    rules_yaml TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
