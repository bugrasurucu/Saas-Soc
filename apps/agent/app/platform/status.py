from __future__ import annotations

"""Non-secret platform capability flags for operators and smoke tests."""

from typing import Any

from app.config import settings


def get_platform_status() -> dict[str, Any]:
    return {
        "service": "saassoc-agent",
        "version": "0.1.0",
        "capabilities": {
            "anthropic_llm": bool(settings.anthropic_api_key),
            "billing_enforcement": settings.billing_enforcement,
            "write_mcp": settings.write_mcp_enabled,
            "worker_mode": settings.investigation_worker_mode,
            "agent_api_key_required": bool(settings.agent_api_key),
        },
        "global_integrations": {
            "wazuh": bool(settings.wazuh_api_url and settings.wazuh_api_user),
            "thehive": bool(settings.thehive_url and settings.thehive_api_key),
            "jira": bool(settings.jira_email and settings.jira_api_token),
        },
        "notes": {
            "tenant_integrations": "Per-tenant credentials live in Postgres integrations table (ADR-0015).",
            "clerk_stripe": "Configured on web service, not agent.",
        },
    }
