#!/usr/bin/env bash
set -euo pipefail
TARGETS="${1:-127.0.0.1}"
OUT="${2:-/tmp/nmap-scan.xml}"
nmap -sV --script=vuln -oX "$OUT" $TARGETS
echo "Nmap scan saved to $OUT"
