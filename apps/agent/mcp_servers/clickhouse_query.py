from __future__ import annotations

"""ClickHouse query MCP — tenant-scoped, allowlisted queries only."""

from app.db.clickhouse import clickhouse_client


ALLOWED_QUERIES = {"query_related_events", "query_by_hash"}


async def handle_tool(tool: str, params: dict, tenant_id: str = "") -> dict:
    if tool not in ALLOWED_QUERIES:
        raise ValueError(f"Query not in allowlist: {tool}")

    if tool == "query_related_events":
        src_ip = params.get("src_ip")
        events = clickhouse_client.query_ocsf_events(
            tenant_id=tenant_id,
            limit=params.get("limit", 20),
            src_ip=src_ip,
        )
        return {"events": events, "count": len(events)}

    if tool == "query_by_hash":
        events = clickhouse_client.query_ocsf_events(tenant_id=tenant_id, limit=50)
        file_hash = params.get("hash", "")
        matched = [e for e in events if e.get("file_hash") == file_hash]
        return {"events": matched, "count": len(matched)}

    raise ValueError(f"Unknown clickhouse tool: {tool}")
