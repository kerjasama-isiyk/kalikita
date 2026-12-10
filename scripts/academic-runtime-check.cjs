const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const w=process.argv[2],e=require(path.join(w,'dailyEngine.js')),l=require(path.join(w,'learningEngine.js')),r=require(path.join(w,'gradeReadiness.js')),v=require(path.join(w,'dailyCatalogValidation.js')),m=require(path.join(w,'dailyMetadata.js')).dailyMetadata;
const root=path.join(process.cwd(),'academic/staging/v1.3.0');const read=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
for(const line of fs.readFileSync(path.join(root,'SHA256SUMS.txt'),'utf8').trim().split(/\r?\n/)){const h=line.match(/^([a-f0-9]{64})\s+\*?(.+)$/);a.ok(h);const file=path.resolve(root,h[2]);a.ok(file.startsWith(root+path.sep));a.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),h[1],h[2]);}
const raw=read('DATA/runtime_question_append_candidate.json'),original=[...raw['learning-extension.json'].questions,...raw['extension-diagnostics.json'].questions];for(const q of original){const actual=l.getQuestion(q.id);const expected={...q};
 if (['AP-G5-C13-P06','AP-G5-C13-P07'].includes(q.id)) {
   const [start,move] = q.id.endsWith('06')
     ? ['C3','dua petak ke kanan lalu satu ke bawah']
     : ['F5','dua petak ke kiri dan tiga petak ke atas'];
   expected.visual={type:'coordinate_grid',columns:8,rows:8,start};
   expected.question=`Dari ${start}, bergerak ${move}. Tiba di petak mana?`;
 }
 a.deepEqual({...actual,optional:q.optional},expected,q.id);}
const cat=require(path.join(w,'dailyContent.js')).prepareDailyContent(m).catalog;a.equal(cat.questions.length,1906);a.equal(l.questions.length,4600);a.equal(new Set(l.questions.map(q=>q.id)).size,4600);const valid=v.validateDailyCatalog(cat);a.ok(valid.ok,valid.errors.join('; '));
const guided=read('DATA/guided_learning_supplement.json'),evals=new Map(read('DATA/evaluation_metadata_candidate.json').map(q=>[q.question_id,q]));
const cs=cat.competencies.filter(c=>[2,5].includes(c.grade));a.equal(cs.length,25);let visual=0;
for(const c of cs){a.ok(!c.evaluation_question_ids.includes(guided[c.id].guided_practice_candidate_id));const groups=c.evaluation_question_ids.map(id=>evals.get(id)?.equivalence_group_id??id);a.equal(new Set(groups).size,groups.length);a.ok(groups.length>=10);for(const t of c.required_evidence_types){const ids=c.evidence_question_ids[t];a.ok(ids.some(id=>c.evaluation_question_ids.includes(id)));if(t.startsWith('diagram_')||t==='table_interpretation'){for(const id of ids)a.ok(l.getQuestion(id).visual);}}a.ok(cat.questions.filter(q=>q.grade===c.grade&&q.competency_id===c.id&&q.mode==='diagnostic').length>=5);}
for(const q of l.questions){const bad=q.options?q.options.find(o=>!q.accepted_answers.includes(o.value))?.value:(()=>{let n=0;while(q.accepted_answers.includes(n))n++;return n;})();a.notEqual(bad,undefined,q.id);a.equal(l.outcome(q,bad,0),'W',q.id);a.equal(l.outcome(q,null,0),'W');a.equal(l.outcome(q,q.accepted_answers[0],0),'C');a.equal(l.outcome(q,q.accepted_answers[0],1),'H');if(/^AP-.*-V\d+$/.test(q.id)){a.ok(q.visual);visual++;}}
a.equal(visual,7);console.log('PASS source integrity, 76 supplier questions checked including 2 map revisions, 7 original visual items, 25 guided exclusions, 4600 answer checks');
let paths=0;const day='2026-12-10';
for(const grade of [2,5])for(const pattern of ['correct','wrong','skip','assisted','mixed']){
 let p=e.freshProgress('p'+grade,grade),date=day,count=0;const core=cs.filter(c=>c.grade===grade&&c.required_for_path).length;
 for(let i=0;i<(['correct','mixed'].includes(pattern)?180:4);i++,date=e.addDays(date,1)){
 p=e.planAfterLesson(e.startDaily(p,cat,date,'s'+i),cat,date);let s=p.sessions.at(-1);a.ok(s.queue.length<=m.gradeRules[grade].cap);a.equal(new Set(s.queue.map(q=>q.questionId)).size,s.queue.length);while(s.status==='active'){const q=l.getQuestion(s.queue[s.cursor].questionId);a.equal(q.grade,grade);const bad=q.options.find(o=>!q.accepted_answers.includes(o.value)).value;if(pattern==='assisted')p=e.openHint(p);const val=pattern==='skip'?null:pattern==='wrong'||pattern==='mixed'&&count%13===0?bad:q.accepted_answers[0];p=e.submitDaily(p,cat,date,val,10);p=e.advanceDaily(p,cat);s=p.sessions.at(-1);count++;}if(Object.keys(p.completed).length===core)break;
 }
 if(['correct','mixed'].includes(pattern)){a.equal(Object.keys(p.completed).length,core,`${grade} ${pattern}`);a.ok(p.events.some(x=>x.purpose==='concept_review'));}else a.equal(Object.keys(p.completed).length,0);a.equal(Object.keys(p.facts).length,0);console.log('PASS runtime daily',grade,pattern,Object.keys(p.completed).length+'/'+core,count,'items');paths++;
}
// Verify review intervals, independent vs assisted, no false mastery, and date rollback.
for(const grade of [2,5]){const c=cs.find(c=>c.grade===grade&&c.required_for_path&&!c.prerequisite_ids.length);let p=e.freshProgress('review',grade);p={...p,completed:{[c.id]:day}};a.equal(e.dueConcepts(p,cat,day).length,0);let date=day;for(const [i,interval] of [1,3,7,14,30].entries()){date=e.addDays(date,interval);a.equal(e.dueConcepts(p,cat,e.addDays(date,-1)).length,0);a.equal(e.dueConcepts(p,cat,date).length,1);p={...p,events:[...p.events,{id:'r'+i,sequence:i+1,sessionId:'s'+i,questionId:c.evaluation_question_ids[i],competencyId:c.id,purpose:'concept_review',outcome:'C',localDate:date,durationMs:1,contentVersion:cat.version,policyVersion:cat.policyVersion,hintCount:0,value:1}]};a.equal(e.evidence(p,c,cat.version,cat.policyVersion).items,0);a.equal(e.dueConcepts(p,cat,date).length,0);}
 const bad={...p.events.at(-1),id:'bad',sequence:6,localDate:e.addDays(date,30),outcome:'W',value:null};p={...p,events:[...p.events,bad]};a.equal(e.dueConcepts(p,cat,bad.localDate).length,0);a.equal(e.dueConcepts(p,cat,e.addDays(bad.localDate,1)).length,1);a.equal(e.dueConcepts({...p,maxDate:e.addDays(bad.localDate,2)},cat,e.addDays(bad.localDate,1)).length,0);
}console.log('PASS',paths,'actual daily paths; concept review 1/3/7/14/30, wrong resets to next day, no mastery from review');
