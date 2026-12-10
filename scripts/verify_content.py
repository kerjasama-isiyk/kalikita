"""Verify pinned runtime projection. Optional original candidate archive checksum; no raw archive needed in public repo."""
import hashlib,json,sys,zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]; src=root/'src'
def load(n):return json.loads((src/n).read_text())
bank=load('learning-bank.json'); meta=load('daily-metadata.json'); side=load('question-metadata.json'); baseline=load('content-baseline.json')
if '--release' in sys.argv:
 pkg=json.loads((root/'package.json').read_text()); version=pkg['version']; revision=pkg['kalikitaCheckpoint']
 approval=root/'release-approval.json'
 preview=root/'family-preview-approval.json'
 if approval.is_file():
  a=json.loads(approval.read_text());assert a=={'version':version,'content':'1.1.4','academic':'1.3.0','revision':revision,'localQualityGate':True,'manualAcceptance':True,'physicalDevice':True}, 'STOP: incomplete release approval'
 else:
  assert preview.is_file(), 'STOP: CP08 technical release or family preview not approved'
  a=json.loads(preview.read_text());assert a=={'version':version,'content':'1.1.4','academic':'1.3.0','revision':revision,'releaseType':'family-preview','localQualityGate':True,'manualAcceptance':True,'physicalDevice':False}, 'STOP: incomplete family preview approval'
  print('FAMILY PREVIEW: physical device acceptance pending')
for n,h in load('content-integrity.json').items(): assert hashlib.sha256((src/n).read_bytes()).hexdigest()==h,n
assert bank['version']==meta['version']==baseline['version']=='1.1.4'
assert baseline['status']=='user_approved_pending_runtime' # explicit release approval checked separately
assert bank['policy']['version']==meta['policyVersion']=='1.1.2'
assert bank['sourceSha256']==baseline['archiveSha256']
q=bank['questions']; ids={x['id'] for x in q}; assert len(ids)==len(q)==1361
assert sum(x['mode']=='practice' for x in q)==1231 and sum(x['mode']=='diagnostic' for x in q)==130
assert ids=={x['question_id'] for x in side}==set(meta['recallByQuestion'])
assert len(meta['competencies'])==25 and len(meta['facts'])==78
for x in q:
 assert x['difficulty'] in (1,2,3) and x['accepted_answers'] and len(x['hints'])==3 and x['explanation'],x['id']
 if x['options'] is not None:
  values=[(type(o['value']).__name__,o['value']) for o in x['options']]; keys={(type(a).__name__,a) for a in x['accepted_answers']}
  assert len(values)==len(set(values)) and sum(v in keys for v in values)==1,x['id']
if len(sys.argv)>1 and sys.argv[1]!='--release':
 archive=Path(sys.argv[1]).expanduser();assert hashlib.sha256(archive.read_bytes()).hexdigest()==baseline['archiveSha256']
 with zipfile.ZipFile(archive) as z:assert z.testzip() is None
 print('PASS original candidate archive')
print('PASS pinned v1.1.4: 1361 static, 25 competencies, 78 facts; user approved; runtime checks required')
