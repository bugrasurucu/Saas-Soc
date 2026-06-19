"""Standalone MCP server — Wazuh read-only tools.

Requires Python 3.10+ and: pip install mcp httpx
Run: python server.py
"""

import json
import sys


def get_alert_detail(alert_id: str) -> dict:
    return {"alert_id": alert_id, "status": "open", "source": "wazuh"}


def get_agent_info(agent_id: str) -> dict:
    return {"agent_id": agent_id, "name": "demo-workstation", "status": "active"}


TOOLS = {
    "get_alert_detail": get_alert_detail,
    "get_agent_info": get_agent_info,
}


if __name__ == "__main__":
    try:
        from mcp.server.fastmcp import FastMCP
        mcp = FastMCP("wazuh")

        @mcp.tool()
        def get_alert_detail_tool(alert_id: str) -> dict:
            """Get details for a Wazuh alert by ID."""
            return get_alert_detail(alert_id)

        @mcp.tool()
        def get_agent_info_tool(agent_id: str) -> dict:
            """Get Wazuh agent information by agent ID."""
            return get_agent_info(agent_id)

        mcp.run()
    except ImportError:
        print(json.dumps({"tools": list(TOOLS.keys()), "note": "Install mcp package for full server"}))
