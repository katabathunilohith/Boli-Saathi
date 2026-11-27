#!/bin/sh
# CI can attach the app to its existing PostgreSQL service for a second smoke test.
set -eu
image=${1:-boli-saathi:local}
web=$(DATABASE_URL="${SMOKE_DATABASE_URL:-}" docker run -d \
  --network "${SMOKE_NETWORK:-none}" -e DATABASE_URL "$image")
cleanup() {
  docker rm -f "$web" >/dev/null 2>&1 || true
}
trap cleanup EXIT
for attempt in $(seq 1 20); do
  if docker exec "$web" node --input-type=module -e '
    const base = "http://127.0.0.1:3000";
    const health = await fetch(base + "/healthz");
    const script = await fetch(base + "/app.js");
    if (!health.ok || !(await health.json()).ok || !script.ok) process.exit(1);
  ' >/dev/null 2>&1; then
    echo 'Production container passed its health check and served the app.'
    exit 0
  fi
  sleep 1
done
docker logs --tail 20 "$web"
exit 1
