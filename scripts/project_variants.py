import json,hashlib,re,collections, pathlib,sys
assert len(sys.argv)==2, 'Usage: python3 scripts/project_variants.py /path/to/extracted/RUNTIME'
r=pathlib.Path(sys.argv[1]); s=pathlib.Path(__file__).resolve().parents[1]/'src'; load=lambda p:json.loads(p.read_text()); write=lambda p,v:p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n'); bank=load(s/'learning-bank.json'); templates={t['template_id']:t for t in load(r/'template-definitions.json')}; candidates=load(r/'generated-candidate-variants.json'); assert hashlib.sha256((r/'generated-candidate-variants.json').read_bytes()).hexdigest()==load(s/'variant-audit.json')['sourceSha256']; comps={c['id']:c for c in load(s/'daily-metadata.json')['competencies']}
def norm(x):return re.sub(r'\s+','',x.lower().replace('...','…').replace('−','-').replace('–','-').rstrip('.?'))
def visualkey(v):
 if not v:return None
 return tuple((k,tuple(v[k]) if isinstance(v[k],list) else v[k]) for k in sorted(v) if k in ('type','count','groups','members_per_group','terms','missing_index','parts','multiplier','group_a','group_b','extra'))
def key(c,q,v):return (c,norm(q),visualkey(v))
seen={key(q['competency_id'],q['question'],q['visual']) for q in bank['questions']}; records=[]; rejects=[]; counts=collections.Counter(); used={q['id'] for q in bank['questions']}; outtemplates={}
for c in candidates:
 try:
  t=templates[c['template_id']]; i=int(c['template_id'][-2:]); p=c['parameters']; assert set(p)==set(t['variables']); assert c['purpose']=='practice_only' and c['release_status']=='candidate_not_app_runtime'; assert all(type(v)==int and (v in t['variables'][k]['values'] if 'values' in t['variables'][k] else t['variables'][k]['min']<=v<=t['variables'][k]['max']) for k,v in p.items()); assert (c['grade'],c['competency_id'],c['difficulty'])==(t['grade'],t['competency_id'],t['difficulty']); assert comps[c['competency_id']]['grade']==c['grade']; assert c['variant_id'] not in used
  a=p.get('a',0);b=p.get('b',0);n=p.get('n',0);g=p.get('g',0);m=p.get('m',0);miss=p.get('miss',0);step=p.get('step',0);start=p.get('start',0);pos=p.get('pos',0);total=p.get('total',0);k=p.get('k',0);extra=p.get('extra',0)
  ans={1:a*b,2:g*m,3:miss,4:n*b,5:b,6:step*(start+pos+1),7:total-a,8:n,9:g*m,10:a*b,11:a*b*p.get('c',0),12:n*k,13:a+b,14:a*b+extra,15:4*b,16:9*b,17:3*b,18:6*b,19:8*b}[i]
  assert ans==c['answer'] and t['answer_range']['min']<=ans<=t['answer_range']['max']; assert i!=6 or step*(start+5)<=min(100,step*10); assert i!=7 or a<total; assert i!=11 or ans<=500; assert i!=13 or ans<=20
  terms=[step*(start+j+1) for j in range(5)]; vals={**p,'answer':ans,'prod':(miss if i==3 else a)*b,'answer_prod':miss*b,'rest':b-5,'sequence':', '.join('…' if j==pos else str(v) for j,v in enumerate(terms))};
  assert t['question_template'].format(**vals)==c['question'];assert t['explanation_template'].format(**vals)==c['explanation'];assert [x.format(**vals) for x in t['hint_templates']]==c['hints'];assert c['visual_rule']==t['visual_rule']
  v=None
  if i in (2,9):v={'type':'group_array','object':'titik','groups':g,'members_per_group':m}
  if i==4:v={'type':'area_model','parts':[n//10*10,n%10],'multiplier':b}
  if i==10:v={'type':'area_model','parts':[5,b-5],'multiplier':a}
  if i==6:v={'type':'number_line','terms':terms,'missing_index':pos}
  if i==8:v={'type':'object_count','object':'titik','count':n}
  ky=key(c['competency_id'],c['question'],v)
  if ky in seen:rejects.append([c['variant_id'],'duplicate_prompt_visual']);continue
  seen.add(ky);used.add(c['variant_id']);counts[c['grade']]+=1
  # Compact templates with prevalidated substitutions; no runtime formula evaluation.
  fmt={k:vals[k] for k in sorted(set(re.findall(r'\{(\w+)\}',' '.join([t['question_template'],t['explanation_template'],*t['hint_templates']]))))}
  outtemplates[c['template_id']]={'grade':c['grade'],'competency':c['competency_id'],'difficulty':c['difficulty'],'optional':not comps[c['competency_id']]['required_for_path'],'question':t['question_template'],'hints':t['hint_templates'],'explanation':t['explanation_template']}
  records.append([c['variant_id'],c['template_id'],fmt,ans,v])
 except (AssertionError,KeyError,ValueError) as e:rejects.append([c.get('variant_id'),'contract_mismatch'])
assert len(records)==2694 and len(rejects)==53
write(s/'practice-variants.json',{'version':'1.1.4','templates':outtemplates,'records':records});write(s/'variant-audit.json',{'candidates':len(candidates),'activated':len(records),'byGrade':dict(counts),'quarantined':rejects,'sourceSha256':hashlib.sha256((r/'generated-candidate-variants.json').read_bytes()).hexdigest()});print(len(records),counts,collections.Counter(x[1] for x in rejects));print('size', (s/'practice-variants.json').stat().st_size)
