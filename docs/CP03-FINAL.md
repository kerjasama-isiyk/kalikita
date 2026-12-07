# CP03 final development candidate
- Master 1.1.2 static projection, 1361 items. All old/new generated variants held. No claim of human content approval.
- Additive IndexedDB v4; old v3 events retained. Incompatible active/paused sessions archived when opening a new session; old diagnostics excluded from entry and old practice events excluded from adaptive difficulty. Do not downgrade or clear browser storage. Source backup is not a data backup.
- Daily lesson, scheduled fact review, mastery evidence, date limits, progress analytics, unscored practice retry. Retry UI ephemeral; no extra mastery credit. Diagnostic remains first attempt.
- Existing test suite retained; intentional count/version assertions updated. Candidate banner and deployment guard deliberate. Runtime candidate must undergo educator review and device testing before approval. No production approval implied by technical test results.
- Dependencies unchanged. `bash scripts/quality-gate.sh`; optional original archive verification `python3 scripts/verify_content.py /path/to/master.zip`.
