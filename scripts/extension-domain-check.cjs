const a=require('node:assert/strict'),e=require(process.argv[2]);const now=new Date('2026-12-09T00:00:00Z');
const ext=e.extensionQuestions;let paths=0;
for(const grade of [2,5]){
 a.equal(e.coreOrder(grade).length,grade===2?11:13);a.equal(e.createSession('p',grade,'diagnostic','screen',now).status,'active');
 for(const c of new Set(ext.filter(q=>q.grade===grade).map(q=>q.competency_id))){
  let s=e.createSession('p',grade,'practice',c,now,{},c);let count=0;
  while(s.status==='active'&&count++<30){let q=e.currentQuestion(s);a.equal(q.grade,grade);a.equal(q.competency_id,c);a.equal(q.mode,'practice');a.equal(e.shuffledOptions(q,s.id).filter(o=>e.isAccepted(q,o.value)).length,1);s=e.appendAnswer(s,q.accepted_answers[0],10,now);s=e.nextItem(s,[],now);}
  a.equal(s.status,'completed');a.equal(s.events.length,grade===2?12:20);a.deepEqual(s.results,{});a.equal(new Set(s.events.map(x=>x.id)).size,s.events.length);a.ok(s.queue.every((id,i)=>i===0||id!==s.queue[i-1]));paths++;
 }
}
console.log('PASS Learning Center: '+paths+' topic practice paths, grades isolated, formal mastery separate from practice');
for(const grade of [1,4]) for(const variant of ['correct','wrong','mixed','skip','assisted']) for(const compact of [false,true]){
 let s=e.createSession('p',grade,'diagnostic','diag',now);if(compact)s.diagnosticStrategy='compact-v1';else delete s.diagnosticStrategy;let loops=0;
 while(!['completed','content_error'].includes(s.status)&&loops++<250){if(s.status==='paused')s={...s,status:'active',segmentMs:0,segmentCount:0};let q=e.currentQuestion(s),bad=q.options?.find(o=>!q.accepted_answers.includes(o.value))?.value??(q.accepted_answers[0]===0?1:0);if(variant==='assisted')s={...s,hintCount:1};s=e.appendAnswer(s,variant==='skip'?null:variant==='wrong'||variant==='mixed'&&loops%2?bad:q.accepted_answers[0],10,now);s=e.nextItem(s,[],now);}
 a.equal(s.status,'completed');a.equal(Object.keys(s.results).length,e.coreOrder(grade).length);a.equal(s.queue.length,new Set(s.queue).size);if(compact&&variant==='correct')a.ok(Object.values(s.results).every(v=>v==='verified_for_entry'));if(compact&&variant==='wrong')a.ok(Object.values(s.results).every(v=>v==='remedial'));if(compact&&['skip','assisted','mixed'].includes(variant))a.ok(Object.values(s.results).every(v=>v!=='verified_for_entry'));console.log(grade,variant,compact?'compact':'legacy',s.events.length,e.recommend(grade,s.results));
}
