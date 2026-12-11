#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
printf '\n=== CP10.6 R4 HOTFIX GROUP CLARITY AND ARENA PROPORTIONS local quality gate ===\n'
npm pkg get version
npm audit
npm audit --omit=dev
npm run content:verify
python3 scripts/verify_game.py
python3 scripts/verify_variants.py
python3 scripts/verify_extension.py
python3 scripts/project_learning.py --check
bash scripts/run-domain-checks.sh
npm run check
python3 scripts/verify_dist.py
npm exec -- playwright test
git diff --check
printf '\nPASS: CP10.6 R4 HOTFIX GROUP CLARITY AND ARENA PROPORTIONS LOCAL AUTOMATED QUALITY GATE. Physical device tests and deployment still pending.\n'
