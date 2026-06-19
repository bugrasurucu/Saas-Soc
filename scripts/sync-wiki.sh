#!/usr/bin/env bash
# Sync wiki/*.md (except README.md) to GitHub Wiki repo.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WIKI_SRC="$ROOT/wiki"
REPO="${GITHUB_WIKI_REPO:-https://github.com/bugrasurucu/Saas-Soc.wiki.git}"
if command -v gh >/dev/null && [[ -z "${GITHUB_TOKEN:-}" ]]; then
  GITHUB_TOKEN="$(gh auth token 2>/dev/null || true)"
fi
if [[ -n "${GITHUB_TOKEN:-}" ]]; then
  REPO="https://x-access-token:${GITHUB_TOKEN}@github.com/bugrasurucu/Saas-Soc.wiki.git"
fi
TMP="$(mktemp -d)"

cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

if ! command -v git >/dev/null; then
  echo "git required" >&2
  exit 1
fi

if git clone --depth 1 "$REPO" "$TMP" 2>/dev/null; then
  :
else
  git -C "$TMP" init
  git -C "$TMP" remote add origin "$REPO"
fi

for f in "$WIKI_SRC"/*.md; do
  base="$(basename "$f")"
  [[ "$base" == "README.md" ]] && continue
  cp "$f" "$TMP/$base"
done

cd "$TMP"
git add -A
if git diff --cached --quiet; then
  echo "Wiki already up to date."
  exit 0
fi

git -c user.name="Saas-Soc Bot" -c user.email="bugrasurucu42@gmail.com" \
  commit -m "Sync wiki from main repo ($(date -u +%Y-%m-%dT%H:%MZ))"
if ! git push -u origin HEAD:master 2>/dev/null && ! git push -u origin HEAD:main 2>/dev/null; then
  echo "Wiki push failed. Create the first page once:" >&2
  echo "  https://github.com/bugrasurucu/Saas-Soc/wiki/_new" >&2
  exit 1
fi

echo "Wiki synced: $REPO"
