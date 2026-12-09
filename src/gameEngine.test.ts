import {describe,it,expect} from 'vitest';
import {gameProgress,heroes,regions,type RewardSession,type RewardEvent,type RewardState} from './gameEngine';
const session=(id='s',profileId='a',grade=1):RewardSession=>({id,profileId,grade,status:'completed',contentVersion:'1.1.2',policyVersion:'1.1.2'});
const event=(sessionId='s',profileId='a',grade=1,localDate='2026-12-07'):RewardEvent=>({sessionId,profileId,grade,localDate,purpose:'competency_evaluation',value:2,contentVersion:'1.1.2',policyVersion:'1.1.2'});
describe('CP05 derived rewards',()=>{
 it('starts at level one with no reward',()=>expect(gameProgress('a',[],[],[])).toMatchObject({xp:0,coins:0,level:1}));
 it('credits a completed session once across repeated reads and duplicate same-day sessions',()=>{const s=[session(),session('t','a',4)];const e=[event(),event(),event('t','a',4)];expect(gameProgress('a',s,e,[])).toMatchObject({days:1,xp:20,coins:5});});
 it('excludes skipped, guided retry, incompatible and active sessions',()=>{expect(gameProgress('a',[session(),session('t'),{...session('u'),status:'active'}, {...session('v'),contentVersion:'old'}],[{...event(),value:null},{...event('t'),purpose:'guided_retry'},event('u'),event('v')],[]).xp).toBe(0);});
 it('isolates profiles and grade evidence',()=>{expect(gameProgress('a',[session(),session('b','b')],[event('s','a',4),event('b','b')],[]).coins).toBe(0);});
 it('credits distinct completion days and valid completed competencies',()=>{const states:RewardState[]=[{profileId:'a',grade:1,completed:{'G1-C01':'2026-12-07','G4-C01':'2026-12-07'}},{profileId:'b',grade:1,completed:{'G1-C02':'2026-12-07'}}];expect(gameProgress('a',[session(),session('t')],[event(),event('t','a',1,'2026-12-08')],states)).toMatchObject({days:2,completed:1,xp:50,coins:10});});
 it('has twelve unique heroes and exactly 50 unique competency links',()=>{expect(new Set(heroes.map(h=>h.id)).size).toBe(12);const ids=regions.flatMap(r=>r.ids);expect(ids).toHaveLength(50);expect(new Set(ids).size).toBe(50);});
});
