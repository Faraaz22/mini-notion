#!/bin/sh
set -e
# Render and similar hosts set PORT; must listen on 0.0.0.0 for external traffic
export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export PORT="${PORT:-3000}"
exec node apps/web/server.js
