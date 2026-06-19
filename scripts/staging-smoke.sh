#!/usr/bin/env bash
# End-to-end smoke test against staging agent (port-forward or AGENT_URL).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NS="${K8S_NAMESPACE:-saassoc-staging}"
AGENT_URL="${AGENT_URL:-}"
SAMPLE="${ROOT}/infra/vector/samples/wazuh_alert.json"
PF_PID=""

cleanup() {
  [[ -n "$PF_PID" ]] && kill "$PF_PID" 2>/dev/null || true
}
trap cleanup EXIT

if [[ -z "$AGENT_URL" ]]; then
  echo "Port-forward agent in $NS..."
  kubectl -n "$NS" port-forward svc/agent 18000:8000 >/dev/null 2>&1 &
  PF_PID=$!
  sleep 2
  AGENT_URL="http://127.0.0.1:18000"
fi

echo "== health =="
curl -sf "$AGENT_URL/health" | head -c 200
echo ""

echo "== platform status =="
if STATUS_JSON=$(curl -sf "$AGENT_URL/api/v1/platform/status" 2>/dev/null); then
  echo "$STATUS_JSON" | python3 -c "
import sys, json
s = json.load(sys.stdin)
caps = s.get('capabilities', {})
print('anthropic_llm:', caps.get('anthropic_llm'))
print('worker_mode:', caps.get('worker_mode'))
"
else
  echo "  (skipped — /api/v1/platform/status not available yet)"
fi
echo ""

echo "== ingest =="
RESP=$(curl -sf -X POST "$AGENT_URL/api/v1/alerts/ingest" \
  -H "Content-Type: application/json" \
  -d "{\"alert\": $(cat "$SAMPLE"), \"tenant_id\": \"00000000-0000-0000-0000-000000000001\"}")
echo "$RESP"
JOB_ID=$(echo "$RESP" | python3 -c "import sys,json; print(json.load(sys.stdin)['job_id'])")

echo "== wait investigation ($JOB_ID) =="
for i in $(seq 1 30); do
  ROW=$(curl -sf "$AGENT_URL/api/v1/investigations?limit=5" | python3 -c "
import sys, json
jobs = json.load(sys.stdin)
for j in jobs:
    if j['id'] == '$JOB_ID':
        print(j['status'], j.get('verdict',''))
        break
")
  STATUS="${ROW%% *}"
  VERDICT="${ROW#* }"
  echo "  attempt $i: status=$STATUS verdict=$VERDICT"
  if [[ "$STATUS" == "completed" || "$STATUS" == "failed" ]]; then
    [[ "$STATUS" == "completed" ]] || { echo "FAIL: job $STATUS"; exit 1; }
    echo "OK: investigation completed ($VERDICT)"
    exit 0
  fi
  sleep 2
done

echo "FAIL: timeout waiting for job $JOB_ID"
exit 1
