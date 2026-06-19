from __future__ import annotations

"""Jira headless integration."""

import logging
from typing import Any

import httpx

from app.integrations.resolver import fetch_integration_config, resolve_jira_credentials

logger = logging.getLogger(__name__)


async def publish_to_jira(report: dict[str, Any], tenant_id: str) -> dict[str, Any]:
    tenant_config = await fetch_integration_config(tenant_id, "jira")
    base_url, email, api_token, issue_key = resolve_jira_credentials(tenant_config)

    if not base_url or not email or not api_token:
        logger.info("Jira not configured for tenant %s — skipping publish", tenant_id)
        return {"status": "skipped", "reason": "not_configured"}

    if not issue_key:
        logger.info("Jira issue_key missing for tenant %s — skipping comment", tenant_id)
        return {"status": "skipped", "reason": "no_issue_key"}

    comment_body = {
        "body": {
            "type": "doc",
            "version": 1,
            "content": [
                {
                    "type": "paragraph",
                    "content": [{"type": "text", "text": report.get("executive_summary", "")}],
                }
            ],
        }
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{base_url}/rest/api/3/issue/{issue_key}/comment",
                json=comment_body,
                auth=(email, api_token),
                headers={"Content-Type": "application/json"},
                timeout=15,
            )
            if resp.status_code in (200, 201):
                return {"status": "published", "comment_id": resp.json().get("id")}
            return {"status": "error", "code": resp.status_code}
    except Exception as e:
        logger.warning("Jira publish failed: %s", e)
        return {"status": "error", "message": str(e)}
