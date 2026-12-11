import {positionCap,positionSize,validPositionRun} from './positionAdventure';
import type {Session} from './learningEngine';
import type {Journey} from './journey';
import type {Grade} from './grades';
/** Derive adventure history from durable R4 position sessions. No mastery, reward or DB mutations. */
export function adventureJourney(academic:Journey,sessions:readonly Session[],profileId:string,grade:Grade){
 const cap=positionSize(grade)*4;
 const runs=sessions.filter(s=>s.profileId===profileId&&s.grade===grade&&s.mode==='practice'&&s.practiceLane!=='free'&&s.competencyIds.length===1&&validPositionRun(s.positionRun,grade)&&!s.positionRun.guidePending);
 const positions=academic.positions.map(p=>{
  const own=runs.filter(s=>s.competencyIds[0]===p.id);
  const complete=own.some(s=>s.status==='completed'&&s.events.length===positionCap(s.positionRun!));
  const ongoing=own.filter(s=>s.status==='active'||s.status==='paused');
  const answered=complete?cap:Math.min(cap,Math.max(0,...ongoing.map(s=>s.events.length)));
  return {...p,academicPercent:p.percent,academicDone:p.status==='done',adventureDone:complete,answered,cap,battles:Math.floor(answered/positionSize(grade)),percent:complete?100:Math.min(99,Math.floor(answered/cap*100)),resumable:ongoing.length>0};
 });
 const fulfilled=new Set(positions.filter(p=>p.adventureDone||p.academicDone).map(p=>p.id));
 const eligible=(p:typeof positions[number])=>p.prerequisite_ids.every(id=>fulfilled.has(id));
 const core=positions.filter(p=>p.required_for_path);
 const active=positions.find(p=>p.resumable&&!p.adventureDone)??((!academic.preparation||positions.some(p=>p.adventureDone))?(core.find(p=>!p.adventureDone&&!p.academicDone&&eligible(p))??core.find(p=>!p.adventureDone&&eligible(p))):undefined);
 const projected=positions.map(p=>({...p,status:p.adventureDone?'done':p.id===active?.id?'active':eligible(p)?p.required_for_path?'available':'optional':'locked'}));
 const current=projected.find(p=>p.id===active?.id);
 return {...academic,positions:projected,completed:core.filter(p=>p.adventureDone).length,active:current,ordinal:current?.required_for_path?core.findIndex(p=>p.id===current.id)+1:undefined};
}
export type AdventureJourney=ReturnType<typeof adventureJourney>;
