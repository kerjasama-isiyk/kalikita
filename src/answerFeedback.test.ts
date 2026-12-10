import {describe,it,expect} from 'vitest';
import {answerStatus,answerSound} from './answerFeedback';
import {questions,numericInput,outcome} from './learningEngine';
import {soundPlan} from './battleSound';
describe('CP09.4 explicit answer feedback',()=>{
 it('separates independent, assisted, incorrect and skipped results',()=>{expect(answerStatus({outcome:'C',value:0})).toBe('correct');expect(answerStatus({outcome:'H',value:0})).toBe('assisted');expect(answerStatus({outcome:'W',value:0})).toBe('retry');expect(answerStatus({outcome:'W',value:null})).toBe('skipped');});
 it('rejects random/empty/decimal text instead of interpreting it as zero',()=>{for(const x of ['',' ','abcd','1a','2.0','-1','Infinity'])expect(numericInput(x)).toBeNull();expect(numericInput('0')).toBe(0);});
 it('checks every runtime numeric question with correct and demonstrably wrong values',()=>{for(const q of questions.filter(q=>!q.options)){const good=q.accepted_answers[0];let bad=0;while(q.accepted_answers.includes(bad))bad++;expect(outcome(q,good,0)).toBe('C');expect(outcome(q,good,1)).toBe('H');expect(outcome(q,bad,0)).toBe('W');expect(outcome(q,null,0)).toBe('W');}});
 it('never routes wrong or skipped to success audio',()=>{for(const mode of ['demo','training','battle'] as const){const wrong=soundPlan(answerSound({outcome:'W',value:0}),mode);expect(wrong[0].id).toBe('wrong');expect(wrong.some(c=>c.id==='success')).toBe(false);expect(soundPlan(answerSound({outcome:'W',value:null}),mode)).toEqual([]);}});
});
