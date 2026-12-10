const a=require('node:assert/strict'),w=process.argv[2];
const e=require(w+'/learningEngine.js'),p=require(w+'/positionAdventure.js'),c=require(w+'/competencyMap.js'),r=require(w+'/answerRewards.js'),d=require(w+'/dailyEngine.js');
const academic=require(w+'/academic-runtime.json'),excluded=new Set(Object.values(academic.guided).map(g=>g.guided_practice_candidate_id));
const now=new Date('2026-12-10T06:00:00Z');let paths=0,repeatPaths=0;const stages=new Set();
for(const grade of [1,2,3,4,5,6])a.equal(p.positionSize(grade),grade<=2?3:grade<=4?4:5);
for(const topic of c.competencies)for(const strategy of ['correct','wrong','assisted','mixed']){
 const g=topic.grade;const start=e.createSession('p',g,'practice',`${topic.id}-${strategy}`,now,{},topic.id,[],true);a.ok(start.positionRun.guidePending);a.throws(()=>e.appendAnswer(start,null,1,now));
 let s={...start,positionRun:{...start.positionRun,guidePending:false}};const size=s.positionRun.perBattle,cap=size*4;const seen=new Set(),pool=e.questions.filter(q=>q.competency_id===topic.id&&q.mode!=='diagnostic'&&!excluded.has(q.id)&&(s.optional||!q.optional));let expected=s.desired;
 for(let i=0;i<cap;i++){
  const stage=p.positionStage(s.positionRun,i);a.equal(stage.stage,Math.floor(i/size));a.equal(stage.boss,i>=3*size);stages.add(stage.stage);a.equal(s.desired,expected);
  const q=e.currentQuestion(s);a.equal(q.competency_id,topic.id);a.ok(pool.some(x=>x.id===q.id));if(seen.has(q.id)){a.equal(seen.size,pool.length);a.notEqual(s.queue[i-1],q.id);}seen.add(q.id);
  a.equal(e.answered(s),undefined);if(strategy==='assisted')s={...s,hintCount:1};const value=strategy==='wrong'||strategy==='mixed'&&i%2===0?null:q.accepted_answers[0];s=e.appendAnswer(s,value,120000,now);a.equal(e.answered(s).id,`${s.id}:${i}`);a.throws(()=>e.appendAnswer(s,value,1,now));if((i+1)%size===0&&i+1<cap)expected=p.nextBattleDifficulty(expected,s.events.slice(-size).map(x=>x.outcome));
  // Serialize each saved stage exactly as IndexedDB/backup does, then resume without re-answering.
  s=JSON.parse(JSON.stringify(s));a.equal(e.answered(s).id,`${s.id}:${i}`);s=e.nextItem(s,s.events,now);
 }
 a.equal(s.status,'completed');a.equal(s.events.length,cap);a.deepEqual(s.results,{});a.equal(new Set(s.events.map(x=>x.id)).size,cap);a.equal(Object.keys(d.freshProgress('p',g).completed).length,0);if(seen.size<cap)repeatPaths++;
 const logs=[{source:'learning',sessions:[s],events:s.events}];const xp=r.answerReward('p',logs).answerXP;const again=r.answerReward('p',[{...logs[0],events:[...s.events,...s.events]}]).answerXP;a.equal(again,xp);if(strategy==='wrong')a.equal(xp,0);
 const replay=e.createSession('p',g,'practice','replay',now,{},topic.id,s.events);if(seen.size<pool.length)a.ok(!seen.has(replay.queue[0]));paths++;
}
a.equal(stages.size,4);a.equal(paths,200);a.equal(e.questions.length,4600);
a.equal(p.nextBattleDifficulty(1,['C','C','C']),2);a.equal(p.nextBattleDifficulty(2,['W','H','W']),1);a.equal(p.nextBattleDifficulty(2,['C','C','W']),2);
// Historical sessions retain their legacy cap/time behavior and are not migrated mid-run.
let old=e.createSession('p',4,'practice','old',now);delete old.positionRun;old=e.nextItem(e.appendAnswer(old,null,20*60000,now),[],now);a.equal(old.status,'completed');
console.log(`PASS R4: ${paths} paths / 50 topics / four stages; ${repeatPaths} paths require controlled recycling; replay, persisted cursor, adaptive difficulty, XP and legacy session checks`);
