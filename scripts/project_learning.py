"""Compatibility entrypoint: final candidate projection is pinned; do not regenerate old v1.1.1 variants."""
import runpy,sys
from pathlib import Path
if sys.argv[1:]!=['--check']:raise SystemExit('Use --check; projection is pinned to audited candidate checkpoint.')
sys.argv=[sys.argv[0]];runpy.run_path(str(Path(__file__).with_name('verify_content.py')),run_name='__main__')
