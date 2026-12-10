#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
./node_modules/.bin/tsc --strict --skipLibCheck --target ES2022 --module commonjs --moduleResolution node --resolveJsonModule --esModuleInterop --outDir "$work" src/dailyEngine.ts src/dailyCatalogValidation.ts src/learningEngine.ts src/answerRewards.ts src/gradeReadiness.ts src/lessonRegistry.ts src/answerFeedback.ts src/battleSound.ts src/dailyMetadata.ts src/dailyContent.ts src/gameEngine.ts src/foundationPresentation.ts src/concreteActivities.ts src/journey.ts src/immersivePresentation.ts src/livingWorld.ts src/guidedLessons.ts src/adventureContinuation.ts src/adventureProgress.ts
node - "$work" <<'JS'
const fs=require('node:fs');const w=process.argv[2];const b=require(process.cwd()+'/src/learning-bank.json');const m=require(process.cwd()+'/src/daily-metadata.json');fs.writeFileSync(w+'/catalog.json',JSON.stringify({...m,questions:b.questions.map(q=>({...q,recall_fact_id:m.recallByQuestion[q.id]??null}))}));
const v=require(w+'/dailyCatalogValidation.js').validateDailyCatalog(JSON.parse(fs.readFileSync(w+'/catalog.json')));if(!v.ok)throw Error(v.errors.join('; '));
JS
node scripts/daily-domain-check.cjs "$work/dailyEngine.js" "$work/catalog.json"
node scripts/loader-domain-check.cjs "$work/learningEngine.js"
node scripts/extension-domain-check.cjs "$work/learningEngine.js"
node scripts/variant-domain-check.cjs "$work/learningEngine.js" "$work/practiceVariants.js" "$work/answerRewards.js" "$work/catalog.json"
node scripts/quick-training-domain-check.cjs "$work/learningEngine.js"

node scripts/parity-domain-check.cjs "$work/gradeReadiness.js" "$work/learningEngine.js" "$work/lessonRegistry.js"

node scripts/academic-runtime-check.cjs "$work"

node scripts/foundation-domain-check.cjs "$work"

node scripts/immersive-domain-check.cjs "$work"

node scripts/pedagogical-domain-check.cjs "$work"

node scripts/position-adventure-domain-check.cjs "$work"

node scripts/adventure-progression-domain-check.cjs "$work"
