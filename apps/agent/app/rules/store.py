from __future__ import annotations

"""Per-tenant bounded rules persistence (ADR-0014)."""

from typing import Any
from uuid import UUID

import yaml

from app.agents.bounded_rules import (
    RULES_PATH,
    load_rules,
    parse_rules_yaml,
    validate_rules_config,
)
from app.db.postgres import TenantRules, async_session


def global_rules_yaml() -> str:
    return RULES_PATH.read_text(encoding="utf-8")


async def fetch_rules_config(tenant_id: str) -> dict[str, Any]:
    tid = UUID(tenant_id)
    async with async_session() as session:
        row = await session.get(TenantRules, tid)
        if row:
            return parse_rules_yaml(row.rules_yaml)
    return load_rules()


async def fetch_rules_yaml(tenant_id: str) -> str:
    tid = UUID(tenant_id)
    async with async_session() as session:
        row = await session.get(TenantRules, tid)
        if row:
            return row.rules_yaml
    return global_rules_yaml()


async def save_rules_for_tenant(tenant_id: str, config: dict[str, Any]) -> None:
    errors = validate_rules_config(config)
    if errors:
        raise ValueError("; ".join(errors))

    yaml_text = yaml.dump(config, sort_keys=False, allow_unicode=True, default_flow_style=False)
    tid = UUID(tenant_id)

    async with async_session() as session:
        row = await session.get(TenantRules, tid)
        if row:
            row.rules_yaml = yaml_text
        else:
            session.add(TenantRules(tenant_id=tid, rules_yaml=yaml_text))
        await session.commit()
