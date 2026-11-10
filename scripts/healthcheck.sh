#!/usr/bin/env bash
set -euo pipefail

API_URL="${1:-http://localhost:3001}"
echo "Checking API health at ${API_URL}/health..."

RESPONSE=$(curl -s -w "\n%{http_code}" "${API_URL}/health")
HTTP_STATUS=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_STATUS" -eq 200 ]; then
  echo "✅ API is Healthy (HTTP 200)"
  echo "Response: $BODY"
  exit 0
else
  echo "❌ API check failed with status $HTTP_STATUS"
  echo "Response: $BODY"
  exit 1
fi
