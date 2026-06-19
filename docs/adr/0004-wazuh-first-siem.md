# ADR-004: Wazuh as first SIEM integration

## Status
Accepted

## Context
Need zero-license demo environment with proven OCSF pipeline path.

## Decision
Wazuh as primary alert source. Alert simulator included for local dev without full Wazuh stack.

## Consequences
- Sentinel/Splunk connectors in Phase 2 backlog
- Vector pipeline accepts Wazuh JSON format
