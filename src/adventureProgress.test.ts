import {describe,it,expect} from 'vitest';
import {adventureJourney} from './adventureProgress';
import {journeyProgress} from './journey';
import {freshProgress,type Catalog} from './dailyEngine';
import {createSession,appendAnswer,nextItem,type Session} from './learningEngine';
import {dailyMetadata} from './dailyMetadata';
import type {Grade} from './grades';
const cat:Catalog={...dailyMetadata,questions:[]};
const now=new Date('2026-12-10T06:00:00Z');
function play(grade:Grade,count:number,finish=true){let s=createSession('a',grade,'practice','pos',now,{},`G${grade}-C01`);for(let i=0;i<count;i++){s=appendAnswer(s,null,100,now);if(i+1<count||finish)s=nextItem(s,s.events,now);}return s;}
function projection(grade:Grade,sessions:Session[],completed:Record<string,string>={}){return adventureJourney(journeyProgress({...freshProgress('a',grade),completed},cat,undefined),sessions,'a',grade);}
describe('R5 adventure projection',()=>{
 it('unlocks second pos across all four grades without granting mastery, even on skipped-only rounds',()=>{for(const g of [1,2,4,5] as const){const n=g<=2?12:g===4?16:20;const s=play(g,n);const j=projection(g,[s]);expect(s.status).toBe('completed');expect(j.positions[0]).toMatchObject({adventureDone:true,academicDone:false,academicPercent:0,percent:100,battles:4,answered:n});expect(j.positions[1].status).toBe('active');expect(j.completed).toBe(1);}});
 it('restores partial runs, and final feedback without advance does not complete a pos',()=>{const s=play(2,3,false);const j=projection(2,[{...s,status:'paused'}]);expect(j.positions[0]).toMatchObject({adventureDone:false,battles:1,answered:3,percent:25});expect(j.positions[1].status).toBe('locked');const pending=projection(2,[play(2,12,false)]);expect(pending.positions[0]).toMatchObject({percent:99,adventureDone:false});});
 it('ignores sibling, other grade, archived, diagnostic and legacy non-position sessions',()=>{const s=play(2,12);const j=projection(2,[{...s,profileId:'b'},{...s,grade:1},{...s,status:'archived'},{...s,mode:'diagnostic'},{...s,positionRun:undefined}]);expect(j.completed).toBe(0);expect(j.positions[1].status).toBe('locked');});
 it('retains prior completion on replay and counts each pos once after JSON backup round trip',()=>{const s=play(2,12);const j=projection(2,JSON.parse(JSON.stringify([s,{...s,id:'replay'},play(2,3)])));expect(j.completed).toBe(1);expect(j.positions[0].percent).toBe(100);});
 it('preserves prior academic mastery without inventing battle history and unlocks prerequisites',()=>{const j=projection(2,[],{'G2-C01':'2026-12-09'});expect(j.positions[0]).toMatchObject({academicDone:true,academicPercent:100,adventureDone:false,percent:0});expect(j.positions[1].status).toBe('available');expect(j.completed).toBe(0);});
});

it('R2 new free practice does not unlock adventure; historical runs retain their credit',()=>{const s=play(1,12);expect(projection(1,[{...s,practiceLane:'free'}]).completed).toBe(0);expect(projection(1,[{...s,practiceLane:'position'}]).completed).toBe(1);expect(projection(1,[s]).completed).toBe(1);});
