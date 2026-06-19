from __future__ import annotations

"""LangGraph investigation orchestration."""

import hashlib
import json
import logging
from typing import Any, TypedDict
from uuid import UUID

from app.agents.bounded_rules import evaluate_rules
from app.config import settings
from app.db.clickhouse import clickhouse_client
from app.mcp_gateway.gateway import mcp_gateway
from app.pipeline.ocsf_transform import ocsf_to_summary
from app.privacy.masker import PIIMasker

logger = logging.getLogger(__name__)


class InvestigationState(TypedDict, total=False):
    investigation_id: str
    tenant_id: str
    alert_id: str
    event: dict[str, Any]
    step: int
    bounded_result: dict[str, Any] | None
    enrichment: dict[str, Any]
    verdict: str
    reason: str
    evidence: list[dict[str, Any]]
    mitre_mapping: list[str]
    use_llm: bool
    report: dict[str, Any]


async def _log_audit(
    tenant_id: str,
    investigation_id: str,
    agent_id: str,
    step: int,
    action: str,
    reasoning: str,
    tool_called: str | None = None,
    prompt_hash: str | None = None,
    input_summary: str = "",
    output_summary: str = "",
) -> None:
    try:
        clickhouse_client.insert_audit_trail(
            tenant_id=tenant_id,
            investigation_id=UUID(investigation_id),
            agent_id=agent_id,
            step=step,
            action=action,
            reasoning=reasoning,
            tool_called=tool_called,
            prompt_hash=prompt_hash,
            input_summary=input_summary,
            output_summary=output_summary,
        )
    except Exception as e:
        logger.warning("Audit trail insert failed: %s", e)


def _fallback_event(tenant_id: str, alert_id: str) -> dict[str, Any]:
    """Demo event when ClickHouse is unavailable or empty."""
    return {
        "event_id": alert_id,
        "message": "Suspicious process detected",
        "severity_id": 10,
        "src_ip": "192.168.1.100",
        "dst_ip": "10.0.0.5",
        "alert_rule": "100001",
        "tenant_id": tenant_id,
        "mitre_techniques": ["Command and Scripting Interpreter"],
    }


def _load_event(tenant_id: str, alert_id: str) -> dict[str, Any]:
    try:
        events = clickhouse_client.query_ocsf_events(tenant_id, limit=20)
        for event in events:
            if str(event.get("event_id")) == alert_id:
                return event
        if events:
            return events[0]
    except Exception as e:
        logger.warning("ClickHouse event load failed: %s", e)
    return _fallback_event(tenant_id, alert_id)


async def supervisor_node(state: InvestigationState) -> InvestigationState:
    step = state.get("step", 0) + 1
    event = state.get("event", {})
    await _log_audit(
        state["tenant_id"], state["investigation_id"], "supervisor", step,
        "classify", f"Alert classified: severity={event.get('severity_id')}, rule={event.get('alert_rule')}",
    )
    return {**state, "step": step}


async def bounded_rules_node(state: InvestigationState) -> InvestigationState:
    step = state.get("step", 0) + 1
    event = state.get("event", {})
    from app.rules.store import fetch_rules_config

    config = await fetch_rules_config(state["tenant_id"])
    result = evaluate_rules(event, config=config)
    if result:
        await _log_audit(
            state["tenant_id"], state["investigation_id"], "bounded_rules", step,
            "evaluate", result["reason"],
            output_summary=json.dumps(result),
        )
        return {
            **state,
            "step": step,
            "bounded_result": result,
            "verdict": result["verdict"],
            "reason": result["reason"],
            "use_llm": False,
            "evidence": [{"step": step, "source": "bounded_rules", "detail": result["reason"]}],
        }
    return {**state, "step": step, "bounded_result": None, "use_llm": True, "evidence": []}


async def enrichment_node(state: InvestigationState) -> InvestigationState:
    if not state.get("use_llm", True):
        return state

    step = state.get("step", 0) + 1
    event = state.get("event", {})
    enrichment: dict[str, Any] = {}
    evidence = list(state.get("evidence", []))
    inv_id = UUID(state["investigation_id"])

    if event.get("src_ip"):
        ip_result = await mcp_gateway.call_tool(
            "threat-intel", "lookup_ip_reputation",
            {"ip": event["src_ip"]},
            state["tenant_id"], inv_id,
        )
        enrichment["ip_reputation"] = ip_result
        evidence.append({"step": step, "source": "threat-intel", "detail": ip_result})

    if event.get("file_hash"):
        hash_result = await mcp_gateway.call_tool(
            "threat-intel", "lookup_file_hash",
            {"hash": event["file_hash"]},
            state["tenant_id"], inv_id,
        )
        enrichment["file_reputation"] = hash_result
        evidence.append({"step": step, "source": "threat-intel", "detail": hash_result})

    related = await mcp_gateway.call_tool(
        "clickhouse-query", "query_related_events",
        {"src_ip": event.get("src_ip"), "limit": 10},
        state["tenant_id"], inv_id,
    )
    enrichment["related_events"] = related
    evidence.append({"step": step, "source": "clickhouse", "detail": f"{related.get('count', 0)} related events"})

    alert_rule = event.get("alert_rule") or state.get("alert_id")
    if alert_rule:
        wazuh_detail = await mcp_gateway.call_tool(
            "wazuh", "get_alert_detail",
            {"alert_id": str(alert_rule)},
            state["tenant_id"], inv_id,
        )
        enrichment["wazuh_alert"] = wazuh_detail
        evidence.append({"step": step, "source": "wazuh", "detail": wazuh_detail})

    await _log_audit(
        state["tenant_id"], state["investigation_id"], "enrichment", step,
        "enrich", "Collected threat intel, Wazuh context, and related events",
        tool_called="threat-intel,clickhouse-query,wazuh",
        output_summary=json.dumps(enrichment)[:500],
    )
    return {**state, "step": step, "enrichment": enrichment, "evidence": evidence}


async def triage_node(state: InvestigationState) -> InvestigationState:
    if not state.get("use_llm", True):
        return state

    step = state.get("step", 0) + 1
    event = state.get("event", {})
    enrichment = state.get("enrichment", {})
    evidence = list(state.get("evidence", []))
    masker = PIIMasker()

    summary = masker.mask(ocsf_to_summary(event))
    context = masker.mask(json.dumps(enrichment, default=str))

    verdict = "needs_review"
    reason = "Insufficient automated evidence — manual review recommended"

    abuse_score = enrichment.get("ip_reputation", {}).get("abuse_score", 0)
    malicious = enrichment.get("file_reputation", {}).get("detection_stats", {}).get("malicious", 0)
    severity = int(event.get("severity_id", 5))

    if abuse_score >= 75 or malicious >= 3:
        verdict = "true_positive"
        reason = f"High threat indicators: abuse_score={abuse_score}, malicious_detections={malicious}"
    elif abuse_score == 0 and malicious == 0 and severity <= 5:
        verdict = "false_positive"
        reason = "No malicious indicators found; low severity"
    elif settings.anthropic_api_key:
        try:
            from langchain_anthropic import ChatAnthropic
            from langchain_core.messages import HumanMessage

            llm = ChatAnthropic(
                model=settings.triage_model,
                api_key=settings.anthropic_api_key,
                max_tokens=1024,
            )
            prompt = masker.mask(
                f"Analyze this security alert and respond with JSON {{\"verdict\": \"false_positive|true_positive|needs_review\", \"reason\": \"...\"}}\n\n"
                f"Alert: {summary}\nEnrichment: {context}"
            )
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            content = masker.unmask(response.content)
            if "{" in content:
                parsed = json.loads(content[content.index("{"):content.rindex("}") + 1])
                verdict = parsed.get("verdict", verdict)
                reason = parsed.get("reason", reason)
            clickhouse_client.insert_llm_usage(
                state["tenant_id"], UUID(state["investigation_id"]),
                settings.triage_model, len(prompt) // 4, len(content) // 4, 0.01,
            )
        except Exception as e:
            logger.warning("LLM triage failed, using heuristic: %s", e)
            reason = f"Heuristic triage (LLM unavailable): abuse={abuse_score}, severity={severity}"

    mitre = event.get("mitre_techniques", []) or event.get("mitre_tactics", [])

    await _log_audit(
        state["tenant_id"], state["investigation_id"], "triage", step,
        "decide", reason,
        prompt_hash=hashlib.sha256(summary.encode()).hexdigest()[:16],
        output_summary=f"verdict={verdict}",
    )
    evidence.append({"step": step, "source": "triage", "detail": reason})

    return {
        **state,
        "step": step,
        "verdict": verdict,
        "reason": reason,
        "evidence": evidence,
        "mitre_mapping": mitre if isinstance(mitre, list) else [str(mitre)],
    }


async def report_node(state: InvestigationState) -> InvestigationState:
    """Build investigation report and publish to headless ticketing integrations."""
    step = state.get("step", 0) + 1
    from app.integrations.thehive import publish_to_thehive
    from app.integrations.jira import publish_to_jira
    from app.reports.templates import build_investigation_report

    report = build_investigation_report(state)
    tenant_id = state["tenant_id"]
    inv_id = state["investigation_id"]

    thehive_result = await publish_to_thehive(report, tenant_id)
    jira_result = await publish_to_jira(report, tenant_id)

    await _log_audit(
        tenant_id,
        inv_id,
        "report",
        step,
        "publish",
        f"Headless report published for verdict={report['verdict']}",
        tool_called="thehive,jira",
        output_summary=json.dumps(
            {"thehive": thehive_result, "jira": jira_result, "verdict": report["verdict"]}
        )[:500],
    )

    return {**state, "step": step, "report": report}


async def run_investigation(
    investigation_id: str,
    tenant_id: str,
    alert_id: str,
) -> dict[str, Any]:
    """Run the full investigation pipeline."""
    mcp_gateway.reset_investigation(investigation_id)
    event = _load_event(tenant_id, alert_id)

    state: InvestigationState = {
        "investigation_id": investigation_id,
        "tenant_id": tenant_id,
        "alert_id": alert_id,
        "event": event,
        "step": 0,
        "evidence": [],
    }

    state = await supervisor_node(state)
    state = await bounded_rules_node(state)
    state = await enrichment_node(state)
    state = await triage_node(state)
    state = await report_node(state)

    return state["report"]
