#!/usr/bin/env bash
# Write GHCR auth to DOCKER_CONFIG without docker login (avoids macOS keychain).
set -euo pipefail

user="${1:?user}"
token="${2:?token}"

if [[ -z "${DOCKER_CONFIG:-}" ]]; then
  export DOCKER_CONFIG="${TMPDIR:-/tmp}/saassoc-docker-$$"
fi
mkdir -p "$DOCKER_CONFIG"

auth_b64=$(printf '%s:%s' "$user" "$token" | base64 | tr -d '\n')
cat > "$DOCKER_CONFIG/config.json" <<EOF
{
  "auths": {
    "ghcr.io": {
      "auth": "${auth_b64}"
    },
    "https://ghcr.io": {
      "auth": "${auth_b64}"
    }
  },
  "credsStore": "",
  "credHelpers": {}
}
EOF
