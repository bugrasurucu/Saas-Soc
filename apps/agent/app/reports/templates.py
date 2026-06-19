from __future__ import annotations

"""White-box investigation report templates."""

from typing import Any


def build_investigation_report(state: dict[str, Any]) -> dict[str, Any]:
    event = state.get("event", {})
    evidence = state.get("evidence", [])
    verdict = state.get("verdict", "needs_review")
    reason = state.get("reason", "")

    evidence_lines = []
    for i, ev in enumerate(evidence, 1):
        evidence_lines.append(f"{i}. [{ev.get('source', 'unknown')}] {ev.get('detail', '')}")

    executive = (
        f"Investigation of alert '{event.get('message', 'Unknown')}' "
        f"completed with verdict **{verdict.replace('_', ' ').title()}**. {reason}"
    )

    markdown = f"""## Investigation Report

### Executive Summary
{executive}

### Verdict
**{verdict.replace('_', ' ').title()}**

### Evidence Chain
{chr(10).join(evidence_lines) if evidence_lines else 'No evidence collected.'}

### MITRE ATT&CK Mapping
{', '.join(state.get('mitre_mapping', [])) or 'No mapping available.'}

### Recommended Actions
- Review evidence chain above
- {'Close as false positive' if verdict == 'false_positive' else 'Escalate to Tier 2 analyst' if verdict == 'true_positive' else 'Manual investigation required'}
- _Auto-remediation not enabled in MVP_
"""

    return {
        "investigation_id": state.get("investigation_id"),
        "tenant_id": state.get("tenant_id"),
        "alert_id": state.get("alert_id"),
        "verdict": verdict,
        "reason": reason,
        "executive_summary": executive,
        "evidence": evidence,
        "mitre_mapping": state.get("mitre_mapping", []),
        "markdown": markdown,
        "bounded": state.get("bounded_result") is not None,
    }
