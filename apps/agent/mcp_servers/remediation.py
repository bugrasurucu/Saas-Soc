from __future__ import annotations

"""Guarded remediation MCP handlers — dry-run by default."""

from app.config import settings


async def handle_tool(
    tool: str,
    params: dict,
    *,
    approval_token: str | None = None,
) -> dict:
    dry_run = not settings.write_mcp_enabled
    approved = (
        settings.write_mcp_enabled
        and settings.write_mcp_approval_secret
        and approval_token == settings.write_mcp_approval_secret
    )

    if tool == "block_ip":
        ip = params.get("ip", "")
        action = {"action": "block_ip", "ip": ip, "duration_hours": params.get("duration_hours", 24)}
        if dry_run or not approved:
            return {
                "dry_run": True,
                "would_execute": action,
                "message": "Set WRITE_MCP_ENABLED=true and provide approval_token to execute",
            }
        return {"dry_run": False, "executed": action, "status": "blocked"}

    if tool == "disable_user":
        username = params.get("username", "")
        action = {"action": "disable_user", "username": username}
        if dry_run or not approved:
            return {
                "dry_run": True,
                "would_execute": action,
                "message": "Set WRITE_MCP_ENABLED=true and provide approval_token to execute",
            }
        return {"dry_run": False, "executed": action, "status": "disabled"}

    raise ValueError(f"Unknown remediation tool: {tool}")
