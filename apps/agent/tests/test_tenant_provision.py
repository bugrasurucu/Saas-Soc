from __future__ import annotations

import uuid

import pytest

from app.tenants.service import provision_tenant, complete_onboarding


@pytest.mark.asyncio
async def test_provision_and_onboarding_flow():
    suffix = uuid.uuid4().hex[:8]
    result = await provision_tenant(
        clerk_org_id=f"org_test_flow_{suffix}",
        clerk_user_id=f"user_test_flow_{suffix}",
        email=f"flow-{suffix}@example.com",
        name="Flow Org",
        slug=f"flow-org-{suffix}",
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
