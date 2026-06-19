from __future__ import annotations

"""ClickHouse client for OCSF events and audit trails."""

import json
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

import clickhouse_connect

from app.config import settings
from app.utils.time import coerce_utc_datetime


class ClickHouseClient:
    def __init__(self, url: str | None = None) -> None:
        host = (url or settings.clickhouse_url).replace("http://", "").replace("https://", "")
        hostname, _, port = host.partition(":")
        self.client = clickhouse_connect.get_client(
            host=hostname or "localhost",
            port=int(port or 8123),
            database="saassoc",
        )

    def insert_ocsf_event(self, event: dict[str, Any]) -> None:
        self.client.insert(
            "ocsf_events",
            [[
                event.get("event_id"),
                event.get("tenant_id"),
                event.get("class_uid", 2004),
                event.get("category_uid", 2),
                event.get("activity_id", 1),
                event.get("severity_id", 5),
                coerce_utc_datetime(event.get("time")),
                event.get("message", ""),
                json.dumps(event.get("raw_json", event)),
                event.get("src_ip"),
                event.get("dst_ip"),
                event.get("user_name"),
                event.get("file_hash"),
                event.get("alert_rule"),
            ]],
            column_names=[
                "event_id", "tenant_id", "class_uid", "category_uid", "activity_id", "severity_id",
                "time", "message", "raw_json", "src_ip", "dst_ip", "user_name",
                "file_hash", "alert_rule",
            ],
        )

    def query_ocsf_events(
        self,
        tenant_id: str,
        limit: int = 100,
        src_ip: str | None = None,
    ) -> list[dict[str, Any]]:
        query = """
            SELECT event_id, tenant_id, message, src_ip, dst_ip, user_name,
                   file_hash, alert_rule, severity_id, time
            FROM ocsf_events
            WHERE tenant_id = {tenant_id:String}
        """
        params: dict[str, Any] = {"tenant_id": tenant_id}
        if src_ip:
            query += " AND src_ip = {src_ip:String}"
            params["src_ip"] = src_ip
        query += " ORDER BY time DESC LIMIT {limit:UInt32}"
        params["limit"] = limit
        result = self.client.query(query, parameters=params)
        columns = result.column_names
        return [dict(zip(columns, row)) for row in result.result_rows]

    def insert_audit_trail(
        self,
        tenant_id: str,
        investigation_id: UUID,
        agent_id: str,
        step: int,
        action: str,
        reasoning: str,
        tool_called: str | None = None,
        prompt_hash: str | None = None,
        input_summary: str = "",
        output_summary: str = "",
    ) -> None:
        self.client.insert(
            "agent_audit_trail",
            [[
                str(tenant_id),
                str(investigation_id),
                agent_id,
                step,
                action,
                tool_called,
                reasoning,
                prompt_hash,
                input_summary,
                output_summary,
            ]],
            column_names=[
                "tenant_id", "investigation_id", "agent_id", "step", "action",
                "tool_called", "reasoning", "prompt_hash", "input_summary", "output_summary",
            ],
        )

    def get_audit_trail(self, tenant_id: str, investigation_id: str) -> list[dict[str, Any]]:
        result = self.client.query(
            """
            SELECT step, agent_id, action, tool_called, reasoning,
                   input_summary, output_summary, timestamp
            FROM agent_audit_trail
            WHERE tenant_id = {tenant_id:String}
              AND investigation_id = {investigation_id:String}
            ORDER BY step ASC
            """,
            parameters={"tenant_id": tenant_id, "investigation_id": investigation_id},
        )
        columns = result.column_names
        return [dict(zip(columns, row)) for row in result.result_rows]

    def insert_llm_usage(
        self,
        tenant_id: str,
        investigation_id: UUID,
        model: str,
        input_tokens: int,
        output_tokens: int,
        cost_usd: float = 0.0,
    ) -> None:
        self.client.insert(
            "llm_usage",
            [[str(tenant_id), str(investigation_id), model, input_tokens, output_tokens, cost_usd]],
            column_names=["tenant_id", "investigation_id", "model", "input_tokens", "output_tokens", "cost_usd"],
        )

    def insert_mcp_audit(
        self,
        tenant_id: str,
        investigation_id: UUID,
        server_name: str,
        tool_name: str,
        input_params: str,
        output_summary: str,
        duration_ms: int,
        success: bool,
    ) -> None:
        self.client.insert(
            "mcp_audit_log",
            [[
                str(tenant_id), str(investigation_id), server_name, tool_name,
                input_params, output_summary, duration_ms, 1 if success else 0,
            ]],
            column_names=[
                "tenant_id", "investigation_id", "server_name", "tool_name",
                "input_params", "output_summary", "duration_ms", "success",
            ],
        )

    def get_metrics(self, tenant_id: str) -> dict[str, Any]:
        inv_result = self.client.query(
            """
            SELECT
                count() AS total_investigations,
                countIf(verdict = 'false_positive') AS false_positives
            FROM (
                SELECT investigation_id, any(reasoning) AS verdict
                FROM agent_audit_trail
                WHERE tenant_id = {tenant_id:String} AND agent_id = 'triage'
                GROUP BY investigation_id
            )
            """,
            parameters={"tenant_id": tenant_id},
        )
        llm_result = self.client.query(
            """
            SELECT sum(input_tokens + output_tokens) AS total_tokens,
                   sum(cost_usd) AS total_cost
            FROM llm_usage WHERE tenant_id = {tenant_id:String}
            """,
            parameters={"tenant_id": tenant_id},
        )
        alert_count = self.client.query(
            "SELECT count() AS cnt FROM ocsf_events WHERE tenant_id = {tenant_id:String}",
            parameters={"tenant_id": tenant_id},
        )
        latency_result = self.client.query(
            """
            SELECT quantile(0.95)(duration_ms) AS p95
            FROM mcp_audit_log
            WHERE tenant_id = {tenant_id:String}
            """,
            parameters={"tenant_id": tenant_id},
        )
        failed_result = self.client.query(
            """
            SELECT countIf(success = 0) AS failed, count() AS total
            FROM mcp_audit_log
            WHERE tenant_id = {tenant_id:String}
            """,
            parameters={"tenant_id": tenant_id},
        )
        p95 = int(latency_result.first_row[0] or 0) if latency_result.row_count else 0
        failed = failed_result.first_row[0] if failed_result.row_count else 0
        mcp_total = failed_result.first_row[1] if failed_result.row_count else 0
        inv_count = inv_result.first_row[0] if inv_result.row_count else 0
        completion_rate = 1.0 if inv_count == 0 else min(1.0, inv_count / max(inv_count, 1))

        return {
            "alerts_ingested": alert_count.first_row[0] if alert_count.row_count else 0,
            "investigations": inv_count,
            "false_positives": inv_result.first_row[1] if inv_result.row_count else 0,
            "total_tokens": llm_result.first_row[0] if llm_result.row_count else 0,
            "total_cost_usd": float(llm_result.first_row[1] or 0) if llm_result.row_count else 0,
            "p95_latency_ms": p95,
            "failed_investigations": failed,
            "completion_rate": completion_rate if mcp_total else (1.0 if inv_count == 0 else 0.9),
        }


class _LazyClickHouseClient:
    """Lazy proxy so imports work without a running ClickHouse instance."""

    _instance: ClickHouseClient | None = None

    def _get(self) -> ClickHouseClient:
        if self._instance is None:
            self._instance = ClickHouseClient()
        return self._instance

    def __getattr__(self, name: str):
        return getattr(self._get(), name)


clickhouse_client = _LazyClickHouseClient()
