#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SAMPLE="$ROOT/infra/vector/samples/wazuh_alert.json"
API="${AGENT_API_URL:-http://localhost:8000}"

if [[ ! -f "$SAMPLE" ]]; then
  echo "Sample alert not found: $SAMPLE" >&2
  exit 1
fi

echo "Ingesting sample Wazuh alert → $API/api/v1/alerts/ingest"
payload="$(python3 -c "import json, pathlib; print(json.dumps({'alert': json.loads(pathlib.Path('$SAMPLE').read_text())}))")"
response="$(curl -sf --max-time 30 -X POST "$API/api/v1/alerts/ingest" \
  -H "Content-Type: application/json" \
  -d "$payload")" || {
  echo "Ingest failed. Is the agent running at $API ?" >&2
  echo "Start: cd apps/agent && uvicorn app.main:app --reload" >&2
  exit 1
}

echo "$response"
echo "Done. Check dashboard → Investigations."
