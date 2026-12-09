import extension from './learning-extension.json';
import {describe,it,expect} from 'vitest';
import {guidedExamples} from './guidedExamples';
import {competencies} from './competencyMap';
import {readableMath} from './ReadAloud';
describe('CP04 guided examples',()=>{
 it('covers 25 core examples and 25 extension lessons exactly',()=>{expect(Object.keys(guidedExamples).sort()).toEqual(
  competencies.filter(c=>c.grade===1||c.grade===4).map(c=>c.id).sort()
);
expect(extension.lessons.map(l=>l.competency_id).sort()).toEqual(
  competencies.filter(c=>c.grade===2||c.grade===5).map(c=>c.id).sort()
);
expect(extension.lessons).toHaveLength(25);});
 it('has unique choices and exactly one matching answer',()=>{for(const e of Object.values(guidedExamples)){expect(new Set(e.options).size).toBe(3);expect(e.options.filter(n=>n===e.answer)).toHaveLength(1);expect(e.rows.every(row=>row.length>0)).toBe(true);expect(e.explain.length).toBeGreaterThan(10);}});
 it('matches independently specified example results',()=>{const g1=[6,2,8,5,7,2,8,9,8,7],g4=[368,12,20,12,24,24,12,30,28,4,72,6,24,16,16];for(const [g,answers] of [[1,g1],[4,g4]] as const)answers.forEach((a,i)=>expect(guidedExamples[`G${g}-C${String(i+1).padStart(2,'0')}`].answer).toBe(a));});
 it('pronounces mathematical operators without changing stored questions',()=>{expect(readableMath('3 × 4 = 12')).toBe('3 kali 4 sama dengan 12');expect(readableMath('12 ÷ 3 = □')).toBe('12 dibagi 3 sama dengan kosong');});
});
