const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),w=process.argv[2];
const {regionStories,regionForTopics,opponentName}=require(path.join(w,'livingWorld.js'));
const {regions,gameProgress}=require(path.join(w,'gameEngine.js'));
const {rewardDelta,hasReward,earnedChests,nearMiss,effortCopy}=require(path.join(w,'immersivePresentation.js'));
const r=require('../src/game-assets.json'),routes=require('../src/encounter-registry.json');
assert.deepEqual(Object.keys(regionStories).sort(),regions.map(r=>r.id).sort());
const assets=new Set(r.assets.map(a=>a.path));for(const region of regions){assert.equal(regionForTopics(region.ids).id,region.id);let s=regionStories[region.id];assert.ok(s.mission&&s.voice&&s.speaker);for(const x of [s.npc,s.background].filter(Boolean))assert.ok(assets.has(`game/rpg/AS24/${x}.webp`));}assert.equal(regionForTopics([]),undefined);assert.equal(regionForTopics([regions[0].ids[0],regions[1].ids[0]]),undefined);
for(const route of Object.values(routes)){assert.notEqual(opponentName(route[1],route[2]),route[2]?'Penjaga wilayah':'Monster penjaga');}
const s={id:'s',profileId:'a',grade:1,status:'completed',contentVersion:'1.1.4',policyVersion:'1.1.2',mode:'diagnostic',optional:false},e={profileId:'a',grade:1,sessionId:'s',localDate:'2026-12-10',value:2,contentVersion:'1.1.4',policyVersion:'1.1.2',mode:'diagnostic'};
const before=gameProgress('a',[],[],[]),after=gameProgress('a',[],[],[],[s],[e]);const first=rewardDelta(before,after);assert.equal(first.coins,5);assert.equal(first.xp,20);assert.deepEqual(first.chests.map(c=>c.kind),['wooden']);assert.deepEqual(first.medals.map(m=>m.id),['first']);assert.equal(hasReward(rewardDelta(after,after)),false);assert.equal(hasReward(rewardDelta(before,gameProgress('a',[],[],[],[s],[{...e,value:null}]))),false);assert.equal(hasReward(rewardDelta(before,gameProgress('b',[],[],[],[s],[e]))),false);
assert.deepEqual(earnedChests({...before,days:10}).map(c=>c.kind),['wooden','silver','legendary']);assert.deepEqual(earnedChests({...before,completed:5}).map(c=>c.kind),['golden','crystal']);
for(const [v,a] of [[420,[419]],[418,[419]]])assert.ok(nearMiss(v,a));for(const [v,a] of [[null,[419]],['420',[419]],[421,[419]],[419,[419]],[420,[419,422]],[1,['2']]])assert.equal(nearMiss(v,a),'');assert.ok(effortCopy(2,1,4).includes('2 dari 4'));
for(const kind of ['wooden','silver','golden','crystal','legendary'])for(const state of ['closed','opening','opened'])assert.ok(assets.has(`game/rpg/AS18/chest-${kind}-${state}.webp`));
console.log('PASS CP10.4 10 region stories, 50 encounter names, reward receipts, profile isolation, 15 chest frames, near-miss guards');
