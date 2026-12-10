const assert=require('node:assert/strict');
const w=process.argv[2];
const {guidedLessons,guideChoices,guideVisualIds}=require(w+'/guidedLessons.js');
const {adventureAction}=require(w+'/adventureContinuation.js');
const {questions,pickPractice}=require(w+'/learningEngine.js');
const {competencies}=require(w+'/competencyMap.js');
const {defaultLearningPreferences}=require(w+'/parentPolicy.js');
const academic=require(w+'/academic-runtime.json');
const ids=Object.keys(guidedLessons).sort();assert.deepEqual(ids,competencies.map(c=>c.id).sort());
const positions=new Set();
for(const [id,l] of Object.entries(guidedLessons)){
 assert.ok(l.intro&&l.worked&&l.prompt&&l.equation&&l.explain,id);
 assert.ok(l.rows.length||l.visual||guideVisualIds.includes(id),id);
 assert.equal(l.options.length,4,id);assert.equal(new Set(l.options).size,4,id);
 const opts=guideChoices(id,l.options);assert.equal(opts.filter(x=>x===l.answer).length,1,id);positions.add(opts.indexOf(l.answer));
}
assert.equal(positions.size,4);
// Independent expected answers for newly authored extension examples.
const expected2=[24,46,13,8,3,'seperempat','hijau',3,3,'kiri','pisang'];
const expected5=[7000,11330,130,17500,24,'4/6','1/4','0,40',8,24,28,35,'D4','Rabu'];
for(const [g,arr] of [[2,expected2],[5,expected5]])arr.forEach((v,i)=>assert.equal(guidedLessons[`G${g}-C${String(i+1).padStart(2,'0')}`].answer,v));
for(const g of [1,2,4,5]){
 const s=defaultLearningPreferences(g);
 assert.equal(adventureAction(true,'no_eligible_items',s,false),'practice');
 assert.equal(adventureAction(true,'session_limit_or_complete',s,false),'daily');
 assert.equal(adventureAction(false,undefined,s,false),'daily');
 assert.equal(adventureAction(true,'no_eligible_items',s,true),'blocked');
 assert.equal(adventureAction(true,'no_eligible_items',{...s,continuous:false},false),'blocked');
}
const excluded=new Set(Object.values(academic.guided).map(g=>g.guided_practice_candidate_id));
for(const c of competencies.filter(c=>[2,5].includes(c.grade))){
 const used=[];for(let i=0;i<100;i++){const q=pickPractice(c.grade,c.id,2,used,[],true);if(!q)break;assert.ok(!excluded.has(q.id),q.id);used.push(q.id);}assert.ok(used.length,c.id);
}
assert.equal(questions.length,4600);assert.equal(new Set(questions.map(q=>q.id)).size,4600);
console.log('PASS R3: 50 guided lessons, 25 independent extension answers, four answer positions, 25 legacy guided exclusions, four-grade continuation matrix, 4600 preserved IDs');
