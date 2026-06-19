from __future__ import annotations

"""Wazuh JSON to OCSF transformation."""

import json
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from app.utils.time import coerce_utc_datetime


def _parse_wazuh_time(value: Any) -> datetime:
    return coerce_utc_datetime(value) if value else datetime.now(timezone.utc)


def wazuh_to_ocsf(wazuh_alert: dict[str, Any], tenant_id: str) -> dict[str, Any]:
    """Transform a Wazuh alert JSON payload to OCSF Security Finding format."""
    rule = wazuh_alert.get("rule", {})
    agent = wazuh_alert.get("agent", {})
    data = wazuh_alert.get("data", {})
    mitre = rule.get("mitre", {})

    return {
        "event_id": str(uuid4()),
        "tenant_id": tenant_id,
        "class_uid": 2004,
        "category_uid": 2,
        "activity_id": 1,
        "severity_id": min(int(rule.get("level", 5)), 99),
        "time": _parse_wazuh_time(wazuh_alert.get("timestamp")),
        "message": rule.get("description", "Security alert"),
        "raw_json": wazuh_alert,
        "src_ip": data.get("srcip") or data.get("src_ip"),
        "dst_ip": data.get("dstip") or data.get("dst_ip"),
        "user_name": data.get("srcuser") or data.get("dstuser"),
        "file_hash": data.get("md5") or data.get("sha256"),
        "alert_rule": str(rule.get("id", "")),
        "agent_name": agent.get("name"),
        "mitre_tactics": mitre.get("tactic", []),
        "mitre_techniques": mitre.get("technique", []),
        "full_log": wazuh_alert.get("full_log", ""),
    }


def ocsf_to_summary(event: dict[str, Any]) -> str:
    parts = [
        f"Alert: {event.get('message', 'Unknown')}",
        f"Severity: {event.get('severity_id', 'N/A')}",
    ]
    if event.get("src_ip"):
        parts.append(f"Source IP: {event['src_ip']}")
    if event.get("user_name"):
        parts.append(f"User: {event['user_name']}")
    if event.get("file_hash"):
        parts.append(f"Hash: {event['file_hash']}")
    return " | ".join(parts)
