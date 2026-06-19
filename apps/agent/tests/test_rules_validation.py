from __future__ import annotations

from app.agents.bounded_rules import validate_rules_config


class TestRulesValidation:
    def test_valid_minimal_config(self):
        config = {
            "rules": [
                {
                    "id": "test_rule",
                    "description": "Test",
                    "conditions": {"severity_id_lte": 3},
                    "action": {"verdict": "false_positive", "reason": "Low severity"},
                }
            ],
            "default_action": {"proceed_to_llm": True},
        }
        assert validate_rules_config(config) == []

    def test_rejects_duplicate_ids(self):
        rule = {
            "id": "dup",
            "description": "x",
            "conditions": {"severity_id_lte": 3},
            "action": {"verdict": "false_positive", "reason": "x"},
        }
        errors = validate_rules_config({"rules": [rule, rule]})
        assert any("duplicate" in e for e in errors)

    def test_rejects_invalid_verdict(self):
        config = {
            "rules": [
                {
                    "id": "bad",
                    "description": "x",
                    "conditions": {"severity_id_lte": 3},
                    "action": {"verdict": "maybe", "reason": "x"},
                }
            ],
        }
        errors = validate_rules_config(config)
        assert any("verdict" in e for e in errors)
