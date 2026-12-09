import {describe,it,expect} from 'vitest';
import {grades} from './grades';
import {gradeReadiness,adventureUnlocked,practiceJourney} from './gradeReadiness';
import {lessonsForGrade} from './lessonRegistry';
import {createSession,currentQuestion,appendAnswer,nextItem} from './learningEngine';
const now=new Date('2026-12-09T00:00:00Z');
describe('CP09.3 grade parity',()=>{
 it('derives readiness from registry and keeps future grades closed',()=>{for(const {grade} of grades){const f=gradeReadiness(grade),active=[1,2,4,5].includes(grade);expect(f.learningCenter).toBe(active);expect(f.adventureMap).toBe(active);expect(f.numeriaWorld).toBe(active);expect(f.formalMastery).toBe([1,4].includes(grade));}});
 it('combines all fifty lessons without changing competency identities',()=>{expect(grades.flatMap(g=>lessonsForGrade(g.grade))).toHaveLength(50);expect(lessonsForGrade(2)).toHaveLength(11);expect(lessonsForGrade(5)).toHaveLength(14);});
 it('requires compatible profile-grade diagnostic and separates practice from mastery',()=>{let d=createSession('a',2,'diagnostic','d',now);expect(adventureUnlocked('a',2,d)).toBe(false);for(let i=0;i<12;i++){d=nextItem(appendAnswer(d,null,1,now),[],now);}expect(d.status).toBe('completed');expect(adventureUnlocked('a',2,d)).toBe(true);expect(adventureUnlocked('b',2,d)).toBe(false);expect(adventureUnlocked('a',5,d)).toBe(false);expect(adventureUnlocked('a',2,{...d,optional:true})).toBe(false);const j=practiceJourney('a',2,d,d.events);expect(j.practiced).toBe(0);expect(j.active).toBeDefined();const s=createSession('a',2,'practice','s',now,{},j.active!.id),next=appendAnswer(s,currentQuestion(s).accepted_answers[0],1,now);expect(practiceJourney('a',2,d,next.events).practiced).toBe(1);expect(gradeReadiness(2).formalMastery).toBe(false);});
});
