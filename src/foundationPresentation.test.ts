import {describe,it,expect} from 'vitest';
import {studyDuration,studyPercent,diagnosticCoverage,medalRequirements} from './foundationPresentation';
import {concreteActivity} from './concreteActivities';
import {competencies} from './competencyMap';
import {createSession,currentQuestion,appendAnswer} from './learningEngine';
import {gameProgress,type LearningRewardSession,type LearningRewardEvent,type RewardSession,type RewardEvent} from './gameEngine';
const time=new Date('2026-12-10T08:00:00Z');
const s:LearningRewardSession={id:'training',profileId:'a',grade:4,status:'completed',contentVersion:'1.1.4',policyVersion:'1.1.2',mode:'diagnostic',optional:false};
const e:LearningRewardEvent={sessionId:s.id,profileId:s.profileId,grade:s.grade,contentVersion:s.contentVersion,policyVersion:s.policyVersion,mode:s.mode,localDate:'2026-12-10',value:1};
describe('CP10.1 foundation',()=>{
 it('uses whole minutes and bounded integer progress',()=>{expect([studyDuration(0),studyDuration(46417),studyDuration(60000),studyDuration(119999)]).toEqual(['0 menit','Kurang dari 1 menit','1 menit','1 menit']);expect([studyPercent(46417,20),studyPercent(9999999,20),studyPercent(-10,20)]).toEqual([3,100,0]);});
 it('unlocks the first medal and wooden chest after genuine completed screening',()=>{const g=gameProgress('a',[],[],[],[s],[e]);expect(g).toMatchObject({days:1,coins:5,xp:20,completed:0});expect(g.achievements.find(x=>x.id==='first')?.unlocked).toBe(true);expect(g.achievements.find(x=>x.id==='skill')?.unlocked).toBe(false);});
 it('does not duplicate daily credit across engines or grade',()=>{const d:RewardSession={...s,id:'daily',grade:1};const de:RewardEvent={...e,sessionId:'daily',grade:1,purpose:'competency_evaluation'};expect(gameProgress('a',[d],[de],[],[s,s],[e,e])).toMatchObject({days:1,coins:5,xp:20});});
 it('rejects skipped-only, paused, sibling, wrong grade, wrong mode and optional screening',()=>{for(const [sessions,events] of [[[s],[{...e,value:null}]],[[{...s,status:'paused'}],[e]],[[s],[{...e,profileId:'b'}]],[[s],[{...e,grade:2}]],[[s],[{...e,mode:'practice'}]],[[{...s,optional:true}],[e]]] as [LearningRewardSession[],LearningRewardEvent[]][]){expect(gameProgress('a',[],[],[],sessions,events).days).toBe(0);}});
 it('counts two distinct completion dates and practice without granting formal mastery',()=>{const p={...s,id:'p',mode:'practice',optional:true};expect(gameProgress('a',[],[],[],[s,p],[e,{...e,sessionId:'p',mode:'practice',localDate:'2026-12-11'}])).toMatchObject({days:2,coins:10,completed:0});});
 it('separates attempted diagnostic topics from confirmed results and skips',()=>{let d=createSession('a',4,'diagnostic','d',time);const ids=competencies.filter(c=>c.grade===4&&c.required_for_path).map(c=>c.id);expect(diagnosticCoverage(d,ids)).toMatchObject({attempted:0,confirmed:0});d=appendAnswer(d,currentQuestion(d).accepted_answers[0],100,time);expect(diagnosticCoverage(d,ids)).toMatchObject({attempted:1,confirmed:0});expect(diagnosticCoverage({...d,results:{[d.events[0].competencyId]:'unconfirmed'}},ids).confirmed).toBe(0);expect(diagnosticCoverage({...d,results:{[d.events[0].competencyId]:'verified_for_entry'}},ids).confirmed).toBe(1);});
 it('provides distinct concrete activities for every active competency and requirements for every medal',()=>{const activities=competencies.map(c=>concreteActivity(c.id));expect(activities).toHaveLength(50);expect(activities.every(x=>x&&x.length>30)).toBe(true);expect(new Set(activities).size).toBe(50);expect(Object.keys(medalRequirements)).toHaveLength(5);});
});
