const a=require('node:assert/strict'),w=process.argv[2];
const {adventureJourney}=require(w+'/adventureProgress.js'),{journeyProgress}=require(w+'/journey.js'),d=require(w+'/dailyEngine.js'),e=require(w+'/learningEngine.js');
const cat={...require(w+'/dailyMetadata.js').dailyMetadata,questions:[]},now=new Date('2026-12-10T06:00:00Z');
let paths=0;
for(const grade of [1,2,4,5]){
 const academic=journeyProgress(d.freshProgress('a',grade),cat,undefined),id=academic.positions[0].id,n=grade<=2?12:grade===4?16:20;
 const project=(sessions)=>adventureJourney(academic,sessions,'a',grade);
 let s=e.createSession('a',grade,'practice','run',now,{},id);
 a.equal(project([]).positions[1].status,'locked');
 for(let i=0;i<n;i++){
  s=e.appendAnswer(s,null,100,now);
  const partial=project([{...s,status:'paused'}]);a.equal(partial.positions[0].answered,i+1);a.equal(partial.positions[0].adventureDone,false);a.equal(partial.positions[1].status,'locked');
  s=e.nextItem(s,s.events,now);
 }
 a.equal(s.status,'completed');const j=project(JSON.parse(JSON.stringify([s,s])));a.equal(j.completed,1);a.equal(j.positions[0].percent,100);a.equal(j.positions[0].battles,4);a.equal(j.positions[0].academicPercent,0);a.equal(j.positions[1].status,'active');a.equal(j.positions[1].id,`G${grade}-C02`);a.equal(academic.completed,0);
 for(const invalid of [{...s,profileId:'b'},{...s,grade:grade===1?2:1},{...s,status:'archived'},{...s,mode:'diagnostic'},{...s,positionRun:undefined},{...s,events:s.events.slice(0,-1)}])a.equal(project([invalid]).completed,0);
 const legacy=adventureJourney(journeyProgress({...d.freshProgress('a',grade),completed:{[id]:'2026-12-09'}},cat,undefined),[],'a',grade);a.equal(legacy.positions[0].academicPercent,100);a.equal(legacy.positions[0].adventureDone,false);a.notEqual(legacy.positions[1].status,'locked');paths++;
}
console.log(`PASS R5: ${paths}/4 grades, partial progress, Mini Boss completion, next-pos unlock, profile/grade isolation, backup round trip, academic separation`);
