from __future__ import annotations

"""Alert ingestion and investigation queue worker."""

import asyncio
import logging
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from sqlalchemy import select

from app.config import settings
from app.db.clickhouse import clickhouse_client
from app.db.postgres import InvestigationJob, InvestigationStatus, VerdictType, async_session
from app.pipeline.ocsf_transform import wazuh_to_ocsf
from app.pipeline.queue import publish_investigation_job
from app.billing.service import check_investigation_quota, increment_investigation_usage

logger = logging.getLogger(__name__)


async def ingest_wazuh_alert(
    wazuh_alert: dict[str, Any],
    tenant_id: str | None = None,
) -> dict[str, Any]:
    """Ingest a Wazuh alert, store as OCSF, and queue investigation."""
    tid = tenant_id or settings.demo_tenant_id
    await check_investigation_quota(tid)
    ocsf_event = wazuh_to_ocsf(wazuh_alert, tid)

    try:
        clickhouse_client.insert_ocsf_event(ocsf_event)
    except Exception as e:
        logger.warning("ClickHouse insert failed (may be offline): %s", e)

    alert_id = ocsf_event.get("event_id", str(uuid4()))

    async with async_session() as session:
        job = InvestigationJob(
            tenant_id=tid,
            alert_id=alert_id,
            ocsf_event_id=alert_id,
            status=InvestigationStatus.PENDING,
        )
        session.add(job)
        await session.commit()
        await session.refresh(job)

    await publish_investigation_job(str(job.id), tid, alert_id)
    await increment_investigation_usage(tid)

    return {
        "event_id": alert_id,
        "job_id": str(job.id),
        "tenant_id": tid,
        "status": "queued",
    }


async def poll_pending_jobs(limit: int = 5) -> list[InvestigationJob]:
    """Fetch pending investigation jobs."""
    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob)
            .where(InvestigationJob.status == InvestigationStatus.PENDING)
            .order_by(InvestigationJob.created_at)
            .limit(limit)
        )
        return list(result.scalars().all())


async def update_job_status(
    job_id: str,
    status: InvestigationStatus,
    verdict: str | None = None,
    report: dict | None = None,
    error: str | None = None,
) -> None:
    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob).where(InvestigationJob.id == job_id)
        )
        job = result.scalar_one_or_none()
        if not job:
            return
        job.status = status
        if status == InvestigationStatus.RUNNING:
            job.started_at = datetime.now(timezone.utc)
        if status in (InvestigationStatus.COMPLETED, InvestigationStatus.FAILED):
            job.completed_at = datetime.now(timezone.utc)
        if verdict:
            job.verdict = VerdictType(verdict) if isinstance(verdict, str) else verdict
        if report:
            job.report = report
        if error:
            job.error_message = error
        await session.commit()


class AlertListener:
    """Background worker that processes pending investigation jobs."""

    def __init__(self, interval: float = 5.0) -> None:
        self.interval = interval
        self._running = False
        self._task: asyncio.Task | None = None

    async def start(self) -> None:
        if self._running:
            return
        self._running = True
        if settings.investigation_worker_mode == "external":
            logger.info("External worker mode — forwarding pending jobs to RabbitMQ")
            self._task = asyncio.create_task(self._external_forward_loop())
            return
        self._task = asyncio.create_task(self._loop())
        logger.info("Alert listener started (embedded)")

    async def stop(self) -> None:
        self._running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    async def _loop(self) -> None:
        from app.agents.graph import run_investigation

        while self._running:
            try:
                jobs = await poll_pending_jobs()
                for job in jobs:
                    await update_job_status(str(job.id), InvestigationStatus.RUNNING)
                    try:
                        result = await run_investigation(
                            investigation_id=str(job.id),
                            tenant_id=str(job.tenant_id),
                            alert_id=job.alert_id,
                        )
                        await update_job_status(
                            str(job.id),
                            InvestigationStatus.COMPLETED,
                            verdict=result.get("verdict"),
                            report=result,
                        )
                    except Exception as e:
                        logger.exception("Investigation failed for job %s", job.id)
                        await update_job_status(
                            str(job.id),
                            InvestigationStatus.FAILED,
                            error=str(e),
                        )
            except Exception as e:
                logger.exception("Alert listener error: %s", e)
            await asyncio.sleep(self.interval)

    async def _external_forward_loop(self) -> None:
        """Republish pending jobs to RabbitMQ for the external worker."""
        while self._running:
            try:
                jobs = await poll_pending_jobs()
                for job in jobs:
                    await publish_investigation_job(
                        str(job.id), str(job.tenant_id), job.alert_id
                    )
            except Exception as e:
                logger.exception("External job forwarder error: %s", e)
            await asyncio.sleep(self.interval)


alert_listener = AlertListener()
