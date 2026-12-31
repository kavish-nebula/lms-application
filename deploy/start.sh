#!/bin/sh
# What the container runs: load the course on the first start, then serve the app.
set -e
export LEARNER_STORE_DIR="${RAILWAY_VOLUME_MOUNT_PATH:-${LEARNER_STORE_DIR:-/data}}"
node deploy/load-content.mjs
cd apps/web
exec node ../../node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
