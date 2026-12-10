import {it,expect} from 'vitest';
import {createSession,currentQuestion,appendAnswer,nextItem,quickTrainingCap,upgradeQuickTraining,screeningOrder,extensionDiagnostics,coreOrder,type Session} from './learningEngine';
import {competenciesForGrade} from './competencyMap';
const now=new Date('2026-12-09T00:00:00Z');
function play(s:Session,pattern:'correct'|'wrong'|'skip'|'assisted'|'mixed'){
 for(let i=0;i<150&&s.status!=='completed';i++){
  if(s.status==='paused')s={...s,status:'active',segmentCount:0,segmentMs:0};
  expect(s.status).toBe('active');const q=currentQuestion(s);const bad=q.options?.find(o=>!q.accepted_answers.includes(o.value))?.value??(q.accepted_answers[0]===0?1:0);
  if(pattern==='assisted')s={...s,hintCount:1};
  s=appendAnswer(s,pattern==='skip'?null:pattern==='wrong'||pattern==='mixed'&&i%2===1?bad:q.accepted_answers[0],1,now);s=nextItem(s,[],now);
 }return s;
}
it('caps all four grades across correct, wrong, mixed, skipped and assisted paths',()=>{for(const g of [1,2,4,5] as const)for(const p of ['correct','wrong','skip','assisted','mixed'] as const){const s=play(createSession('a',g,'diagnostic',`${g}-${p}`,now),p);expect(s.status).toBe('completed');expect(s.events.length).toBeLessThanOrEqual(quickTrainingCap(g));expect(new Set(s.queue).size).toBe(s.queue.length);expect(s.events.every(e=>e.grade===g&&e.mode==='diagnostic')).toBe(true);expect(Object.keys(s.results)).toHaveLength(coreOrder(g).length);if(p==='wrong'||p==='skip'||p==='assisted')expect(Object.values(s.results)).not.toContain('verified_for_entry');}});
it('covers newly available grade 2 topics while retaining the quick training cap',()=>{const s=play(createSession('a',2,'diagnostic','g2',now),'correct');expect(screeningOrder(2)).toHaveLength(11);expect(screeningOrder(5)).toHaveLength(13);for(const id of ['G2-C06','G2-C09','G2-C10'])expect(s.events.some(e=>e.competencyId===id)).toBe(true);expect(s.events.length).toBeLessThanOrEqual(12);expect(extensionDiagnostics).toHaveLength(195);});
it('upgrades unfinished old sessions without discarding events or altering completed sessions',()=>{let s=createSession('a',4,'diagnostic','old',now);delete s.diagnosticStrategy;for(let i=0;i<22;i++){if(s.status==='paused')s={...s,status:'active',segmentCount:0,segmentMs:0};s=nextItem(appendAnswer(s,currentQuestion(s).accepted_answers[0],1,now),[],now);}const oldEvents=s.events;const next=upgradeQuickTraining(s,now);expect(next.status).toBe('completed');expect(next.events).toEqual(oldEvents);expect(upgradeQuickTraining(next,now)).toBe(next);expect(next.results).toMatchObject(s.results);});
it('retains an unanswered or answered current item when old session is below cap',()=>{let s=createSession('a',1,'diagnostic','old-short',now);delete s.diagnosticStrategy;s=appendAnswer(s,null,1,now);const q=currentQuestion(s).id;const next=upgradeQuickTraining(s,now);expect(next.status).toBe('active');expect(currentQuestion(next).id).toBe(q);expect(next.events).toEqual(s.events);expect(play(nextItem(next,[],now),'correct').events.length).toBeLessThanOrEqual(12);});
