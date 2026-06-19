from __future__ import annotations

"""Investigation job queue — RabbitMQ (Faz 2) with Redis polling fallback."""

import json
import logging
from typing import Any

from app.config import settings

logger = logging.getLogger(__name__)

INVESTIGATION_QUEUE = "investigation.requested"


async def publish_investigation_job(job_id: str, tenant_id: str, alert_id: str) -> bool:
    """Publish job to RabbitMQ when configured. Returns True if published."""
    if not settings.rabbitmq_url:
        return False

    try:
        import aio_pika

        connection = await aio_pika.connect_robust(settings.rabbitmq_url)
        async with connection:
            channel = await connection.channel()
            await channel.declare_queue(INVESTIGATION_QUEUE, durable=True)
            body = json.dumps(
                {"job_id": job_id, "tenant_id": tenant_id, "alert_id": alert_id}
            ).encode()
            await channel.default_exchange.publish(
                aio_pika.Message(body=body, delivery_mode=aio_pika.DeliveryMode.PERSISTENT),
                routing_key=INVESTIGATION_QUEUE,
            )
        logger.info("Published investigation job %s to RabbitMQ", job_id)
        return True
    except Exception as e:
        logger.warning("RabbitMQ publish failed, worker will poll Postgres: %s", e)
        return False


def parse_job_message(body: bytes) -> dict[str, Any]:
    return json.loads(body.decode())
