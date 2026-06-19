#!/usr/bin/env bash
# Stop background staging port-forwards started by staging-connect.sh
set -euo pipefail

PID_DIR="${STAGING_PF_DIR:-${TMPDIR:-/tmp}/saassoc-pf}"

stop_one() {
  local name="$1"
  local pid_file="$PID_DIR/$name.pid"
  if [[ -f "$pid_file" ]]; then
    local pid
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      echo "Stopped $name (pid $pid)"
    fi
    rm -f "$pid_file" "$PID_DIR/$name.log"
  fi
}

for svc in ingress web agent; do
  stop_one "$svc"
done

echo "Done. (Other kubectl port-forward processes may still run.)"
