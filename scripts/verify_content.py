"""Verify exact baseline archive without extracting or executing it."""
from pathlib import Path
import hashlib, json, zipfile, sys
root = Path(__file__).resolve().parents[1]
archive = Path(sys.argv[1]).expanduser() if len(sys.argv)>1 else root/'content-local/master-v1.1.1.zip'
expected = json.loads((root/'src/content-baseline.json').read_text())
actual = hashlib.sha256(archive.read_bytes()).hexdigest()
if actual != expected['archiveSha256']: raise SystemExit('FAIL: SHA-256 mismatch')
with zipfile.ZipFile(archive) as z:
    if z.testzip() is not None: raise SystemExit('FAIL: ZIP CRC')
    prefix='kalikita-learning-content/data/'
    def read(p): return json.loads(z.read(prefix+p))
    checks = {'grade_1/questions.json':522,'grade_1/diagnostics.json':50,'grade_4/questions.json':839,'grade_4/diagnostics.json':80,'competencies.json':25,'question_templates.json':19,'multiplication_facts.json':78}
    records=[]
    for path,count in checks.items():
        data=read(path)
        if len(data)!=count: raise SystemExit(f'FAIL: {path} count {len(data)} != {count}')
        if path.endswith(('questions.json','diagnostics.json')): records.extend(data)
        print(f'PASS {path}: {count}')
    if len({q['id'] for q in records})!=len(records): raise SystemExit('FAIL duplicate ID')
    if read('learning_policy.json')['version'] != expected['version']: raise SystemExit('FAIL policy version')
print('PASS baseline v1.1.1; SHA-256:',actual)
print('Integrity only; semantic and pedagogical acceptance pending.')
