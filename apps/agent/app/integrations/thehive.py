from __future__ import annotations

"""TheHive headless integration."""

import logging
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


async def publish_to_thehive(report: dict[str, Any], tenant_id: str) -> dict[str, Any]:
    if not settings.thehive_url or not settings.thehive_api_key:
        logger.info("TheHive not configured — skipping publish")
        return {"status": "skipped", "reason": "not_configured"}

    payload = {
        "title": f"[AI Triage] {report.get('verdict', 'unknown')} — {report.get('alert_id', '')}",
        "description": report.get("markdown", ""),
        "severity": 2 if report.get("verdict") == "true_positive" else 1,
        "tags": report.get("mitre_mapping", []) + [report.get("verdict", "")],
        "source": "saassoc-agent",
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{settings.thehive_url}/api/case",
                json=payload,
                headers={"Authorization": f"Bearer {settings.thehive_api_key}"},
                timeout=15,
            )
            if resp.status_code in (200, 201):
                return {"status": "published", "thehive_id": resp.json().get("_id")}
            return {"status": "error", "code": resp.status_code, "body": resp.text[:200]}
    except Exception as e:
        logger.warning("TheHive publish failed: %s", e)
        return {"status": "error", "message": str(e)}
