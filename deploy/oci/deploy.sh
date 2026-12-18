#!/usr/bin/env bash
set -euo pipefail

# Safe deploy script with build verification and automatic rollback if /healthz fails.
APP_DIR="/opt/ojaswani/app"
BRANCH="${1:-main}"

cd "$APP_DIR"
PREV_COMMIT="$(git rev-parse HEAD)"

echo "Deploying branch $BRANCH (current commit: $PREV_COMMIT)..."
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

set -a
# shellcheck disable=SC1091
source /opt/ojaswani/.env.production
set +a

npm ci --ignore-scripts
npm run prebuild
npm run build

sudo systemctl restart ojaswani-web

for i in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3000/healthz >/dev/null; then
    echo "Health check passed after restart."
    exit 0
  fi
  sleep 1
done

echo "Health check failed; rolling back to $PREV_COMMIT..." >&2
git checkout "$PREV_COMMIT"
npm ci --ignore-scripts
npm run build
sudo systemctl restart ojaswani-web
exit 1
