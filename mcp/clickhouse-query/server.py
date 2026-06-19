"""Standalone MCP server — ClickHouse OCSF query tools."""

import json
import os


def query_related_events(tenant_id: str, src_ip: str = "", limit: int = 20) -> dict:
    import clickhouse_connect
    url = os.environ.get("CLICKHOUSE_URL", "http://localhost:8123")
    host = url.replace("http://", "").replace("https://", "")
    hostname, _, port = host.partition(":")
    client = clickhouse_connect.get_client(
        host=hostname or "localhost",
        port=int(port or 8123),
        database="saassoc",
    )
    query = """
        SELECT message, src_ip, severity_id, time
        FROM ocsf_events WHERE tenant_id = {tenant_id:String}
    """
    params = {"tenant_id": tenant_id, "limit": limit}
    if src_ip:
        query += " AND src_ip = {src_ip:String}"
        params["src_ip"] = src_ip
    query += " ORDER BY time DESC LIMIT {limit:UInt32}"
    result = client.query(query, parameters=params)
    events = [dict(zip(result.column_names, row)) for row in result.result_rows]
    return {"events": events, "count": len(events)}


if __name__ == "__main__":
    try:
        from mcp.server.fastmcp import FastMCP
        mcp = FastMCP("clickhouse-query")

        @mcp.tool()
        def query_related_events_tool(tenant_id: str, src_ip: str = "", limit: int = 20) -> dict:
            """Query OCSF events for a tenant."""
            return query_related_events(tenant_id, src_ip, limit)

        mcp.run()
    except ImportError:
        print(json.dumps({"tools": ["query_related_events"]}))
