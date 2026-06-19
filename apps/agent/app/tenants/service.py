from __future__ import annotations

"""Tenant provisioning and Clerk org binding."""

import re
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.postgres import Tenant, async_session

_SLUG_RE = re.compile(r"[^a-z0-9-]+")


def _slugify(name: str, fallback: str) -> str:
    base = _SLUG_RE.sub("-", name.lower().strip())[:48].strip("-") or fallback
    return base


async def provision_tenant(
    *,
    clerk_org_id: str,
    clerk_user_id: str,
    email: str,
    name: str,
    slug: str | None = None,
) -> dict[str, Any]:
    """Idempotent upsert: one tenant per Clerk org (or personal user id)."""
    from app.db.postgres import User

    tenant_slug = slug or _slugify(name, clerk_org_id[:8])

    async with async_session() as session:
        tenant = await _get_tenant_by_clerk(session, clerk_org_id)
        if not tenant:
            tenant = Tenant(
                name=name,
                slug=tenant_slug,
                clerk_org_id=clerk_org_id,
            )
            session.add(tenant)
            await session.flush()

        user = await session.execute(
            select(User).where(User.clerk_user_id == clerk_user_id)
        )
        db_user = user.scalar_one_or_none()
        if not db_user:
            db_user = User(
                tenant_id=tenant.id,
                email=email,
                name=name,
                role="admin",
                clerk_user_id=clerk_user_id,
            )
            session.add(db_user)
        else:
            db_user.email = email
            db_user.name = name

        await session.commit()
        await session.refresh(tenant)

        return {
            "tenant_id": str(tenant.id),
            "name": tenant.name,
            "slug": tenant.slug,
            "onboarding_completed": tenant.onboarding_completed,
            "siem_type": tenant.siem_type,
        }


async def _get_tenant_by_clerk(session: AsyncSession, clerk_org_id: str) -> Tenant | None:
    result = await session.execute(
        select(Tenant).where(Tenant.clerk_org_id == clerk_org_id)
    )
    return result.scalar_one_or_none()


async def complete_onboarding(
    tenant_id: str,
    *,
    siem_type: str,
    integrations: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    from app.db.postgres import Integration

    async with async_session() as session:
        result = await session.execute(
            select(Tenant).where(Tenant.id == UUID(tenant_id))
        )
        tenant = result.scalar_one_or_none()
        if not tenant:
            raise ValueError("Tenant not found")

        tenant.siem_type = siem_type
        tenant.onboarding_completed = True

        if integrations:
            for item in integrations:
                integ_type = item.get("type")
                if integ_type not in ("wazuh", "thehive", "jira"):
                    continue
                existing = await session.execute(
                    select(Integration).where(
                        Integration.tenant_id == tenant.id,
                        Integration.type == integ_type,
                    )
                )
                row = existing.scalar_one_or_none()
                if row:
                    row.config = item.get("config", {})
                else:
                    session.add(
                        Integration(
                            tenant_id=tenant.id,
                            type=integ_type,
                            config=item.get("config", {}),
                        )
                    )

        await session.commit()
        return {
            "tenant_id": str(tenant.id),
            "onboarding_completed": True,
            "siem_type": tenant.siem_type,
        }


async def get_tenant_by_clerk_org(clerk_org_id: str) -> dict[str, Any] | None:
    async with async_session() as session:
        tenant = await _get_tenant_by_clerk(session, clerk_org_id)
        if not tenant:
            return None
        return {
            "tenant_id": str(tenant.id),
            "name": tenant.name,
            "slug": tenant.slug,
            "onboarding_completed": tenant.onboarding_completed,
            "siem_type": tenant.siem_type,
        }
