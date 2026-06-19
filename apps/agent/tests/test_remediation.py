from __future__ import annotations

import pytest

from app.mcp_gateway.gateway import mcp_gateway


@pytest.mark.asyncio
async def test_remediation_dry_run_by_default():
    result = await mcp_gateway.call_write_tool(
        "block_ip",
        {"ip": "1.2.3.4"},
        tenant_id="00000000-0000-0000-0000-000000000001",
    )
    assert result["dry_run"] is True
    assert result["would_execute"]["ip"] == "1.2.3.4"
