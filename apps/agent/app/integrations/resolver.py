from __future__ import annotations

"""Resolve per-tenant integration config with global settings fallback."""

import logging
from typing import Any
from uuid import UUID

from sqlalchemy import select

from app.config import settings
from app.db.postgres import Integration, async_session

logger = logging.getLogger(__name__)


async def fetch_integration_config(tenant_id: str, integ_type: str) -> dict[str, Any]:
    try:
        tid = UUID(tenant_id)
    except ValueError:
        logger.warning("Invalid tenant_id for integration lookup: %s", tenant_id)
        return {}

    async with async_session() as session:
        result = await session.execute(
            select(Integration.config)
            .where(
                Integration.tenant_id == tid,
                Integration.type == integ_type,
            )
            .order_by(Integration.updated_at.desc())
            .limit(1)
        )
        row = result.scalar_one_or_none()
        return dict(row) if isinstance(row, dict) else {}


def resolve_wazuh_credentials(tenant_config: dict[str, Any]) -> dict[str, str]:
    api_url = (tenant_config.get("api_url") or settings.wazuh_api_url or "").rstrip("/")
    username = str(tenant_config.get("username") or settings.wazuh_api_user or "")
    password = str(tenant_config.get("password") or settings.wazuh_api_password or "")
    return {"api_url": api_url, "username": username, "password": password}


def resolve_thehive_credentials(tenant_config: dict[str, Any]) -> tuple[str, str]:
    url = (tenant_config.get("url") or settings.thehive_url or "").rstrip("/")
    api_key = str(tenant_config.get("api_key") or settings.thehive_api_key or "")
    return url, api_key


def resolve_jira_credentials(tenant_config: dict[str, Any]) -> tuple[str, str, str, str | None]:
    """Return (base_url, email, api_token, issue_key)."""
    base_url = (tenant_config.get("base_url") or "").rstrip("/")
    email = str(tenant_config.get("email") or settings.jira_email or "")
    api_token = str(tenant_config.get("api_token") or settings.jira_api_token or "")
    issue_key = tenant_config.get("issue_key")

    if not base_url and settings.jira_url:
        if "/browse/" in settings.jira_url:
            base_url = settings.jira_url.rsplit("/browse/", 1)[0]
            if not issue_key:
                issue_key = settings.jira_url.rsplit("/", 1)[-1]
        else:
            base_url = settings.jira_url.rstrip("/")

    if issue_key is not None:
        issue_key = str(issue_key).strip() or None

    return base_url, email, api_token, issue_key
