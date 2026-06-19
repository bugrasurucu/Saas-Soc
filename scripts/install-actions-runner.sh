#!/usr/bin/env bash
# Install and start GitHub Actions self-hosted runner for Saas-Soc (kind deploy).
set -euo pipefail

REPO="${GITHUB_REPO:-bugrasurucu/Saas-Soc}"
RUNNER_DIR="${RUNNER_DIR:-$HOME/actions-runner-saassoc}"
RUNNER_NAME="${RUNNER_NAME:-saassoc-mac-kind}"
RUNNER_VERSION="${RUNNER_VERSION:-2.321.0}"

if ! command -v gh >/dev/null; then
  echo "gh CLI required" >&2
  exit 1
fi

ARCH=$(uname -m)
case "$ARCH" in
  arm64) RUNNER_ARCH="arm64" ;;
  x86_64) RUNNER_ARCH="x64" ;;
  *) echo "Unsupported arch: $ARCH" >&2; exit 1 ;;
esac

OS="osx"
if [[ "$(uname -s)" != "Darwin" ]]; then
  OS="linux"
fi

echo "Fetching registration token for $REPO..."
TOKEN=$(gh api -X POST "repos/$REPO/actions/runners/registration-token" --jq .token)

mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"

TARBALL="actions-runner-${OS}-${RUNNER_ARCH}-${RUNNER_VERSION}.tar.gz"
URL="https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/${TARBALL}"

if [[ ! -f ./config.sh ]]; then
  echo "Downloading runner $RUNNER_VERSION ($OS-$RUNNER_ARCH)..."
  curl -fsSL -o "$TARBALL" "$URL"
  tar xzf "$TARBALL"
  rm -f "$TARBALL"
fi

if [[ ! -f .runner ]]; then
  ./config.sh \
    --url "https://github.com/$REPO" \
    --token "$TOKEN" \
    --name "$RUNNER_NAME" \
    --labels "self-hosted,macOS,kind" \
    --unattended \
    --replace
else
  echo "Runner already configured in $RUNNER_DIR (.runner exists). Skip config or remove dir."
fi

echo ""
echo "Start runner (foreground):"
echo "  cd $RUNNER_DIR && ./run.sh"
echo ""
echo "Or background:"
echo "  cd $RUNNER_DIR && nohup ./run.sh > runner.log 2>&1 &"
echo ""
echo "Then set GitHub secrets/variables:"
echo "  gh variable set DEPLOY_RUNNER --body self-hosted --repo $REPO"
echo "  gh variable set K8S_DEPLOY_ENABLED --body true --repo $REPO"
echo "  kubectl config use-context kind-saassoc"
echo "  gh secret set KUBE_CONFIG --env staging --repo $REPO --body \"\$(kubectl config view --raw --minify | base64 | tr -d '\\n')\""
