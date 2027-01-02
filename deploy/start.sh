#!/bin/sh
# What the container runs: load the course on the first start, then serve the app.
set -e
# with two different values, half of the app would use the new sign-in and half the old, and nobody could sign in
if [ "${BACKEND_URL%/}" != "${BUILT_BACKEND_URL%/}" ]; then
  echo "BACKEND_URL is not the value this image was built with. Build the image again with --build-arg BACKEND_URL=<the same value>." >&2
  exit 1
fi
export LEARNER_STORE_DIR="${RAILWAY_VOLUME_MOUNT_PATH:-${LEARNER_STORE_DIR:-/data}}"
node deploy/load-content.mjs
cd apps/web
exec node ../../node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
