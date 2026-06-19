from __future__ import annotations

"""Jira headless integration."""

import logging
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


async def publish_to_jira(report: dict[str, Any], tenant_id: str) -> dict[str, Any]:
    if not settings.jira_url or not settings.jira_email or not settings.jira_api_token:
        logger.info("Jira not configured — skipping publish")
        return {"status": "skipped", "reason": "not_configured"}

    issue_key = settings.jira_url.split("/")[-1] if "/browse/" in settings.jira_url else None
    if not issue_key:
        logger.info("Jira issue key not in URL — skipping comment")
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
                f"{settings.jira_url.rsplit('/browse/', 1)[0]}/rest/api/3/issue/{issue_key}/comment",
                json=comment_body,
                auth=(settings.jira_email, settings.jira_api_token),
                headers={"Content-Type": "application/json"},
                timeout=15,
            )
            if resp.status_code in (200, 201):
                return {"status": "published", "comment_id": resp.json().get("id")}
            return {"status": "error", "code": resp.status_code}
    except Exception as e:
        logger.warning("Jira publish failed: %s", e)
        return {"status": "error", "message": str(e)}
