# MCP Servers

Model Context Protocol — agent enrichment ve guarded write.

## Read-only (MVP)

| Sunucu | Dizin | Araçlar |
|--------|-------|---------|
| Wazuh | `mcp/wazuh` | Agent list, alert detail |
| Threat intel | `mcp/threat-intel` | VT, AbuseIPDB lookup |
| ClickHouse | `mcp/clickhouse-query` | OCSF sorguları |

Agent içinde MCP gateway bu sunucuları orchestrate eder. Tüm çağrılar audit trail'e yazılır.

## Standalone çalıştırma

```bash
cd mcp/wazuh && python server.py
cd mcp/threat-intel && python server.py
cd mcp/clickhouse-query && python server.py
```

## Env (agent)

```bash
WAZUH_API_URL=http://host.docker.internal:55000
WAZUH_API_USER=
WAZUH_API_PASSWORD=
VIRUSTOTAL_API_KEY=
ABUSEIPDB_API_KEY=
CLICKHOUSE_URL=http://localhost:8124
```

## Guarded write (Faz 4)

| Env | Açıklama |
|-----|----------|
| `WRITE_MCP_ENABLED` | `true` ile açılır |
| `WRITE_MCP_APPROVAL_SECRET` | Onay header secret |

Remediation endpoint: `POST /api/v1/remediation/execute`

ADR: [0010-write-mcp-guarded](https://github.com/bugrasurucu/Saas-Soc/blob/main/docs/adr/0010-write-mcp-guarded.md)

## Tasarım ilkesi (ADR-0003)

MVP'de MCP **read-only**. Write aksiyonları ayrı onay katmanı ile (ADR-0010).
