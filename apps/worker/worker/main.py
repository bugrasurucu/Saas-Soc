"""RabbitMQ investigation consumer — run with external worker mode."""

from __future__ import annotations

import asyncio
import logging
import os
import sys
from pathlib import Path

# Allow importing agent app when run from repo root
AGENT_ROOT = Path(__file__).resolve().parents[2] / "agent"
if str(AGENT_ROOT) not in sys.path:
    sys.path.insert(0, str(AGENT_ROOT))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

INVESTIGATION_QUEUE = "investigation.requested"


async def process_job(job_id: str, tenant_id: str, alert_id: str) -> None:
    from app.agents.graph import run_investigation
    from app.db.postgres import InvestigationJob, InvestigationStatus
    from app.pipeline.alert_listener import update_job_status
    from sqlalchemy import select
    from app.db.postgres import async_session

    from uuid import UUID

    async with async_session() as session:
        result = await session.execute(
            select(InvestigationJob).where(InvestigationJob.id == UUID(job_id))
        )
        job = result.scalar_one_or_none()
        if not job or job.status != InvestigationStatus.PENDING:
            logger.info("Skip job %s — already claimed or missing", job_id)
            return

    await update_job_status(job_id, InvestigationStatus.RUNNING)
    try:
        result = await run_investigation(
            investigation_id=job_id,
            tenant_id=tenant_id,
            alert_id=alert_id,
        )
        await update_job_status(
            job_id,
            InvestigationStatus.COMPLETED,
            verdict=result.get("verdict"),
            report=result,
        )
        logger.info("Completed investigation %s → %s", job_id, result.get("verdict"))
    except Exception as e:
        logger.exception("Investigation failed for job %s", job_id)
        await update_job_status(job_id, InvestigationStatus.FAILED, error=str(e))


async def consume() -> None:
    import aio_pika

    url = os.environ.get("RABBITMQ_URL", "amqp://saassoc:saassoc_dev@localhost:5673/")
    logger.info("Connecting to RabbitMQ at %s", url.split("@")[-1])

    connection = await aio_pika.connect_robust(url)
    channel = await connection.channel()
    await channel.set_qos(prefetch_count=1)
    queue = await channel.declare_queue(INVESTIGATION_QUEUE, durable=True)

    logger.info("Waiting for messages on queue '%s'", INVESTIGATION_QUEUE)

    async with queue.iterator() as queue_iter:
        async for message in queue_iter:
            async with message.process():
                import json

                payload = json.loads(message.body.decode())
                await process_job(
                    payload["job_id"],
                    payload["tenant_id"],
                    payload["alert_id"],
                )


def main() -> None:
    try:
        asyncio.run(consume())
    except KeyboardInterrupt:
        logger.info("Worker stopped")


if __name__ == "__main__":
    main()
