#!/bin/sh
set -eu
: "${API_BASE_URL:=http://localhost:3002/api}"
export API_BASE_URL
envsubst '${API_BASE_URL}' < /usr/share/nginx/html/runtime-config.js.template > /usr/share/nginx/html/runtime-config.js
exec "$@"
