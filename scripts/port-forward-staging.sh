#!/usr/bin/env bash
# Port-forward staging web + agent (foreground; Ctrl+C to stop).
set -euo pipefail

NS=saassoc-staging
echo "Forwarding web → http://127.0.0.1:3000  agent → http://127.0.0.1:8000"
kubectl -n "$NS" port-forward svc/web 3000:80 &
PF_WEB=$!
kubectl -n "$NS" port-forward svc/agent 8000:8000 &
PF_AGENT=$!
trap 'kill $PF_WEB $PF_AGENT 2>/dev/null' EXIT
wait
