#!/usr/bin/env bash
# Port-forward kind staging: ingress + web + agent (foreground; Ctrl+C to stop).
set -euo pipefail

NS=saassoc-staging
WEB_PORT="${WEB_PORT:-3002}"
AGENT_PORT="${AGENT_PORT:-8001}"
INGRESS_PORT="${INGRESS_PORT:-8080}"

pick_port() {
  local port="$1"
  if lsof -i ":$port" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Port $port busy; pick another with WEB_PORT / AGENT_PORT / INGRESS_PORT" >&2
    exit 1
  fi
}

kubectl config use-context kind-saassoc >/dev/null 2>&1 || {
  echo "kind-saassoc context missing. Run: ./scripts/k8s-prepare-staging.sh" >&2
  exit 1
}

pick_port "$WEB_PORT"
pick_port "$AGENT_PORT"
pick_port "$INGRESS_PORT"

echo "=== Saas-Soc staging port-forward ==="
echo "  ingress → http://localhost:${INGRESS_PORT}/     (no /etc/hosts)"
echo "  web     → http://127.0.0.1:${WEB_PORT}/"
echo "  agent   → http://127.0.0.1:${AGENT_PORT}/health"
echo ""
echo "With /etc/hosts: http://staging.app.saassoc.io:${INGRESS_PORT}/"
echo "Ctrl+C to stop"
echo ""

kubectl -n ingress-nginx port-forward "svc/ingress-nginx-controller" "${INGRESS_PORT}:80" &
PF_INGRESS=$!
kubectl -n "$NS" port-forward svc/web "${WEB_PORT}:80" &
PF_WEB=$!
kubectl -n "$NS" port-forward svc/agent "${AGENT_PORT}:8000" &
PF_AGENT=$!

trap 'kill $PF_INGRESS $PF_WEB $PF_AGENT 2>/dev/null' EXIT
wait
