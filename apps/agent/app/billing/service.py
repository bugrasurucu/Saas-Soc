from __future__ import annotations

"""Investigation quota and Stripe billing sync."""

import logging
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db.postgres import StripeWebhookEvent, Tenant, async_session

logger = logging.getLogger(__name__)

PLAN_QUOTAS: dict[str, int] = {
    "starter": 500,
    "pro": 5000,
    "enterprise": 50000,
}


def quota_for_price_id(price_id: str | None) -> int:
    if not price_id:
        return 100
    if price_id == settings.stripe_starter_price_id:
        return PLAN_QUOTAS["starter"]
    if price_id == settings.stripe_pro_price_id:
        return PLAN_QUOTAS["pro"]
    if price_id == settings.stripe_enterprise_price_id:
        return PLAN_QUOTAS["enterprise"]
    return 500


async def get_tenant(session: AsyncSession, tenant_id: str | UUID) -> Tenant | None:
    tid = UUID(str(tenant_id)) if not isinstance(tenant_id, UUID) else tenant_id
    result = await session.execute(select(Tenant).where(Tenant.id == tid))
    return result.scalar_one_or_none()


def _maybe_reset_period(tenant: Tenant) -> None:
    now = datetime.now(timezone.utc)
    if tenant.stripe_current_period_end and now >= tenant.stripe_current_period_end:
        tenant.investigations_used_period = 0
        tenant.quota_period_start = now


async def check_investigation_quota(tenant_id: str) -> None:
    if not settings.billing_enforcement:
        return

    async with async_session() as session:
        tenant = await get_tenant(session, tenant_id)
        if not tenant:
            raise HTTPException(404, "Tenant not found")

        _maybe_reset_period(tenant)
        if tenant.investigations_used_period >= tenant.investigation_quota_monthly:
            raise HTTPException(
                402,
                detail={
                    "error": "investigation_quota_exceeded",
                    "used": tenant.investigations_used_period,
                    "quota": tenant.investigation_quota_monthly,
                    "message": "Monthly investigation quota exceeded. Upgrade your plan.",
                },
            )
        await session.commit()


async def increment_investigation_usage(tenant_id: str) -> None:
    async with async_session() as session:
        tenant = await get_tenant(session, tenant_id)
        if not tenant:
            return
        _maybe_reset_period(tenant)
        tenant.investigations_used_period += 1
        await session.commit()


async def get_billing_summary(tenant_id: str) -> dict[str, Any]:
    async with async_session() as session:
        tenant = await get_tenant(session, tenant_id)
        if not tenant:
            raise HTTPException(404, "Tenant not found")
        _maybe_reset_period(tenant)
        await session.commit()
        remaining = max(0, tenant.investigation_quota_monthly - tenant.investigations_used_period)
        return {
            "tenant_id": str(tenant.id),
            "subscription_status": tenant.subscription_status,
            "investigation_quota_monthly": tenant.investigation_quota_monthly,
            "investigations_used_period": tenant.investigations_used_period,
            "investigations_remaining": remaining,
            "quota_period_start": tenant.quota_period_start.isoformat() if tenant.quota_period_start else None,
            "stripe_current_period_end": (
                tenant.stripe_current_period_end.isoformat() if tenant.stripe_current_period_end else None
            ),
            "stripe_customer_id": tenant.stripe_customer_id,
            "stripe_subscription_id": tenant.stripe_subscription_id,
            "stripe_price_id": tenant.stripe_price_id,
            "billing_enforcement": settings.billing_enforcement,
        }


async def sync_stripe_billing(payload: dict[str, Any]) -> dict[str, Any]:
    """Idempotent Stripe event sync from web webhook."""
    event_id = payload.get("event_id", "")
    event_type = payload.get("event_type", "")
    tenant_id = payload.get("tenant_id")
    if not event_id or not tenant_id:
        raise HTTPException(400, "event_id and tenant_id required")

    async with async_session() as session:
        existing = await session.execute(
            select(StripeWebhookEvent).where(StripeWebhookEvent.event_id == event_id)
        )
        if existing.scalar_one_or_none():
            return {"status": "duplicate", "event_id": event_id}

        tenant = await get_tenant(session, tenant_id)
        if not tenant:
            raise HTTPException(404, "Tenant not found")

        if event_type in ("checkout.session.completed", "customer.subscription.created", "customer.subscription.updated"):
            price_id = payload.get("stripe_price_id")
            tenant.stripe_customer_id = payload.get("stripe_customer_id") or tenant.stripe_customer_id
            tenant.stripe_subscription_id = payload.get("stripe_subscription_id") or tenant.stripe_subscription_id
            tenant.stripe_price_id = price_id or tenant.stripe_price_id
            tenant.subscription_status = payload.get("subscription_status", "active")
            tenant.investigation_quota_monthly = quota_for_price_id(tenant.stripe_price_id)
            if payload.get("current_period_end"):
                tenant.stripe_current_period_end = datetime.fromtimestamp(
                    int(payload["current_period_end"]), tz=timezone.utc
                )

        elif event_type == "invoice.paid":
            tenant.investigations_used_period = 0
            tenant.quota_period_start = datetime.now(timezone.utc)
            if payload.get("current_period_end"):
                tenant.stripe_current_period_end = datetime.fromtimestamp(
                    int(payload["current_period_end"]), tz=timezone.utc
                )

        elif event_type in ("customer.subscription.deleted", "customer.subscription.paused"):
            tenant.subscription_status = "canceled"
            tenant.stripe_subscription_id = None
            tenant.investigation_quota_monthly = 100

        session.add(StripeWebhookEvent(event_id=event_id, event_type=event_type))
        await session.commit()

        logger.info("Synced Stripe event %s for tenant %s", event_id, tenant_id)
        return {"status": "ok", "event_id": event_id, "tenant_id": tenant_id}
