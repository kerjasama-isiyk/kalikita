import {diagnosticCoverage} from './foundationPresentation';
import {compatibleDiagnostic} from './contentCompatibility';
import {activeCompetency,evidence,type Progress,type Catalog} from './dailyEngine';
import {competenciesForGrade} from './competencyMap';
import type {Grade} from './grades';
import type {Session} from './learningEngine';
export function journeyProgress(p:Progress,cat:Catalog,diagnostic:Session|undefined){
 const all=competenciesForGrade(p.grade as Grade),core=all.filter(c=>c.required_for_path);
 const d=diagnostic?.profileId===p.profileId&&diagnostic.grade===p.grade&&diagnostic.mode==='diagnostic'&&!diagnostic.optional&&compatibleDiagnostic(diagnostic,cat.version,cat.policyVersion)&&diagnostic.status!=='archived'?diagnostic:undefined;
 const coverage=diagnosticCoverage(d,core.map(c=>c.id));const mapped=coverage.confirmed;
 const preparation=d?.status==='completed'?undefined:{state:d?.status==='content_error'?'needs_attention' as const:d?'in_progress' as const:'not_started' as const,mapped,attempted:coverage.attempted,total:core.length,answers:d?.events.length??0};
 // Daily progression is the authoritative path. Diagnostics recommend free practice, not automatic mastery.
 const active=preparation?undefined:activeCompetency(p,cat)?.id;
 const positions=all.map(c=>{const rule=cat.competencies.find(x=>x.id===c.id);if(!rule)throw Error('Metadata pos tidak tersedia');const ev=evidence(p,rule,cat.version,cat.policyVersion);const done=!!p.completed[c.id];const ready=c.prerequisite_ids.every(id=>!!p.completed[id]);const status=done?'done':c.id===active?'active':!c.required_for_path&&!p.optional?'optional':ready?'available':'locked';
  const ratio=(n:number,d:number)=>d?Math.max(0,Math.min(1,n/d)):1;
  // Equal weights for applicable criteria; never a prediction of mastery.
  const parts=[ratio(ev.items,10),ratio(ev.correct,8),ratio(ev.dates,2),ratio(ev.sessions,2)];if(rule.required_evidence_types.length)parts.push(ratio(rule.required_evidence_types.length-ev.missing.length,rule.required_evidence_types.length));if(ev.target)parts.push(ratio(ev.covered,ev.target));if(rule.target_fact_threshold)parts.push(ratio(ev.mastered,rule.target_fact_threshold));
  const started=ev.items>0||ev.covered>0||ev.mastered>0;const percent=done?100:Math.min(99,Math.floor(parts.reduce((a,b)=>a+b,0)/parts.length*100));
  return {...c,status,percent:done||started?percent:0,items:ev.items,correct:ev.correct,dates:ev.dates,sessions:ev.sessions,missing:ev.missing.length,covered:ev.covered,mastered:ev.mastered,target:ev.target,masteryTarget:rule.target_fact_threshold};});
 const completed=core.filter(c=>p.completed[c.id]).length;const activePos=positions.find(c=>c.id===active);const ordinal=activePos?.required_for_path?core.findIndex(c=>c.id===active)+1:undefined;
 return {positions,completed,total:core.length,active:activePos,ordinal,preparation};
}
export type Journey=ReturnType<typeof journeyProgress>;
export const positionLabel=(status:string)=>({done:'Tuntas',active:'Kamu di sini',available:'Tersedia',locked:'Prasyarat belum tuntas',optional:'Pengayaan opsional'} as Record<string,string>)[status]??status;
