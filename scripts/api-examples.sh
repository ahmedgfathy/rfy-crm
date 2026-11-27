#!/usr/bin/env bash
# cURL walkthrough for the RFY API. Requires a running server.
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

field() {
  node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const v=JSON.parse(s);console.log(eval('v.'+process.argv[1]))})" "$1"
}

request "Sign in (stores the HttpOnly session cookie)" \
  -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"

request "Current session" "$BASE/api/auth/me"

# --- Identity -------------------------------------------------------------
request "List users" "$BASE/api/users?page=1&pageSize=10"
request "List roles" "$BASE/api/roles"
request "List permissions" "$BASE/api/permissions"

# --- Customers ------------------------------------------------------------
CUSTOMER_JSON=$(curl -sS -b "$JAR" -c "$JAR" -X POST "$BASE/api/customers" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo Customer","email":"ops@demo.test","contacts":[{"name":"Demo Contact","email":"contact@demo.test","isPrimary":true}],"addresses":[{"line1":"1 Example Street","city":"Jeddah","country":"SA","isPrimary":true}]}')
printf '\n=== Create customer ===\n%s\n' "$CUSTOMER_JSON"
CUSTOMER_ID=$(printf '%s' "$CUSTOMER_JSON" | field customer.id)

request "List customers" "$BASE/api/customers?page=1&pageSize=20"
request "Customer detail" "$BASE/api/customers/$CUSTOMER_ID"

# --- Suppliers ------------------------------------------------------------
SUPPLIER_JSON=$(curl -sS -b "$JAR" -c "$JAR" -X POST "$BASE/api/suppliers" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo Carrier","type":"CARRIER","email":"book@demo.test"}')
printf '\n=== Create supplier ===\n%s\n' "$SUPPLIER_JSON"
SUPPLIER_ID=$(printf '%s' "$SUPPLIER_JSON" | field supplier.id)

# --- Shipments ------------------------------------------------------------
SHIPMENT_JSON=$(curl -sS -b "$JAR" -c "$JAR" -X POST "$BASE/api/shipments" \
  -H 'Content-Type: application/json' \
  -d "{\"customerId\":\"$CUSTOMER_ID\",\"supplierId\":\"$SUPPLIER_ID\",\"transportMode\":\"AIR\",\"originCity\":\"Jeddah\",\"destinationCity\":\"Riyadh\",\"packages\":2,\"weightKg\":42.5}")
printf '\n=== Create shipment ===\n%s\n' "$SHIPMENT_JSON"
SHIPMENT_ID=$(printf '%s' "$SHIPMENT_JSON" | field shipment.id)

request "Shipment detail" "$BASE/api/shipments/$SHIPMENT_ID"

request "Move shipment to BOOKED" \
  -X POST "$BASE/api/shipments/$SHIPMENT_ID/status" \
  -H 'Content-Type: application/json' \
  -d '{"status":"BOOKED","location":"Jeddah"}'

request "Illegal transition (expect 409)" \
  -X POST "$BASE/api/shipments/$SHIPMENT_ID/status" \
  -H 'Content-Type: application/json' \
  -d '{"status":"DELIVERED"}'

request "Add a tracking event" \
  -X POST "$BASE/api/shipments/$SHIPMENT_ID/events" \
  -H 'Content-Type: application/json' \
  -d '{"description":"Departed origin hub","location":"Jeddah","isCustomerVisible":true}'

request "Shipment timeline" "$BASE/api/shipments/$SHIPMENT_ID/events"

# --- Audit and session ----------------------------------------------------
request "Recent audit trail" "$BASE/api/audit?page=1&pageSize=20"
request "Sign out (revokes the session)" \
  -X POST "$BASE/api/auth/logout"
