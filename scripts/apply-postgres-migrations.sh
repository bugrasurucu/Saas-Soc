#!/usr/bin/env bash
# Apply incremental Postgres migrations on kind staging (existing PVC).
set -euo pipefail

NS="${STAGING_NS:-saassoc-staging}"
CTX="${KUBE_CONTEXT:-kind-saassoc}"

for f in infra/postgres/migrations/*.sql; do
  echo "Applying $(basename "$f")..."
  cat "$f" | kubectl --context "$CTX" exec -i -n "$NS" deploy/postgres -- \
    psql -U saassoc -d saassoc -v ON_ERROR_STOP=1
done
echo "Done."
