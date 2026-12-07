# KaliKita — CP02 UI foundation (v0.2.0-alpha)
Family mathematics PWA. The UI includes local profiles, onboarding, a read-only competency map and two sample questions. Real learning engine, progress, PIN, backup and RPG assets are not implemented yet. Only grade 1 and 4 material previews are available; profile grade supports 1–12.

## Local quality gate
From the existing `~/kalikita` repository, stop any preview server on port 4173. With existing dependencies and Chromium installed:
```sh
bash scripts/quality-gate.sh
npm run preview -- --host localhost --port 4175 --strictPort
```
Open http://localhost:4175/kalikita/. Use production preview for offline testing. Each origin (including port) has separate local storage. Do not clear site data. If a browser is missing, `npm exec -- playwright install chromium` downloads it at no charge. If the audit fails, investigate rather than running audit fix --force.

## Deployment
Review `git status --short` and staged files, then push main only after local checks pass. GitHub Pages uses GitHub Actions. Never commit child data, `content-local/`, credentials or backups. Only public-safe competency metadata and two sample items are bundled. No sync between devices; data is stored in IndexedDB locally. The app URL is public; the family panel does not yet have a PIN. Use existing free services, no purchases.

## Native PWA
Build generates `dist/sw.js` with a content-hashed precache. Updates are prompted and app-scoped; do not clear storage to resolve stale caches. Device acceptance (Android and iOS/iPadOS, online/offline, update and persistence) remains necessary. Font integration remains deferred; local system fonts are used. See `docs/CP02-FINAL.md` for scope, test checklist and release criteria.
