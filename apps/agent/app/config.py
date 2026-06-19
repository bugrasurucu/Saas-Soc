from __future__ import annotations

"""Application configuration."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+asyncpg://saassoc:saassoc_dev@localhost:5433/saassoc"
    clickhouse_url: str = "http://localhost:8124"
    redis_url: str = "redis://localhost:6380/0"

    anthropic_api_key: str = ""
    triage_model: str = "claude-sonnet-4-20250514"
    enrichment_model: str = "claude-3-5-haiku-20241022"

    virustotal_api_key: str = ""
    abuseipdb_api_key: str = ""

    wazuh_api_url: str = "http://localhost:55000"
    wazuh_api_user: str = ""
    wazuh_api_password: str = ""

    thehive_url: str = ""
    thehive_api_key: str = ""

    jira_url: str = ""
    jira_email: str = ""
    jira_api_token: str = ""

    max_agent_steps: int = 10
    max_mcp_calls_per_investigation: int = 20

    demo_tenant_id: str = "00000000-0000-0000-0000-000000000001"

    # Phase 2 — RabbitMQ (optional; empty = Postgres polling worker in agent)
    rabbitmq_url: str = ""
    investigation_worker_mode: str = "embedded"  # embedded | external

    # Phase 3 — Billing
    billing_enforcement: bool = False
    billing_webhook_secret: str = ""
    stripe_starter_price_id: str = ""
    stripe_pro_price_id: str = ""
    stripe_enterprise_price_id: str = ""

    rules_admin_secret: str = ""

    # Phase 4 — guarded write MCP
    write_mcp_enabled: bool = False
    write_mcp_approval_secret: str = ""

    # Optional service-to-service auth (web → agent)
    agent_api_key: str = ""


settings = Settings()
