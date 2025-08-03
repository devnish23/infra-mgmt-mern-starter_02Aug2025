#!/usr/bin/env bash
set -euo pipefail
OUT="${1:-/tmp/offline-inventory.json}"
HOST=$(hostname)
OS=$(grep PRETTY_NAME /etc/os-release | cut -d= -f2 | tr -d ")
apps=()

# Examples: detect versions
if command -v ansible >/dev/null 2>&1; then
  v=$(ansible --version | head -n1 | awk '{print $3}')
  apps+=("{\"vendorKey\":\"redhat\",\"product\":\"ansible-core\",\"version\":\"$v\"}")
fi
if command -v rpm >/dev/null 2>&1; then
  if rpm -q kernel >/dev/null 2>&1; then
    k=$(rpm -q kernel | tail -n1)
    apps+=("{\"vendorKey\":\"redhat\",\"product\":\"RHEL\",\"version\":\"$k\"}")
  fi
fi

printf '{ "hostname":"%s","os":"%s","apps":[%s] }
' "$HOST" "$OS" "$(IFS=,; echo "${apps[*]-}")" > "$OUT"
echo "Saved $OUT"
