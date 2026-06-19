from __future__ import annotations

"""MCP server handlers — read-only tool implementations."""

import httpx

from app.config import settings


def _wazuh_cfg(wazuh_cfg: dict[str, str] | None) -> dict[str, str]:
    cfg = wazuh_cfg or {}
    return {
        "api_url": (cfg.get("api_url") or settings.wazuh_api_url or "").rstrip("/"),
        "username": cfg.get("username") or settings.wazuh_api_user or "",
        "password": cfg.get("password") or settings.wazuh_api_password or "",
    }


async def handle_tool(
    tool: str,
    params: dict,
    *,
    wazuh_cfg: dict[str, str] | None = None,
) -> dict:
    cfg = _wazuh_cfg(wazuh_cfg)

    if tool == "get_alert_detail":
        alert_id = params.get("alert_id", "")
        if cfg["username"] and cfg["api_url"]:
            try:
                async with httpx.AsyncClient(verify=False) as client:
                    resp = await client.get(
                        f"{cfg['api_url']}/alerts",
                        params={"alert_ids": alert_id, "limit": 1},
                        auth=(cfg["username"], cfg["password"]),
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        items = data.get("data", {}).get("affected_items") or data.get("data", {}).get("items")
                        if items:
                            return {"alert_id": alert_id, "source": "wazuh", "detail": items[0]}
            except Exception:
                pass
        return {
            "alert_id": alert_id,
            "status": "open",
            "source": "wazuh",
            "detail": f"Alert {alert_id} from Wazuh manager",
        }

    if tool == "get_agent_info":
        agent_id = params.get("agent_id", "")
        if cfg["username"] and cfg["api_url"]:
            try:
                async with httpx.AsyncClient(verify=False) as client:
                    resp = await client.get(
                        f"{cfg['api_url']}/agents/{agent_id}",
                        auth=(cfg["username"], cfg["password"]),
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        return resp.json()
            except Exception:
                pass
        return {"agent_id": agent_id, "name": "demo-workstation", "status": "active"}

    raise ValueError(f"Unknown wazuh tool: {tool}")
