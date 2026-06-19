from __future__ import annotations

from app.agents.bounded_rules import parse_rules_yaml, validate_rules_config


class TestTenantRulesStore:
    def test_parse_and_validate_roundtrip(self):
        yaml_text = """
rules:
  - id: tenant_only
    description: Tenant scoped
    conditions:
      severity_id_lte: 2
    action:
      verdict: false_positive
      reason: Info
default_action:
  proceed_to_llm: true
"""
        config = parse_rules_yaml(yaml_text)
        assert validate_rules_config(config) == []
        assert config["rules"][0]["id"] == "tenant_only"
