from __future__ import annotations

"""Observability metrics and health checks."""

from typing import Any

from app.db.clickhouse import clickhouse_client


def get_agent_slis(tenant_id: str) -> dict[str, Any]:
    """Golden signals for agent service."""
    metrics = clickhouse_client.get_metrics(tenant_id)
    investigations = metrics.get("investigations", 0) or 0
    fp_rate = (metrics.get("false_positives", 0) / investigations) if investigations else 0.0
    failed = metrics.get("failed_investigations", 0)
    error_rate = (failed / investigations) if investigations else 0.0
    completion_rate = metrics.get("completion_rate", 1.0 if investigations == 0 else 0.0)

    return {
        "investigation_completion_rate": round(completion_rate, 3),
        "false_positive_rate": round(fp_rate, 3),
        "alerts_ingested": metrics.get("alerts_ingested", 0),
        "total_llm_tokens": metrics.get("total_tokens", 0),
        "total_llm_cost_usd": metrics.get("total_cost_usd", 0),
        "p95_latency_ms": metrics.get("p95_latency_ms", 0),
        "error_rate": round(error_rate, 3),
        "alert_threshold_error_rate": 0.05,
    }
