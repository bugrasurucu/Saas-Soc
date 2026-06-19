from __future__ import annotations

import pytest
from unittest.mock import patch
import uuid

from app.billing.service import PLAN_QUOTAS, quota_for_price_id, sync_stripe_billing
from app.config import settings


class TestQuotaMapping:
    def test_starter_quota(self):
        with patch.object(settings, "stripe_starter_price_id", "price_starter"):
            assert quota_for_price_id("price_starter") == PLAN_QUOTAS["starter"]

    def test_unknown_price_default(self):
        assert quota_for_price_id("price_unknown") == 500


@pytest.mark.asyncio
async def test_sync_idempotent():
    event_id = f"evt_test_{uuid.uuid4().hex}"
    payload = {
        "event_id": event_id,
        "event_type": "customer.subscription.updated",
        "tenant_id": settings.demo_tenant_id,
        "stripe_customer_id": "cus_test",
        "stripe_subscription_id": "sub_test",
        "stripe_price_id": "price_starter",
        "subscription_status": "active",
        "current_period_end": 1893456000,
    }
    with patch.object(settings, "stripe_starter_price_id", "price_starter"):
        first = await sync_stripe_billing(payload)
        second = await sync_stripe_billing(payload)
    assert first["status"] == "ok"
    assert second["status"] == "duplicate"
