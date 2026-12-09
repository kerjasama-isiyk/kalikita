import { describe, expect, it } from 'vitest';
import { grades, gradeConfig } from './grades';
describe('grade registry',()=>{
 it('defines all 12 grades exactly once',()=>{expect(grades.map(g=>g.grade)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);});
 it('marks only existing content baselines',()=>{expect(grades.filter(g=>g.content==='baseline').map(g=>g.grade)).toEqual([1,4]);expect(grades.filter(g=>g.content==='learning-center').map(g=>g.grade)).toEqual([2,5]);});
 it('assigns age themes and school levels',()=>{expect([gradeConfig(1).theme,gradeConfig(4).theme,gradeConfig(7).theme,gradeConfig(10).theme]).toEqual(['junior','adventurer','explorer','studio']);expect([gradeConfig(6).level,gradeConfig(7).level,gradeConfig(10).level]).toEqual(['SD','SMP','SMA']);});
});
