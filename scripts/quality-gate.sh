#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
printf '\n=== CP03 FINAL CANDIDATE local quality gate ===\n'
npm pkg get version
npm audit
npm audit --omit=dev
npm run content:verify
python3 scripts/project_learning.py --check
bash scripts/run-domain-checks.sh
npm run check
python3 scripts/verify_dist.py
npm exec -- playwright test
git diff --check
printf '\nPASS: CP03 FINAL CANDIDATE LOCAL AUTOMATED QUALITY GATE. Human content approval, physical device tests and deployment still pending.\n'
