#!/usr/bin/env bash
# Start kind staging port-forwards in background (idempotent).
# Foreground / Ctrl+C: use ./scripts/port-forward-staging.sh
set -euo pipefail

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

health_ok() {
  local url="$1"
  curl -sf --max-time 2 "$url" >/dev/null 2>&1
}

free_port() {
  local port="$1"
  if port_listening "$port"; then
    lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null | xargs kill 2>/dev/null || true
    sleep 0.3
  fi
}

start_pf() {
  local name="$1" port="$2" health_url="$3"
  shift 3
  if port_listening "$port" && health_ok "$health_url"; then
    echo "  ✓ $name :$port"
    return 0
  fi
  if port_listening "$port"; then
    echo "  ↻ $name :$port stale — restarting"
    free_port "$port"
  fi
  rm -f "$PID_DIR/$name.pid" "$PID_DIR/$name.log"
  nohup "$@" >>"$PID_DIR/$name.log" 2>&1 &
  local pid=$!
  disown "$pid" 2>/dev/null || true
  echo "$pid" >"$PID_DIR/$name.pid"
  for _ in $(seq 1 25); do
    if port_listening "$port" && health_ok "$health_url"; then
      echo "  ✓ $name :$port (pid $pid)"
      return 0
    fi

    sleep 0.2
  done
  echo "  ✗ $name :$port failed — see $PID_DIR/$name.log" >&2
  return 1
}

echo "=== Saas-Soc staging connect ==="
start_pf ingress "$INGRESS_PORT" "http://localhost:${INGRESS_PORT}/sign-in" \
  kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller "${INGRESS_PORT}:80"
start_pf web "$WEB_PORT" "http://127.0.0.1:${WEB_PORT}/sign-in" \
  kubectl -n saassoc-staging port-forward svc/web "${WEB_PORT}:80"
start_pf agent "$AGENT_PF_PORT" "http://127.0.0.1:${AGENT_PF_PORT}/health" \
  kubectl -n saassoc-staging port-forward svc/agent "${AGENT_PF_PORT}:8000"

echo ""
echo "URLs:"
echo "  http://localhost:${INGRESS_PORT}/sign-in"
echo "  http://localhost:${INGRESS_PORT}/dashboard"
echo "  http://127.0.0.1:${WEB_PORT}/sign-in"
echo "  http://127.0.0.1:${AGENT_PF_PORT}/health"
echo ""
echo "If the browser shows connection refused, run this script again."
echo "Foreground (terminal must stay open): ./scripts/port-forward-staging.sh"
echo "Stop: ./scripts/staging-disconnect.sh"
