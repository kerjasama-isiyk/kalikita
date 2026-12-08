import {describe,it,expect} from 'vitest';
import {answerReward,type XPAnswer,type XPSession,type XPLog} from './answerRewards';
const session:XPSession={id:'s',profileId:'a',grade:1,contentVersion:'1.1.2',policyVersion:'1.1.2',mode:'practice'};
const event:XPAnswer={id:'e',sessionId:'s',profileId:'a',grade:1,questionId:'q',localDate:'2026-12-08',contentVersion:'1.1.2',policyVersion:'1.1.2',outcome:'C',value:2,mode:'practice'};
const log=(events:XPAnswer[],sessions:XPSession[]=[session]):XPLog=>({source:'learning',sessions,events});
describe('CP05.11B persisted answer rewards',()=>{
 it('credits a committed correct answer immediately, even before completion',()=>expect(answerReward('a',[log([event])],{source:'learning',id:'e'})).toEqual({answerXP:10,earnedXP:10}));
 it('does not deduct XP for wrong or skipped answers',()=>expect(answerReward('a',[log([event,{...event,id:'w',questionId:'r',outcome:'W'},{...event,id:'skip',questionId:'z',value:null}])])).toMatchObject({answerXP:10}));
 it('deduplicates same question/day across modes and log stores',()=>{const daily:XPLog={source:'daily',sessions:[session],events:[{...event,id:'d',purpose:'competency_evaluation'}]};expect(answerReward('a',[log([event]),daily],{source:'daily',id:'d'})).toEqual({answerXP:10,earnedXP:0});});
 it('gives five assisted XP and only the additional difference when answered independently',()=>{const h={...event,id:'h',outcome:'H'};expect(answerReward('a',[log([h])],{source:'learning',id:'h'})).toEqual({answerXP:5,earnedXP:5});expect(answerReward('a',[log([h,event])],{source:'learning',id:'e'})).toEqual({answerXP:10,earnedXP:5});});
 it('credits another day or question while ignoring other profiles and invalid sessions',()=>{expect(answerReward('a',[log([event,{...event,id:'tomorrow',localDate:'2026-12-09'},{...event,id:'other',questionId:'other'},{...event,id:'b',profileId:'b'},{...event,id:'bad',sessionId:'missing'},{...event,id:'old',contentVersion:'old'}])])).toMatchObject({answerXP:30});});
 it('credits a guided retry as assisted and never doubles a same-day reward',()=>{const h:XPAnswer={...event,purpose:'guided_retry',outcome:'H'};const d:XPLog={source:'daily',sessions:[session],events:[h,{...h,id:'r'}]};expect(answerReward('a',[d])).toMatchObject({answerXP:5});});
});
