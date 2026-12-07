#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
printf '\n=== CP02 local quality gate ===\n'
npm pkg get version
npm audit
npm audit --omit=dev
npm run content:verify
npm run check
python3 scripts/verify_dist.py
npm exec -- playwright test
git diff --check
printf '\nPASS: CP02 LOCAL AUTOMATED QUALITY GATE. Physical device tests and deployment still pending.\n'
