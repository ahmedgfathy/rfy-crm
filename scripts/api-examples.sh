#!/usr/bin/env bash
# Small cURL walkthrough for the RFY API. Requires a running dev server.
# Usage: BASE=http://localhost:3000 EMAIL=admin@rfy.local PASSWORD='...' ./scripts/api-examples.sh
set -euo pipefail

BASE="${BASE:-http://localhost:3000}"
EMAIL="${EMAIL:?Set EMAIL to an existing account}"
PASSWORD="${PASSWORD:?Set PASSWORD to that account's password}"
JAR="${JAR:-/tmp/opencode/rfy-cookies.txt}"
mkdir -p "$(dirname "$JAR")"

request() {
  printf '\n=== %s ===\n' "$1"
  shift
  curl -sS -i -b "$JAR" -c "$JAR" "$@"
  printf '\n'
}

request "Sign in (stores the HttpOnly session cookie)" \
  -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"

request "Current session" "$BASE/api/auth/me"

request "List users" "$BASE/api/users?page=1&pageSize=10"

request "Create a user" \
  -X POST "$BASE/api/users" \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@rfy.local","password":"DemoPass123!","name":"Demo User"}'

# Replace USER_ID with the id returned above if you want to run the next two calls.
USER_ID="${USER_ID:-}"
if [ -n "$USER_ID" ]; then
  request "Update user" \
    -X PATCH "$BASE/api/users/$USER_ID" \
    -H 'Content-Type: application/json' \
    -d '{"name":"Renamed Demo User","isActive":true}'

  request "Delete user" \
    -X DELETE "$BASE/api/users/$USER_ID"
fi

request "List roles" "$BASE/api/roles"
request "List permissions" "$BASE/api/permissions"
request "Recent audit trail" "$BASE/api/audit?page=1&pageSize=20"
request "Sign out (revokes the session)" \
  -X POST "$BASE/api/auth/logout"
