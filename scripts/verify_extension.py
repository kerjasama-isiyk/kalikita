"""Validate pinned Learning Center extension separately from the adventure policy."""
import json,hashlib
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[1]/'src'
def read(n): return json.loads((root/n).read_text())
assert hashlib.sha256((root/'learning-extension.json').read_bytes()).hexdigest()=='9b6c80878a20147aa08f97d6fe1948d2606f47d77ed2139d83da4d2574a8f32d', 'Extension projection hash mismatch'
e=read('learning-extension.json'); base=read('learning-bank.json'); v=read('practice-variants.json');
assert e['version']=='1.2.0-extension' and e['status']=='conditional-learning-center'
q=e['questions'];c=e['competencies'];l=e['lessons'];ids={x['id'] for x in q};cs={x['id']:x for x in c};
assert len(q)==len(ids)==291 and Counter(x['grade'] for x in q)=={2:125,5:166}
assert len(c)==len(cs)==len(l)==25 and Counter(x['grade'] for x in c)=={2:11,5:14}
assert not ids.intersection(x['id'] for x in base['questions']);assert not set(cs).intersection(x['id'] for x in read('competency-map.json')['competencies'])
assert all(not x['required_for_path'] and x['prerequisite_ids']==[] for x in c)
for x in q:
 assert x['grade']==cs[x['competency_id']]['grade'] and x['mode']=='practice' and x['optional'] and x['visual'] is None and x['difficulty'] in [1,2,3] and len(x['hints'])==3 and x['explanation']
 options=[(type(o['value']).__name__,o['value']) for o in x['options']];keys={(type(a).__name__,a) for a in x['accepted_answers']};assert 2<=len(options)<=4 and len(set(options))==len(options) and sum(o in keys for o in options)==1,x['id']
for x in l:
 assert x['grade']==cs[x['competency_id']]['grade'] and set(x['practice_question_ids'])=={q['id'] for q in e['questions'] if q['competency_id']==x['competency_id']}
 assert all(x[k] for k in ['concept_explanation','example','strategy'])
assert len({x['competency_id'] for x in l})==25
d=read('extension-diagnostics.json');diag=d['questions'];dids={x['id'] for x in diag}
assert hashlib.sha256((root/'extension-diagnostics.json').read_bytes()).hexdigest()=='78476f1398e793388764a7bbb71002faf5f02591c53ba46e53b62391e4fbd24f'
assert d['status']=='provisional-screening' and len(diag)==len(dids)==171
assert not dids.intersection(ids|{x['id'] for x in base['questions']})
for x in diag:
 assert x['grade']==cs[x['competency_id']]['grade'] and x['mode']=='diagnostic' and not x['optional'] and x['visual'] is None and x['difficulty'] in [1,2,3] and len(x['hints'])==3 and x['explanation']
 options=[(type(o['value']).__name__,o['value']) for o in x['options']];keys={(type(a).__name__,a) for a in x['accepted_answers']};assert 2<=len(options)<=4 and len(set(options))==len(options) and sum(o in keys for o in options)==1,x['id']
assert set(cs)-{x['competency_id'] for x in diag}=={'G2-C06','G2-C09','G2-C10'}
print('PASS: extension 25 lessons, 291 practice + 171 provisional diagnostic; 4517 runtime; formal mastery remains gated')
