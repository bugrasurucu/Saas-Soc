#!/usr/bin/env bash
# Start kind staging port-forwards in background (idempotent).
# Foreground / Ctrl+C: use ./scripts/port-forward-staging.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_DIR="${STAGING_PF_DIR:-${TMPDIR:-/tmp}/saassoc-pf}"
WEB_PORT="${STAGING_WEB_PORT:-3002}"
AGENT_PF_PORT="${STAGING_AGENT_PORT:-8001}"
INGRESS_PORT="${STAGING_INGRESS_PORT:-8080}"

mkdir -p "$PID_DIR"

kubectl config use-context kind-saassoc >/dev/null 2>&1 || {
  echo "kind-saassoc missing. Run: ./scripts/k8s-prepare-staging.sh" >&2
  exit 1
}

port_listening() {
  lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1
}

start_pf() {
  local name="$1" port="$2" cmd="$3"
  if port_listening "$port"; then
    echo "  ✓ $name :$port"
    return 0
  fi
  nohup bash -c "$cmd" >"$PID_DIR/$name.log" 2>&1 &
  echo $! >"$PID_DIR/$name.pid"
  for _ in $(seq 1 15); do
    if port_listening "$port"; then
      echo "  ✓ $name :$port (pid $(cat "$PID_DIR/$name.pid"))"
      return 0
    fi
    sleep 0.2
  done
  echo "  ✗ $name :$port failed — see $PID_DIR/$name.log" >&2
  return 1
}

echo "=== Saas-Soc staging connect ==="
start_pf ingress "$INGRESS_PORT" \
  "kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller ${INGRESS_PORT}:80"
start_pf web "$WEB_PORT" \
  "kubectl -n saassoc-staging port-forward svc/web ${WEB_PORT}:80"
start_pf agent "$AGENT_PF_PORT" \
  "kubectl -n saassoc-staging port-forward svc/agent ${AGENT_PF_PORT}:8000"

echo ""
echo "URLs:"
echo "  http://localhost:${INGRESS_PORT}/"
echo "  http://127.0.0.1:${WEB_PORT}/"
echo "  http://127.0.0.1:${AGENT_PF_PORT}/health"
echo ""
echo "Stop: ./scripts/staging-disconnect.sh"
