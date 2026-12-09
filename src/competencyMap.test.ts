import {describe,it,expect} from 'vitest';
import {competencies,competenciesForGrade,mapCounts,prerequisiteNames} from './competencyMap';
describe('competency map metadata',()=>{
 it('matches master scope and unique ids',()=>{expect(competencies).toHaveLength(50);expect(new Set(competencies.map(c=>c.id)).size).toBe(50);expect(mapCounts(1)).toEqual({total:10,core:8,optional:2});expect(mapCounts(4)).toEqual({total:15,core:14,optional:1});});
 it('does not invent future grade content',()=>{expect(competenciesForGrade(2)).toHaveLength(11);expect(competenciesForGrade(5)).toHaveLength(14);expect(competenciesForGrade(6)).toEqual([]);expect(competenciesForGrade(12)).toEqual([]);});
 it('preserves same-grade prerequisite references',()=>{for(const c of competencies){for(const id of c.prerequisite_ids){expect(competencies.find(p=>p.id===id)?.grade).toBe(c.grade);}}expect(prerequisiteNames(competenciesForGrade(1)[1])).toEqual(['Menghitung benda 1–20']);});
 it('keeps original level order and optional flags',()=>{expect(competenciesForGrade(1).map(c=>c.level)).toEqual(Array.from({length:10},(_,i)=>i+1));expect(competenciesForGrade(4).filter(c=>!c.required_for_path).map(c=>c.id)).toEqual(['G4-C15']);});
});
