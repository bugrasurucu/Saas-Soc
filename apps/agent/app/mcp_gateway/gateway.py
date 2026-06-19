from __future__ import annotations

"""Central MCP gateway with rate limiting, validation, and audit logging."""

import json
import logging
import re
import time
from typing import Any
from uuid import UUID

from app.config import settings
from app.db.clickhouse import clickhouse_client

logger = logging.getLogger(__name__)

INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(previous|all)\s+instructions", re.I),
    re.compile(r"system\s*:\s*", re.I),
    re.compile(r"<\s*script", re.I),
    re.compile(r";\s*DROP\s+TABLE", re.I),
    re.compile(r"UNION\s+SELECT", re.I),
]

ALLOWED_TOOLS: dict[str, list[str]] = {
    "wazuh": ["get_alert_detail", "get_agent_info"],
    "threat-intel": ["lookup_ip_reputation", "lookup_file_hash"],
    "clickhouse-query": ["query_related_events", "query_by_hash"],
}

WRITE_TOOLS: dict[str, list[str]] = {
    "remediation": ["block_ip", "disable_user"],
}


class MCPGateway:
    def __init__(self) -> None:
        self._call_counts: dict[str, int] = {}

    def _validate_input(self, params: dict[str, Any]) -> None:
        serialized = json.dumps(params)
        for pattern in INJECTION_PATTERNS:
            if pattern.search(serialized):
                raise ValueError(f"Blocked potential injection pattern: {pattern.pattern}")

    def _check_rate_limit(self, investigation_id: str) -> None:
        count = self._call_counts.get(investigation_id, 0)
        if count >= settings.max_mcp_calls_per_investigation:
            raise ValueError(
                f"MCP rate limit exceeded ({settings.max_mcp_calls_per_investigation} calls/investigation)"
            )
        self._call_counts[investigation_id] = count + 1

    async def call_tool(
        self,
        server: str,
        tool: str,
        params: dict[str, Any],
        tenant_id: str,
        investigation_id: UUID,
    ) -> dict[str, Any]:
        self._check_rate_limit(str(investigation_id))
        self._validate_input(params)

        if server not in ALLOWED_TOOLS:
            raise ValueError(f"Unknown MCP server: {server}")
        if tool not in ALLOWED_TOOLS[server]:
            raise ValueError(f"Tool {tool} not allowed on server {server}")

        start = time.monotonic()
        success = True
        result: dict[str, Any] = {}

        try:
            if server == "wazuh":
                from app.integrations.resolver import fetch_integration_config, resolve_wazuh_credentials
                from mcp_servers.wazuh import handle_tool

                tenant_config = await fetch_integration_config(tenant_id, "wazuh")
                wazuh_credentials = resolve_wazuh_credentials(tenant_config)
                result = await handle_tool(tool, params, wazuh_cfg=wazuh_credentials)
            elif server == "threat-intel":
                from mcp_servers.threat_intel import handle_tool
                result = await handle_tool(tool, params)
            elif server == "clickhouse-query":
                from mcp_servers.clickhouse_query import handle_tool
                result = await handle_tool(tool, params, tenant_id=tenant_id)
            else:
                raise ValueError(f"No handler for server: {server}")
        except Exception as e:
            success = False
            result = {"error": str(e)}
            logger.exception("MCP call failed: %s/%s", server, tool)

        duration_ms = int((time.monotonic() - start) * 1000)
        try:
            clickhouse_client.insert_mcp_audit(
                tenant_id=tenant_id,
                investigation_id=investigation_id,
                server_name=server,
                tool_name=tool,
                input_params=json.dumps(params)[:1000],
                output_summary=json.dumps(result)[:1000],
                duration_ms=duration_ms,
                success=success,
            )
        except Exception:
            pass

        return result

    async def call_write_tool(
        self,
        tool: str,
        params: dict[str, Any],
        *,
        tenant_id: str,
        approval_token: str | None = None,
        investigation_id: UUID | None = None,
    ) -> dict[str, Any]:
        """Execute a guarded write tool (remediation). Logged to MCP audit."""
        self._validate_input(params)
        server = "remediation"
        if tool not in WRITE_TOOLS.get(server, []):
            raise ValueError(f"Write tool not allowed: {tool}")

        start = time.monotonic()
        success = True
        inv_id = investigation_id or UUID(int=0)

        try:
            from mcp_servers.remediation import handle_tool

            result = await handle_tool(tool, params, approval_token=approval_token)
        except Exception as e:
            success = False
            result = {"error": str(e)}
            logger.exception("Write MCP call failed: %s", tool)

        duration_ms = int((time.monotonic() - start) * 1000)
        try:
            clickhouse_client.insert_mcp_audit(
                tenant_id=tenant_id,
                investigation_id=inv_id,
                server_name=server,
                tool_name=tool,
                input_params=json.dumps(params)[:1000],
                output_summary=json.dumps(result)[:1000],
                duration_ms=duration_ms,
                success=success,
            )
        except Exception:
            pass

        return result

    def reset_investigation(self, investigation_id: str) -> None:
        self._call_counts.pop(investigation_id, None)


mcp_gateway = MCPGateway()
