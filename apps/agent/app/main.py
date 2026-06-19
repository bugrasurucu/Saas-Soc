from __future__ import annotations

"""FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager
from typing import Any, Optional
from uuid import UUID

from fastapi import FastAPI, HTTPException, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.config import settings
from app.db.clickhouse import clickhouse_client
from app.db.postgres import InvestigationStatus, VerdictType, async_session
from app.observability.metrics import get_agent_slis
from app.pipeline.alert_listener import alert_listener, ingest_wazuh_alert
from app.agents.graph import run_investigation
from sqlalchemy import select
from app.db.postgres import InvestigationJob, Tenant, Integration

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await alert_listener.start()
    yield
    await alert_listener.stop()


app = FastAPI(
    title="Saas-Soc Agent Service",
    description="Autonomous SOC investigation engine",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class WazuhAlertPayload(BaseModel):
    alert: dict[str, Any]
    tenant_id: Optional[str] = None


class TenantCreate(BaseModel):
    name: str
    slug: str


class IntegrationCreate(BaseModel):
    type: str = Field(..., pattern="^(wazuh|thehive|jira)$")
    config: dict[str, Any] = {}


class TenantProvision(BaseModel):
    clerk_org_id: str
    clerk_user_id: str
    email: str
    name: str
    slug: Optional[str] = None


class OnboardingComplete(BaseModel):
    siem_type: str = Field(..., pattern="^(wazuh|sentinel|splunk)$")
    integrations: list[IntegrationCreate] = []


class RemediationRequest(BaseModel):
    tool: str = Field(..., pattern="^(block_ip|disable_user)$")
    params: dict[str, Any] = {}
    approval_token: Optional[str] = None
    tenant_id: Optional[str] = None


def _verify_agent_api_key(x_api_key: Optional[str] = Header(default=None)) -> None:
    key = settings.agent_api_key
    if key and x_api_key != key:
        raise HTTPException(403, "Invalid API key")


class BillingSyncPayload(BaseModel):
    event_id: str
    event_type: str
    tenant_id: str
    stripe_customer_id: Optional[str] = None
    stripe_subscription_id: Optional[str] = None
    stripe_price_id: Optional[str] = None
    subscription_status: Optional[str] = None
    current_period_end: Optional[int] = None


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "saassoc-agent"}


@app.get("/api/v1/platform/status")
async def platform_status() -> dict[str, Any]:
    from app.platform.status import get_platform_status

    return get_platform_status()


@app.post("/api/v1/alerts/ingest")
async def ingest_alert(payload: WazuhAlertPayload) -> dict[str, Any]:
    return await ingest_wazuh_alert(payload.alert, payload.tenant_id)


@app.post("/api/v1/investigations/{job_id}/run")
async def run_investigation_manual(job_id: UUID) -> dict[str, Any]:
    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob).where(InvestigationJob.id == job_id)
        )
        job = result.scalar_one_or_none()
        if not job:
            raise HTTPException(404, "Investigation job not found")
        report = await run_investigation(
            str(job.id), str(job.tenant_id), job.alert_id
        )
        job.status = InvestigationStatus.COMPLETED
        raw_verdict = report.get("verdict")
        if raw_verdict:
            job.verdict = VerdictType(raw_verdict)
        job.report = report
        await session.commit()
        return report


@app.get("/api/v1/investigations")
async def list_investigations(tenant_id: Optional[str] = None) -> list[dict[str, Any]]:
    tid = tenant_id or settings.demo_tenant_id
    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob)
            .where(InvestigationJob.tenant_id == tid)
            .order_by(InvestigationJob.created_at.desc())
            .limit(50)
        )
        jobs = result.scalars().all()
        return [
            {
                "id": str(j.id),
                "alert_id": j.alert_id,
                "status": j.status.value,
                "verdict": j.verdict.value if j.verdict else None,
                "created_at": j.created_at.isoformat() if j.created_at else None,
            }
            for j in jobs
        ]


def _audit_trail_from_report(job: InvestigationJob) -> list[dict[str, Any]]:
    """Build audit entries from the persisted investigation report (PostgreSQL fallback)."""
    if not job.report:
        return []

    report = job.report
    ts = job.completed_at.isoformat() if job.completed_at else None
    entries: list[dict[str, Any]] = []

    for i, ev in enumerate(report.get("evidence", [])):
        entries.append(
            {
                "step": ev.get("step", i + 1),
                "agent_id": ev.get("source", "agent"),
                "action": "evidence",
                "tool_called": None,
                "reasoning": str(ev.get("detail", "")),
                "input_summary": "",
                "output_summary": "",
                "timestamp": ts,
            }
        )

    if report.get("reason"):
        entries.append(
            {
                "step": len(entries) + 1,
                "agent_id": "triage",
                "action": "decide",
                "tool_called": None,
                "reasoning": report["reason"],
                "input_summary": "",
                "output_summary": f"verdict={report.get('verdict', 'unknown')}",
                "timestamp": ts,
            }
        )

    return entries


@app.get("/api/v1/investigations/{job_id}/audit")
async def get_audit_trail(job_id: UUID, tenant_id: Optional[str] = None) -> list[dict[str, Any]]:
    tid = tenant_id or settings.demo_tenant_id
    try:
        entries = clickhouse_client.get_audit_trail(tid, str(job_id))
        if entries:
            return entries
    except Exception as e:
        logger.warning("ClickHouse audit trail unavailable for %s: %s", job_id, e)

    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob).where(InvestigationJob.id == job_id)
        )
        job = result.scalar_one_or_none()
        if not job:
            raise HTTPException(404, "Investigation job not found")
        return _audit_trail_from_report(job)


@app.get("/api/v1/metrics")
async def metrics(tenant_id: Optional[str] = None) -> dict[str, Any]:
    tid = tenant_id or settings.demo_tenant_id
    return get_agent_slis(tid)


@app.get("/api/v1/tenants")
async def list_tenants() -> list[dict[str, Any]]:
    async with async_session() as session:
        result = await session.execute(select(Tenant))
        tenants = result.scalars().all()
        return [
            {
                "id": str(t.id),
                "name": t.name,
                "slug": t.slug,
                "onboarding_completed": t.onboarding_completed,
                "siem_type": t.siem_type,
            }
            for t in tenants
        ]


@app.post("/api/v1/tenants/provision")
async def provision_tenant_endpoint(payload: TenantProvision) -> dict[str, Any]:
    from app.tenants.service import provision_tenant

    return await provision_tenant(
        clerk_org_id=payload.clerk_org_id,
        clerk_user_id=payload.clerk_user_id,
        email=payload.email,
        name=payload.name,
        slug=payload.slug,
    )


@app.get("/api/v1/tenants/by-clerk/{clerk_org_id}")
async def get_tenant_by_clerk(clerk_org_id: str) -> dict[str, Any]:
    from app.tenants.service import get_tenant_by_clerk_org

    tenant = await get_tenant_by_clerk_org(clerk_org_id)
    if not tenant:
        raise HTTPException(404, "Tenant not found")
    return tenant


@app.post("/api/v1/tenants/{tenant_id}/onboarding")
async def complete_onboarding_endpoint(
    tenant_id: UUID,
    payload: OnboardingComplete,
) -> dict[str, Any]:
    from app.tenants.service import complete_onboarding

    try:
        return await complete_onboarding(
            str(tenant_id),
            siem_type=payload.siem_type,
            integrations=[i.model_dump() for i in payload.integrations],
        )
    except ValueError as e:
        raise HTTPException(404, str(e)) from e


@app.get("/api/v1/tenants/{tenant_id}/integrations")
async def list_integrations(tenant_id: UUID) -> list[dict[str, Any]]:
    async with async_session() as session:
        result = await session.execute(
            select(Integration).where(Integration.tenant_id == tenant_id)
        )
        rows = result.scalars().all()
        return [{"id": str(r.id), "type": r.type, "config": r.config} for r in rows]


@app.post("/api/v1/remediation/execute")
async def execute_remediation(
    payload: RemediationRequest,
    x_api_key: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    _verify_agent_api_key(x_api_key)
    from app.mcp_gateway.gateway import mcp_gateway

    tid = payload.tenant_id or settings.demo_tenant_id
    return await mcp_gateway.call_write_tool(
        payload.tool,
        payload.params,
        tenant_id=tid,
        approval_token=payload.approval_token,
    )


@app.post("/api/v1/tenants")
async def create_tenant(payload: TenantCreate) -> dict[str, Any]:
    async with async_session() as session:
        tenant = Tenant(name=payload.name, slug=payload.slug)
        session.add(tenant)
        await session.commit()
        await session.refresh(tenant)
        return {"id": str(tenant.id), "name": tenant.name, "slug": tenant.slug}


@app.post("/api/v1/tenants/{tenant_id}/integrations")
async def create_integration(tenant_id: UUID, payload: IntegrationCreate) -> dict[str, Any]:
    async with async_session() as session:
        existing = await session.execute(
            select(Integration)
            .where(
                Integration.tenant_id == tenant_id,
                Integration.type == payload.type,
            )
            .order_by(Integration.updated_at.desc())
            .limit(1)
        )
        row = existing.scalars().first()
        if row:
            row.config = payload.config
            await session.commit()
            return {"id": str(row.id), "type": row.type, "updated": True}

        integration = Integration(
            tenant_id=tenant_id,
            type=payload.type,
            config=payload.config,
        )
        session.add(integration)
        await session.commit()
        return {"id": str(integration.id), "type": integration.type, "updated": False}


@app.get("/api/v1/rules")
async def get_triage_rules(tenant_id: Optional[str] = Query(default=None)) -> dict[str, Any]:
    from app.rules.store import fetch_rules_config

    tid = tenant_id or settings.demo_tenant_id
    return await fetch_rules_config(tid)


@app.get("/api/v1/rules/yaml")
async def get_triage_rules_yaml(tenant_id: Optional[str] = Query(default=None)) -> dict[str, str]:
    from app.rules.store import fetch_rules_yaml

    tid = tenant_id or settings.demo_tenant_id
    return {"yaml": await fetch_rules_yaml(tid)}


class RulesYamlPayload(BaseModel):
    yaml: str


class RulesEvaluatePayload(BaseModel):
    event: dict[str, Any]
    yaml: Optional[str] = None


@app.post("/api/v1/rules/validate")
async def validate_triage_rules(payload: RulesYamlPayload) -> dict[str, Any]:
    from app.agents.bounded_rules import parse_rules_yaml, validate_rules_config

    try:
        config = parse_rules_yaml(payload.yaml)
    except Exception as e:
        return {"valid": False, "errors": [f"YAML parse error: {e}"]}
    errors = validate_rules_config(config)
    return {"valid": len(errors) == 0, "errors": errors, "rule_count": len(config.get("rules", []))}


@app.put("/api/v1/rules")
async def update_triage_rules(
    payload: RulesYamlPayload,
    tenant_id: Optional[str] = Query(default=None),
    x_rules_admin_secret: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    from app.agents.bounded_rules import parse_rules_yaml
    from app.rules.store import save_rules_for_tenant

    secret = settings.rules_admin_secret
    if secret and x_rules_admin_secret != secret:
        raise HTTPException(403, "Invalid rules admin secret")

    tid = tenant_id or settings.demo_tenant_id
    try:
        config = parse_rules_yaml(payload.yaml)
        await save_rules_for_tenant(tid, config)
    except ValueError as e:
        raise HTTPException(400, str(e)) from e
    return {"status": "saved", "tenant_id": tid, "rule_count": len(config.get("rules", []))}


@app.post("/api/v1/rules/evaluate")
async def evaluate_triage_rules(payload: RulesEvaluatePayload) -> dict[str, Any]:
    from app.agents.bounded_rules import evaluate_rules, parse_rules_yaml

    config = None
    if payload.yaml:
        try:
            config = parse_rules_yaml(payload.yaml)
        except Exception as e:
            raise HTTPException(400, f"YAML parse error: {e}") from e

    result = evaluate_rules(payload.event, config=config)
    return {
        "matched": result is not None,
        "result": result,
        "proceed_to_llm": result is None,
    }


@app.get("/api/v1/billing")
async def get_billing(tenant_id: Optional[str] = None) -> dict[str, Any]:
    from app.billing.service import get_billing_summary
    tid = tenant_id or settings.demo_tenant_id
    return await get_billing_summary(tid)


@app.post("/api/v1/billing/sync")
async def sync_billing(
    payload: BillingSyncPayload,
    x_billing_secret: Optional[str] = Header(default=None),
) -> dict[str, Any]:
    from app.billing.service import sync_stripe_billing
    secret = settings.billing_webhook_secret
    if secret and x_billing_secret != secret:
        raise HTTPException(403, "Invalid billing secret")
    return await sync_stripe_billing(payload.model_dump())
