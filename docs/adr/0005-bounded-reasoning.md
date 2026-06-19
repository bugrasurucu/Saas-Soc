# ADR-005: Bounded reasoning YAML before ReAct

## Status
Accepted

## Context
Pure LLM triage risks hallucination and black-box decisions. PDF differentiator is white-box audit trail.

## Decision
Deterministic YAML rules run before LangGraph ReAct loop. LLM invoked only for ambiguous cases. Every step logged to ClickHouse audit trail.

## Consequences
- Rules maintained in `apps/agent/rules/triage_rules.yaml`
- Predictable auto-close for known benign patterns
