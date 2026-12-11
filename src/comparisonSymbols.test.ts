import {describe,it,expect} from 'vitest';
import {comparisonIds,comparisonQuestion,symbolChoices} from './comparisonSymbols';
import {getQuestion,currentQuestion,createSession,appendAnswer,shuffledOptions,outcome} from './learningEngine';
const now=new Date('2026-12-11T03:00:00Z');
describe('CP10.6 R3 symbolic practice',()=>{
 it('preserves original accepted values and question IDs for all reviewed comparisons',()=>{
  expect(comparisonIds.length).toBe(58);
  const signs=new Set<string>();
  for(const id of comparisonIds){const original=getQuestion(id),q=comparisonQuestion(original);expect(q).not.toBe(original);expect(q.id).toBe(id);expect(q.accepted_answers).toEqual(original.accepted_answers);expect(symbolChoices(q.options??[])).toBe(true);const sorted=shuffledOptions(q,'r3');expect(sorted.map(o=>o.text)).toEqual(['>','<','=']);for(const o of sorted){expect(outcome(q,o.value,0)).toBe(q.accepted_answers.includes(o.value)?'C':'W');if(q.accepted_answers.includes(o.value))signs.add(o.text);}}
  expect([...signs].sort()).toEqual(['<','=','>']);
 });
 it('keeps existing sessions and diagnostics on original question format',()=>{
  const s=createSession('p',2,'practice','s',now,{},'G2-C02');const q=getQuestion('G2-C02-002');const legacy={...s,comparisonSymbols:undefined,queue:[q.id]};expect(currentQuestion(legacy)).toBe(q);expect(currentQuestion({...s,queue:[q.id]})).not.toBe(q);expect(currentQuestion({...s,mode:'diagnostic',queue:[q.id]})).toBe(q);expect(comparisonQuestion({...q,question:q.question+'!'}).question).toBe(q.question+'!');
 });
 it('saves distinct wrong symbols, correct and assisted results without rewriting old events',()=>{
  const base=createSession('p',2,'practice','s',now,{},'G2-C02');const session={...base,queue:['G2-C02-002']};const q=currentQuestion(session);for(const o of q.options!){const next=appendAnswer(session,o.value,200,now);expect(next.events[0].value).toBe(o.value);expect(next.events[0].outcome).toBe(q.accepted_answers.includes(o.value)?'C':'W');expect(currentQuestion(next).options).toEqual(q.options);expect(session.events).toHaveLength(0);if(q.accepted_answers.includes(o.value))expect(appendAnswer({...session,hintCount:1},o.value,200,now).events[0].outcome).toBe('H');}
 });
});
