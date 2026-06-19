from __future__ import annotations

"""Deterministic bounded reasoning rules from YAML."""

from pathlib import Path
from typing import Any

import yaml

RULES_PATH = Path(__file__).resolve().parent.parent.parent / "rules" / "triage_rules.yaml"

VALID_VERDICTS = frozenset({"false_positive", "true_positive", "needs_review"})


def load_rules() -> dict[str, Any]:
    with open(RULES_PATH) as f:
        data = yaml.safe_load(f) or {}
    return data


def validate_rules_config(config: dict[str, Any]) -> list[str]:
    """Return a list of validation error messages (empty if valid)."""
    errors: list[str] = []

    if not isinstance(config, dict):
        return ["Root must be a YAML mapping"]

    rules = config.get("rules")
    if not isinstance(rules, list):
        errors.append("'rules' must be a list")
        return errors

    if not rules:
        errors.append("'rules' must contain at least one rule")

    seen_ids: set[str] = set()
    for i, rule in enumerate(rules):
        prefix = f"rules[{i}]"
        if not isinstance(rule, dict):
            errors.append(f"{prefix}: must be a mapping")
            continue

        rule_id = rule.get("id")
        if not rule_id or not isinstance(rule_id, str):
            errors.append(f"{prefix}: 'id' is required (string)")
        elif rule_id in seen_ids:
            errors.append(f"{prefix}: duplicate id '{rule_id}'")
        else:
            seen_ids.add(rule_id)

        if not rule.get("description"):
            errors.append(f"{prefix}: 'description' is required")

        conditions = rule.get("conditions")
        if not isinstance(conditions, dict) or not conditions:
            errors.append(f"{prefix}: 'conditions' must be a non-empty mapping")

        action = rule.get("action")
        if not isinstance(action, dict):
            errors.append(f"{prefix}: 'action' is required")
            continue

        verdict = action.get("verdict")
        if verdict not in VALID_VERDICTS:
            errors.append(f"{prefix}: action.verdict must be one of {sorted(VALID_VERDICTS)}")
        if not action.get("reason"):
            errors.append(f"{prefix}: action.reason is required")

    default = config.get("default_action")
    if default is not None and not isinstance(default, dict):
        errors.append("'default_action' must be a mapping")

    return errors


def save_rules(config: dict[str, Any]) -> None:
    errors = validate_rules_config(config)
    if errors:
        raise ValueError("; ".join(errors))
    RULES_PATH.write_text(
        yaml.dump(config, sort_keys=False, allow_unicode=True, default_flow_style=False),
        encoding="utf-8",
    )


def _match_conditions(conditions: dict[str, Any], event: dict[str, Any]) -> bool:
    severity = int(event.get("severity_id", 5))
    src_ip = event.get("src_ip") or ""
    dst_ip = event.get("dst_ip") or ""
    user_name = event.get("user_name") or ""
    alert_rule = str(event.get("alert_rule") or "")
    message = (event.get("message") or "").lower()

    if "src_ip_in" in conditions and src_ip not in conditions["src_ip_in"]:
        return False
    if "src_ip_prefix" in conditions and not src_ip.startswith(conditions["src_ip_prefix"]):
        return False
    if "dst_ip_prefix" in conditions and not dst_ip.startswith(conditions["dst_ip_prefix"]):
        return False
    if "severity_id_lte" in conditions and severity > conditions["severity_id_lte"]:
        return False
    if "severity_id_gte" in conditions and severity < conditions["severity_id_gte"]:
        return False
    if "alert_rule_in" in conditions and alert_rule not in conditions["alert_rule_in"]:
        return False
    if "user_name_prefix" in conditions and not user_name.startswith(conditions["user_name_prefix"]):
        return False
    if "message_contains" in conditions and conditions["message_contains"].lower() not in message:
        return False
    return True


def evaluate_rules(
    event: dict[str, Any],
    config: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    """Evaluate YAML rules against an OCSF event. Returns action dict or None."""
    rules_config = config if config is not None else load_rules()

    for rule in rules_config.get("rules", []):
        if _match_conditions(rule.get("conditions", {}), event):
            return {
                "rule_id": rule["id"],
                "verdict": rule["action"]["verdict"],
                "reason": rule["action"]["reason"],
                "bounded": True,
            }

    default = rules_config.get("default_action", {})
    if default.get("proceed_to_llm"):
        return None
    return {"verdict": "needs_review", "reason": default.get("reason", ""), "bounded": True}


def parse_rules_yaml(yaml_text: str) -> dict[str, Any]:
    data = yaml.safe_load(yaml_text)
    if not isinstance(data, dict):
        raise ValueError("YAML root must be a mapping")
    return data
