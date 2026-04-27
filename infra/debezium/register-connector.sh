#!/usr/bin/env bash
set -euo pipefail

CONNECT_URL="${CONNECT_URL:-http://localhost:8083}"

echo "Waiting for Kafka Connect at ${CONNECT_URL}..."
until curl -sf "${CONNECT_URL}/" > /dev/null; do
  sleep 2
done

echo "Registering orders-connector..."
curl -sf -X PUT \
  -H "Content-Type: application/json" \
  --data @"$(dirname "$0")/orders-connector.json" \
  "${CONNECT_URL}/connectors/orders-connector/config" | jq

echo
echo "Done. Check status: curl ${CONNECT_URL}/connectors/orders-connector/status"
