#!/usr/bin/env bash
# Local access to kind staging (ingress-nginx on localhost).
set -euo pipefail

HOSTS=(
  "127.0.0.1 staging.app.saassoc.io"
  "127.0.0.1 staging.ingest.saassoc.io"
)

echo "=== Saas-Soc staging (kind) ==="
echo ""
echo "Pods:"
kubectl -n saassoc-staging get pods 2>/dev/null || {
  echo "Cluster not ready. Run: ./scripts/k8s-prepare-staging.sh" >&2
  exit 1
}

echo ""
echo "Add to /etc/hosts (sudo):"
for line in "${HOSTS[@]}"; do
  if grep -qF "${line#127.0.0.1 }" /etc/hosts 2>/dev/null; then
    echo "  ✓ ${line#127.0.0.1 }"
  else
    echo "  sudo sh -c 'echo \"$line\" >> /etc/hosts'"
  fi
done

echo ""
echo "Ingress via port-forward (recommended on Docker Desktop / kind):"
echo "  kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller 8080:80"
echo "  curl -H 'Host: staging.app.saassoc.io' http://127.0.0.1:8080/"
echo ""
INGRESS_PORT="$(kubectl -n ingress-nginx get svc ingress-nginx-controller -o jsonpath='{.spec.ports[?(@.port==80)].nodePort}' 2>/dev/null || true)"
if [[ -n "$INGRESS_PORT" ]]; then
  echo "Ingress nodePort (if reachable): $INGRESS_PORT"
fi
echo ""
echo "URLs (ingress port-forward on :8080):"
echo "  http://localhost:8080/             — web (no /etc/hosts)"
echo "  http://127.0.0.1:3002/             — web (direct svc port-forward)"
echo ""
echo "With /etc/hosts (sudo once):"
echo "  http://staging.app.saassoc.io:8080/  — web via ingress hostname"
echo "  http://staging.ingest.saassoc.io:8080/ — vector ingest"
echo ""
echo "Or port-forward:"
echo "  kubectl -n saassoc-staging port-forward svc/web 3000:80"
echo "  kubectl -n saassoc-staging port-forward svc/agent 8000:8000"
