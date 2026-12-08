"""Check pinned CP08 projection and recompute answers from explicit template parameters (no eval)."""
import json,re
from pathlib import Path
from collections import Counter
s=Path(__file__).resolve().parents[1]/'src'
load=lambda n:json.loads((s/n).read_text())
a=load('practice-variants.json'); audit=load('variant-audit.json'); bank=load('learning-bank.json'); meta=load('daily-metadata.json'); cs={c['id']:c for c in meta['competencies']}; ids={q['id'] for q in bank['questions']}; counts=Counter(); fingerprints=set()
assert a['version']==bank['version']=='1.1.4'; assert len(a['records'])==audit['activated']==2694 and audit['candidates']==2747 and len(audit['quarantined'])==53
for id,t,p,answer,v in a['records']:
 assert re.fullmatch(r'QA-TPL-\d{2}-[0-9a-f]{16}',id) and id not in ids; ids.add(id)
 x=a['templates'][t]; assert x['grade']==cs[x['competency']]['grade'] and x['optional']==(not cs[x['competency']]['required_for_path']); assert 1<=x['difficulty']<=3
 q=x['question'].format(**p); hints=[h.format(**p) for h in x['hints']]; ex=x['explanation'].format(**p); assert len(hints)==3 and all(hints) and q and ex
 i=int(t[-2:]); A=p.get('a',0); B=p.get('b',0); N=p.get('n',0); G=p.get('g',0); M=p.get('m',0)
 expected={1:A*B,2:G*M,3:p.get('miss'),4:N*B,5:B,6:v['terms'][v['missing_index']] if i==6 else None,7:p.get('total',0)-A,8:N if 'n' in p else v['count'] if i==8 else None,9:G*M,10:A*B,11:A*B*p.get('c',0),12:N*p.get('k',0),13:A+B,14:A*B+p.get('extra',0),15:4*B,16:9*B,18:6*B,19:8*B}[i]
 assert type(answer)==int and answer>=0 and expected==answer,(id,p,expected,answer)
 if i in (2,9):assert v['groups']==G and v['members_per_group']==M
 if i==4:assert sum(v['parts'])==N and v['multiplier']==B
 if i==10:assert v['parts']==[5,B-5] and v['multiplier']==A
 if i==6:assert all(y-x==p['step'] for x,y in zip(v['terms'],v['terms'][1:])) and p['sequence']==', '.join('…' if j==v['missing_index'] else str(n) for j,n in enumerate(v['terms']))
 if i==8:assert v['count']==answer
 fp=(x['competency'],q,json.dumps(v,sort_keys=True));assert fp not in fingerprints;fingerprints.add(fp);counts[x['grade']]+=1
assert counts=={1:255,4:2439};assert len(ids)==4055
assert not set(id for id,_ in audit['quarantined'])&ids
print('PASS CP08: 2694 practice-only variants; 53 duplicate candidates quarantined; 4055 total')
