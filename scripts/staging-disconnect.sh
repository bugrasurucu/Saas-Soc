#!/usr/bin/env bash
# Stop background staging port-forwards started by staging-connect.sh
set -euo pipefail

PID_DIR="${STAGING_PF_DIR:-${TMPDIR:-/tmp}/saassoc-pf}"

stop_one() {
  local name="$1" port="$2"
  local pid_file="$PID_DIR/$name.pid"
  if [[ -f "$pid_file" ]]; then
    local pid
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      echo "Stopped $name (pid $pid)"
    fi
    rm -f "$pid_file" "$PID_DIR/$name.log"
  elif [[ -n "$port" ]] && lsof -nP -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    lsof -nP -iTCP:"$port" -sTCP:LISTEN -t | xargs kill 2>/dev/null || true
    echo "Stopped $name on :$port"
  fi
}

stop_one ingress "${STAGING_INGRESS_PORT:-8080}"
stop_one web "${STAGING_WEB_PORT:-3002}"
stop_one agent "${STAGING_AGENT_PORT:-8001}"

# Foreground ./scripts/port-forward-staging.sh does not write PID files — free known ports.
for port in "${STAGING_INGRESS_PORT:-8080}" "${STAGING_WEB_PORT:-3002}" "${STAGING_AGENT_PORT:-8001}"; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    lsof -nP -iTCP:"$port" -sTCP:LISTEN -t | xargs kill 2>/dev/null || true
    echo "Stopped listener on :$port"
  fi
done

echo "Done."
