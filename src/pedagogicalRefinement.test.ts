import {describe,it,expect} from 'vitest';
import {guidedLessons,guideChoices,guideVisualIds} from './guidedLessons';
import {competencies} from './competencyMap';
import {adventureAction} from './adventureContinuation';
import {defaultLearningPreferences} from './parentPolicy';
import {pickPractice,questions} from './learningEngine';
import academic from './academic-runtime.json';
describe('CP10.5 R3',()=>{
 it('has independent guides and unique answer choices for all 50 competencies',()=>{expect(Object.keys(guidedLessons).sort()).toEqual(competencies.map(c=>c.id).sort());const positions=new Set<number>();for(const [id,l] of Object.entries(guidedLessons)){expect(l.worked).toBeTruthy();expect(l.rows.length>0||!!l.visual||guideVisualIds.includes(id)).toBe(true);const o=guideChoices(id,l.options);expect(o).toHaveLength(4);expect(new Set(o).size).toBe(4);expect(o.filter(x=>x===l.answer)).toHaveLength(1);positions.add(o.indexOf(l.answer));}expect(positions.size).toBe(4);});
 it('separates 34 worked example from 24 practice and uses distinct bundles',()=>{const l=guidedLessons['G2-C01'];expect(l.worked).toContain('34');expect(l.answer).toBe(24);expect(l.workedRows?.map(r=>r.length)).toEqual([3,4]);expect(l.rows.map(r=>r.length)).toEqual([2,4]);});
 it('never selects supplier guided candidates as new free practice',()=>{const forbidden=new Set(Object.values(academic.guided).map(g=>g.guided_practice_candidate_id));for(const c of competencies.filter(c=>[2,5].includes(c.grade))){const used:string[]=[];for(let i=0;i<questions.length;i++){const q=pickPractice(c.grade as 2|5,c.id,2,used,[],true);if(!q)break;expect(forbidden.has(q.id)).toBe(false);used.push(q.id);}expect(used.length).toBeGreaterThan(0);}});
 it('offers reinforcement after exhausted agenda for every grade while preserving parent controls',()=>{for(const g of [1,2,4,5]){const p=defaultLearningPreferences(g);expect(adventureAction(true,'no_eligible_items',p,false)).toBe('practice');expect(adventureAction(true,'session_limit_or_complete',p,false)).toBe('daily');expect(adventureAction(false,undefined,p,false)).toBe('daily');expect(adventureAction(true,'no_eligible_items',p,true)).toBe('blocked');expect(adventureAction(true,'no_eligible_items',{...p,continuous:false},false)).toBe('blocked');}});
});
