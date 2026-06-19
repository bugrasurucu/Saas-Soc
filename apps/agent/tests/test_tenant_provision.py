from __future__ import annotations

import pytest

from app.tenants.service import provision_tenant, complete_onboarding


@pytest.mark.asyncio
async def test_provision_and_onboarding_flow():
    result = await provision_tenant(
        clerk_org_id="org_test_flow",
        clerk_user_id="user_test_flow",
        email="flow@example.com",
        name="Flow Org",
        slug="flow-org",
    )
    assert result["tenant_id"]
    assert result["onboarding_completed"] is False

    done = await complete_onboarding(
        result["tenant_id"],
        siem_type="sentinel",
        integrations=[{"type": "wazuh", "config": {"api_url": "http://wazuh"}}],
    )
    assert done["onboarding_completed"] is True
    assert done["siem_type"] == "sentinel"
