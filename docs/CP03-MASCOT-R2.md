# CP03 R2 — Kiko mascot refresh

Baseline: v0.3.0-alpha with R1 applied. Version stays v0.3.0-alpha; panel shows + R2.

Nine transparent 288×288 WebP files converted from the user-supplied PNG originals. Source zip remains untouched. The smile pose is the static Kiko avatar; other existing avatar identities and brand/PWA icons are unchanged. Welcome, reading, thinking, hint, encourage, excited, celebrate and rest are contextual. Knight, magic-staff and surprised remain outside runtime. Animations are one-shot CSS transforms (not frame-by-frame or lip-sync); reduced-motion disables them. No CDN, backend or dependencies.

Database v4, master v1.1.2 and candidate deployment guard unchanged. Existing 2 MiB precache ceiling retained, verify actual build. Run `bash scripts/quality-gate.sh`; expected browser count 24, unit count unchanged. Browser/device and pedagogical approval remain required.
