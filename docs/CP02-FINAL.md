# CP02.7–CP02.8 — Final UI & Grand Quality Gate
Version: 0.2.0-alpha. Baseline 0.2.0-alpha.6. Status: candidate, not certified until tests are run.

- Responsive layouts at 320–1440 px; keyboard focus on major view transitions and onboarding steps; touch targets, contrast and reduced motion polish.
- Existing 22 unit tests and 15 browser tests retained; three new browser tests (18 total expected). No dependency, schema, content, native worker, or RPG asset changes.
- Font integration deferred: current system fallback remains. No external font/CDN. No claim of full WCAG conformance; screen reader, real touch and orientation require manual validation.
- `bash scripts/quality-gate.sh`: full and production audit, local master integrity, unit tests, typecheck, production build, exact dist cache/hash and 750 KiB budget check, Playwright, diff whitespace check. This script is local only: private master archive is not committed.
- Existing public Pages workflow unchanged; verify GitHub Actions after pushing. Before push, check `git status --short` and staged files. Never commit child data or content-local, backups, or credentials.
- Manual local acceptance: welcome/profile creation, profile management, change grade and material separately, map, sample arena, hints, mute and drawing, completion, no horizontal scrolling at 320/390/430/768/1024/1440, keyboard tab and visible focus, reduced motion. Test using synthetic profiles.
- Deployment: after local gate passes, commit reviewed source and lockfile; push main; check Actions; open deployed URL. On Android Chrome and iOS/iPadOS Safari install via home screen, load online, verify old profiles are retained, accept update if shown, then enable airplane mode and disable Wi-Fi, reopen installed app, verify profile save, map, arena, scratchpad, audio and persistence after reconnect. Repeat orientation portrait/landscape. Do not clear site data. No sync between devices.
- CP02 is UI foundation, not a learning release. Master bank, mastery, XP, PIN, backup and cross-grade content remain future checkpoints. No new material or RPG integration.
