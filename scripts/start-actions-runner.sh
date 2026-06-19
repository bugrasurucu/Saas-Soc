#!/usr/bin/env bash
# Start/restart the Saas-Soc self-hosted runner (launchd service).
set -euo pipefail

RUNNER_DIR="${RUNNER_DIR:-$HOME/actions-runner-saassoc}"

if [[ ! -d "$RUNNER_DIR" ]]; then
  echo "Runner not installed. Run: ./scripts/install-actions-runner.sh" >&2
  exit 1
fi

cd "$RUNNER_DIR"
./svc.sh status 2>/dev/null || ./svc.sh install
./svc.sh start
sleep 2
./svc.sh status
