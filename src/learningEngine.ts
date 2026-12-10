import {compatibleEvidence} from './contentCompatibility';
import bank from './learning-bank.json';
import academic from './academic-runtime.json';
import extension from './learning-extension.json';
import extensionDiagnostic from './extension-diagnostics.json';
import {gradeConfig} from './grades';
import {practiceVariants} from './practiceVariants';
import { competenciesForGrade } from './competencyMap';
import type { Grade } from './grades';
export type Value=number|string|boolean;
export type Outcome='C'|'H'|'W';
export type Mode='diagnostic'|'practice';
export type DiagnosticResult='verified_for_entry'|'remedial'|'practice_needed'|'unconfirmed';
export type Visual={type:'object_count';object:string;count:number}|{type:'two_groups';object:string;group_a:number;group_b:number}|{type:'group_array';object:string;groups:number;members_per_group:number;answer_sensitive?:string;extra?:number}|{type:'number_line';terms:number[];missing_index:number}|{type:'area_model';parts:number[];multiplier:number}|{type:'bar_chart'|'data_table';labels:string[];values:number[]}|{type:'coordinate_grid';columns:number;rows:number;start:string}|{type:'solid_cube'}|{type:'fraction_bar';parts:number;shaded:number};
export interface Question {id:string;grade:number;competency_id:string;difficulty:number;question:string;options:{option_id:string;value:Value;text:string}[]|null;accepted_answers:Value[];hints:{level:number;text:string}[];explanation:string;visual:Visual|null;mode:Mode|'variant';optional:boolean;sourceId:string;curriculum_category:string;hint3Reveal?:'explicit'|'uncertain'}
export const staticQuestions=bank.questions as Question[];
const approvedCore=new Set(academic.competencies.filter(c=>c.required_for_path).map(c=>c.id));
export const extensionQuestions=([...extension.questions,...academic.questions] as Question[]).map(q=>({...q,optional:!approvedCore.has(q.competency_id)}));
export const extensionDiagnostics=[...extensionDiagnostic.questions,...academic.diagnostics] as Question[];
export const questions=[...staticQuestions,...practiceVariants,...extensionQuestions,...extensionDiagnostics];
export const policy=bank.policy;
export const contentVersion=bank.version;
const questionIndex=new Map(questions.map(q=>[q.id,q]));
export function getQuestion(id:string):Question {const q=questionIndex.get(id);if(!q)throw Error('Soal tidak ditemukan pada versi konten ini.');return q;}
export interface AnswerEvent {id:string;sessionId:string;profileId:string;grade:Grade;competencyId:string;questionId:string;mode:Mode;outcome:Outcome;value:Value|null;hintCount:number;at:string;localDate:string;sequence:number;contentVersion:string;policyVersion:string;durationMs:number;hintRevealStatus?:'explicit'|'uncertain'|'not_opened'}
export interface Session {id:string;profileId:string;grade:Grade;mode:Mode;status:'active'|'paused'|'completed'|'content_error'|'archived';contentVersion:string;policyVersion:string;createdAt:string;localDate:string;competencyIds:string[];competencyIndex:number;desired:number;queue:string[];events:AnswerEvent[];results:Record<string,DiagnosticResult>;remedialFlags:string[];hintCount:number;revision:number;segmentMs:number;segmentCount:number;itemElapsedMs:number;pauseReason?:'manual'|'limit';updatedAt:string;optional:boolean;diagnosticStrategy?:'compact-v1'|'quick-v2'}
export function localDate(now=new Date()){return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;}
export function coreOrder(grade:Grade){const pending=competenciesForGrade(grade).filter(c=>c.required_for_path);const ids:string[]=[];while(pending.length){const i=pending.findIndex(c=>c.prerequisite_ids.every(id=>ids.includes(id)));if(i<0)throw Error('Prasyarat konten tidak valid.');ids.push(pending.splice(i,1)[0].id);}return ids;}
export function difficultyAfter(d:number,o:Outcome){return Math.min(3,Math.max(1,d+(o==='C'?1:-1)));}
export function diagnosticResult(outcomes:Outcome[]):DiagnosticResult {return outcomes.every(o=>o==='C')?'verified_for_entry':outcomes.every(o=>o!=='C')?'remedial':'practice_needed';}
export function diagnosticStop(outcomes:Outcome[],remaining:number){return remaining===0||outcomes.length>=policy.diagnostic.maximum_items||(outcomes.length>=policy.diagnostic.minimum_items&&(outcomes.every(o=>o==='C')||outcomes.every(o=>o!=='C')));}
export function pickDiagnostic(grade:Grade,competencyId:string,desired:number,used:string[],optional=false){const usedSources=new Set(used.map(id=>getQuestion(id).sourceId));return questions.filter(q=>q.grade===grade&&q.mode==='diagnostic'&&q.competency_id===competencyId&&(optional||!q.optional)&&!used.includes(q.id)&&!usedSources.has(q.sourceId)).sort((a,b)=>Math.abs(a.difficulty-desired)-Math.abs(b.difficulty-desired)||a.difficulty-b.difficulty||a.id.localeCompare(b.id))[0];}
export function screeningOrder(grade:Grade){return !gradeConfig(grade).formalApproved?competenciesForGrade(grade).filter(c=>questions.filter(q=>q.mode==='diagnostic'&&q.grade===grade&&q.competency_id===c.id&&!q.optional).length>=5).map(c=>c.id):coreOrder(grade);}
export function recommend(grade:Grade,results:Record<string,DiagnosticResult>){const order=!gradeConfig(grade).formalApproved?competenciesForGrade(grade).map(c=>c.id):coreOrder(grade);return order.find(id=>results[id]!=='verified_for_entry')??order[0];}
export function pickPractice(grade:Grade,competencyId:string,desired:number,used:string[],past:AnswerEvent[],optional=false){const recent=new Map<string,number>();past.forEach((e,i)=>recent.set(e.questionId,i));const usedSet=new Set(used);const pool=questions.filter(q=>q.grade===grade&&q.competency_id===competencyId&&q.mode!=='diagnostic'&&(optional||!q.optional)&&!usedSet.has(q.id));const preferred=used.length%2===1?'variant':'practice';const ranked=(q:Question)=>q.mode===preferred?0:1;return pool.sort((a,b)=>Math.abs(a.difficulty-desired)-Math.abs(b.difficulty-desired)||ranked(a)-ranked(b)||a.difficulty-b.difficulty||(recent.get(a.id)??-1)-(recent.get(b.id)??-1)||a.id.localeCompare(b.id))[0];}
export function numericInput(raw:string):number|null{const text=raw.trim();if(!/^\d+$/.test(text))return null;const n=Number(text);return Number.isSafeInteger(n)&&n>=0?n:null;}
export function isAccepted(q:Question,value:Value){return q.accepted_answers.some(a=>a===value);}
export function outcome(q:Question,value:Value|null,hints:number):Outcome{return value!==null&&isAccepted(q,value)?hints>0?'H':'C':'W';}
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function shuffledOptions(q:Question,sessionId:string){return (q.options??[]).map((o,i)=>({key:`choice-${i}`,value:o.value,text:o.text,order:hash(`${sessionId}:${q.id}:${i}`)})).sort((a,b)=>a.order-b.order||a.key.localeCompare(b.key));}
export function safeVisual(q:Question,revealed=false):Visual|null{const v=q.visual;return v?.type==='group_array'&&v.answer_sensitive&&!revealed?null:v;}
export function createSession(profileId:string,grade:Grade,mode:Mode,id:string,now:Date,results:Record<string,DiagnosticResult>={},target?:string,past:AnswerEvent[]=[]):Session{
 const order=mode==='diagnostic'?screeningOrder(grade):coreOrder(grade),center=!gradeConfig(grade).formalApproved&&gradeConfig(grade).content!=='planned';if(center&&mode==='diagnostic'&&target)throw Error('Pemetaan awal dijalankan berurutan.');if(!center&&!order.length)throw Error('Materi belum tersedia.');
 const c=mode==='diagnostic'?(target??order[0]):target??recommend(grade,results);const competency=competenciesForGrade(grade).find(x=>x.id===c);if(!competency)throw Error('Kompetensi tidak valid.');
 const optional=center&&mode==='diagnostic'?false:!competency.required_for_path;if(mode==='diagnostic'&&target&&!optional)throw Error('Pemetaan inti dijalankan berurutan.');const old=past.filter(e=>compatibleEvidence(e,contentVersion,policy.version)&&questionIndex.has(e.questionId)&&e.mode==='practice'&&e.competencyId===c);const desired=mode==='diagnostic'?2:old.length?difficultyAfter(getQuestion(old[old.length-1].questionId).difficulty,old[old.length-1].outcome):results[c]==='remedial'?1:2;
 const s:Session={id,profileId,grade,mode,status:'active',contentVersion,policyVersion:policy.version,createdAt:now.toISOString(),updatedAt:now.toISOString(),localDate:localDate(now),competencyIds:mode==='diagnostic'&&!optional?order:[c],competencyIndex:0,desired,queue:[],events:[],results:{},remedialFlags:[],hintCount:0,revision:0,segmentMs:0,segmentCount:0,itemElapsedMs:0,optional,...(mode==='diagnostic'&&!optional?{diagnosticStrategy:'quick-v2' as const}:{})};
 const q=mode==='diagnostic'?pickDiagnostic(grade,c,desired,[],optional):pickPractice(grade,c,desired,[],past,optional);if(!q||(mode==='diagnostic'&&questions.filter(q=>q.mode==='diagnostic'&&q.competency_id===c&&(optional||!q.optional)).length<5))s.status='content_error';else s.queue.push(q.id);return s;
}
export function currentQuestion(s:Session){return getQuestion(s.queue[s.queue.length-1]);}
export function answered(s:Session){const id=s.queue[s.queue.length-1];return s.events.find(e=>e.questionId===id);}
export function appendAnswer(s:Session,value:Value|null,durationMs:number,now:Date,sequence=s.events.length+1):Session{
 if(s.status!=='active'||answered(s))throw Error('Jawaban sudah tersimpan atau sesi tidak aktif.');if(!Number.isFinite(durationMs))throw Error('Durasi tidak valid.');const q=currentQuestion(s);if(value!==null&&(q.options?!q.options.some(o=>o.value===value):typeof value!=='number'||!Number.isSafeInteger(value)||value<0))throw Error('Jawaban belum valid.');
 const e:AnswerEvent={id:`${s.id}:${s.queue.length-1}`,sessionId:s.id,profileId:s.profileId,grade:s.grade,competencyId:q.competency_id,questionId:q.id,mode:s.mode,outcome:outcome(q,value,s.hintCount),value,hintCount:s.hintCount,hintRevealStatus:s.hintCount>=3?(q.hint3Reveal??'uncertain'):'not_opened',at:now.toISOString(),localDate:localDate(now),sequence,contentVersion,policyVersion:policy.version,durationMs:Math.max(0,Math.min(3600000,Math.round(durationMs+s.itemElapsedMs)))};
 const events=[...s.events,e],flags=[...s.remedialFlags];const same=events.filter(x=>x.competencyId===e.competencyId);if(s.mode==='diagnostic'&&same.slice(-2).length===2&&same.slice(-2).every(x=>x.outcome!=='C')&&!flags.includes(e.competencyId))flags.push(e.competencyId);
 return {...s,events,remedialFlags:flags,desired:difficultyAfter(s.desired,e.outcome),segmentMs:s.segmentMs+e.durationMs,segmentCount:s.segmentCount+1,itemElapsedMs:0,revision:s.revision+1,updatedAt:now.toISOString()};
}
export function nextItem(s:Session,past:AnswerEvent[],now:Date):Session{
 if(s.status!=='active'||!answered(s))throw Error('Selesaikan soal terlebih dahulu.');const next:Session={...s,results:{...s.results},queue:[...s.queue],revision:s.revision+1,updatedAt:now.toISOString(),hintCount:0,itemElapsedMs:0};let c=s.competencyIds[s.competencyIndex];let q:Question|undefined;
 const maxItems=s.mode==='diagnostic'&&s.diagnosticStrategy==='quick-v2'?quickTrainingCap(s.grade):gradeConfig(s.grade).practiceCap;const maxMinutes=s.mode==='diagnostic'?gradeConfig(s.grade).diagnosticMinutes:gradeConfig(s.grade).practiceMinutes;
 if(s.mode==='diagnostic'){
  const evidence=s.events.filter(e=>e.competencyId===c),outcomes=evidence.map(e=>e.outcome);q=pickDiagnostic(s.grade,c,s.desired,s.queue,s.optional);
  const quick=s.diagnosticStrategy==='quick-v2',compact=s.diagnosticStrategy==='compact-v1';
  const cap=quickTrainingCap(s.grade),remainingCompetencies=s.competencyIds.length-s.competencyIndex-1;
  if(quick&&s.events.length>=cap)return finishQuickTraining(next,now);
  const stop=quick?(s.events.length+remainingCompetencies>=cap||compactDiagnosticStop(evidence,q?1:0)):compact?compactDiagnosticStop(evidence,q?1:0):diagnosticStop(outcomes,q?1:0);
  if(stop){if(!quick&&!compact&&outcomes.length<5){next.status='content_error';return next;}next.results[c]=quick?quickDiagnosticResult(evidence):compact?compactDiagnosticResult(evidence):diagnosticResult(outcomes);next.competencyIndex++;if(next.competencyIndex>=s.competencyIds.length){if(quick)return finishQuickTraining(next,now);next.status='completed';return next;}c=s.competencyIds[next.competencyIndex];next.desired=2;if(questions.filter(x=>x.mode==='diagnostic'&&x.competency_id===c&&(s.optional||!x.optional)).length<5){next.status='content_error';return next;}q=pickDiagnostic(s.grade,c,2,s.queue,s.optional);}
 }else{
  if(s.events.length>=maxItems||s.segmentMs>=maxMinutes*60000){next.status='completed';return next;}
  q=pickPractice(s.grade,c,s.desired,s.queue,[...past,...s.events],s.optional);
 }
 if(!q){next.status=s.mode==='diagnostic'?'content_error':'completed';return next;}next.queue.push(q.id);
 if(s.mode==='diagnostic'&&(s.segmentCount>=maxItems||s.segmentMs>=maxMinutes*60000)){next.status='paused';next.pauseReason='limit';}return next;
}

/** Short entry screening, not mastery. Mixed or uncertain evidence never advances mastery. */
export function compactDiagnosticStop(events:readonly Pick<AnswerEvent,'questionId'|'outcome'|'value'>[],remaining:number){
 if(!remaining||events.length>=4)return true;
 const allCorrect=events.every(e=>e.outcome==='C'&&e.value!==null);
 const constructed=events.some(e=>!getQuestion(e.questionId).options);
 return (allCorrect&&events.length>=(constructed?2:3))||(events.length>=2&&events.every(e=>e.outcome==='W'&&e.value!==null));
}
export function compactDiagnosticResult(events:readonly Pick<AnswerEvent,'questionId'|'outcome'|'value'>[]):DiagnosticResult{
 const independent=events.every(e=>e.outcome==='C'&&e.value!==null),constructed=events.some(e=>!getQuestion(e.questionId).options);
 return independent&&events.length>=(constructed?2:3)?'verified_for_entry':events.length>=2&&events.every(e=>e.outcome==='W'&&e.value!==null)?'remedial':'practice_needed';
}

/** Hard total cap, independent of pauses. Reserve one item for each remaining core topic. */
export function quickTrainingCap(grade:Grade){return gradeConfig(grade).diagnosticCap;}
export function quickDiagnosticResult(events:readonly Pick<AnswerEvent,'questionId'|'outcome'|'value'>[]):DiagnosticResult{
 const result=compactDiagnosticResult(events);return result==='practice_needed'?'unconfirmed':result;
}
export function finishQuickTraining(s:Session,now:Date):Session{
 const results={...s.results};const ids=!gradeConfig(s.grade).formalApproved?competenciesForGrade(s.grade).map(c=>c.id):s.competencyIds;for(const id of ids){if(results[id]===undefined)results[id]=quickDiagnosticResult(s.events.filter(e=>e.competencyId===id));}
 return {...s,results,status:'completed',competencyIndex:s.competencyIds.length,pauseReason:undefined,diagnosticStrategy:'quick-v2',updatedAt:now.toISOString(),revision:s.revision+1};
}
/** Upgrade only incomplete core sessions; never erase past answers or regrade completed topics. */
export function upgradeQuickTraining(s:Session,now:Date):Session{
 if(s.mode!=='diagnostic'||s.optional||!gradeConfig(s.grade).formalApproved||!['active','paused'].includes(s.status)||s.diagnosticStrategy==='quick-v2')return s;
 const next:Session={...s,diagnosticStrategy:'quick-v2',revision:s.revision+1,updatedAt:now.toISOString()};
 return s.events.length>=quickTrainingCap(s.grade)?finishQuickTraining(next,now):next;
}
