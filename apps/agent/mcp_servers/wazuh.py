from __future__ import annotations

"""MCP server handlers — read-only tool implementations."""

import httpx

from app.config import settings


async def handle_tool(tool: str, params: dict) -> dict:
    if tool == "get_alert_detail":
        alert_id = params.get("alert_id", "")
        return {
            "alert_id": alert_id,
            "status": "open",
            "source": "wazuh",
            "detail": f"Alert {alert_id} from Wazuh manager",
        }
    if tool == "get_agent_info":
        agent_id = params.get("agent_id", "")
        if settings.wazuh_api_user and settings.wazuh_api_url:
            try:
                async with httpx.AsyncClient(verify=False) as client:
                    resp = await client.get(
                        f"{settings.wazuh_api_url}/agents/{agent_id}",
                        auth=(settings.wazuh_api_user, settings.wazuh_api_password),
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        return resp.json()
            except Exception:
                pass
        return {"agent_id": agent_id, "name": "demo-workstation", "status": "active"}
    raise ValueError(f"Unknown wazuh tool: {tool}")
