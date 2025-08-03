#!/usr/bin/env bash
set -euo pipefail
OUT="${1:-/tmp/cis_linux_results.json}"
results=()

# Example check: password max days
max_days=$(awk -F: '/^PASS_MAX_DAYS/{print $2}' /etc/login.defs | tr -d ' ')
pass=$([ "${max_days:-}" != "" ] && [ "$max_days" -le 365 ] && echo true || echo false)
results+=("{\"id\":\"5.5.1\",\"title\":\"Password Max Days <= 365\",\"passed\":$pass,\"evidence\":\"PASS_MAX_DAYS=$max_days\"}")

printf '{ "benchmark":"CIS","os":"%s","profile":"level1_server","results":[%s] }
' "$(grep PRETTY_NAME /etc/os-release | cut -d= -f2 | tr -d \")" "$(IFS=,; echo "${results[*]}")" > "$OUT"
echo "Saved $OUT"
