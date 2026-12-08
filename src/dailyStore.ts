import {assertBudget} from './parentStore';
import {db,type KaliKitaDB} from './db';
import {freshProgress,observeDate,startDaily,planAfterLesson,openHint,submitDaily,advanceDaily,pauseDaily,archiveIncompatible,setOptionalPath,type Catalog,type Progress,type DailySession,type Attempt} from './dailyEngine';
import {localDate} from './learningEngine';
export type DailyStateRow=Omit<Progress,'sessions'|'events'>&{sessionIds:string[]};
export type DailySessionRow=Omit<DailySession,'events'>&{profileId:string;grade:number};
export type DailyEventRow=Attempt&{profileId:string;grade:number};
async function load(profileId:string,grade:number,database:KaliKitaDB):Promise<Progress>{
 const row=await database.dailyStates.get([profileId,grade]);if(!row)return freshProgress(profileId,grade);
 const stored=await database.dailySessions.bulkGet(row.sessionIds);const records=await database.dailyEvents.where('[profileId+grade]').equals([profileId,grade]).toArray();
 const events:Attempt[]=records.sort((a,b)=>a.sequence-b.sequence).map(({profileId:_p,grade:_g,...e})=>e);
 const groups=new Map<string,Attempt[]>();for(const e of events){const list=groups.get(e.sessionId)??[];list.push(e);groups.set(e.sessionId,list);}
 const sessions=stored.map(r=>{if(!r||r.profileId!==profileId||r.grade!==grade)throw Error('Riwayat sesi tidak konsisten. Jangan hapus data.');const {profileId:_p,grade:_g,...s}=r;return {...s,events:groups.get(s.id)??[]};});
 const {sessionIds:_ids,...state}=row;return {...state,sessions,events};
}
export async function readDaily(profileId:string,grade:number,database=db){return database.transaction('r',[database.dailyStates,database.dailySessions,database.dailyEvents],()=>load(profileId,grade,database));}
async function mutate(profileId:string,grade:number,expected:number|undefined,fn:(p:Progress)=>Progress|Promise<Progress>,database:KaliKitaDB){return database.transaction('rw',[database.profiles,database.dailyStates,database.dailySessions,database.dailyEvents,database.answerEvents],async()=>{
 if(!await database.profiles.get(profileId))throw Error('Profil tidak ditemukan.');const p=await load(profileId,grade,database);
 if(expected!==undefined&&p.revision!==expected)throw Error('Sesi berubah di halaman lain. Buka kembali sesi.');
 const next=await fn(p);if(next===p)return p;
 if(next.profileId!==profileId||next.grade!==grade||next.sequence<p.sequence||next.events.length<p.events.length)throw Error('Perubahan progres tidak valid.');
 const {sessions,events,...state}=next;
 const sessionIds=sessions.map(s=>s.id);for(const s of sessions){const old=p.sessions.find(x=>x.id===s.id);if(old&&old===s)continue;const {events:_events,...rest}=s;await database.dailySessions.put({...rest,profileId,grade});}
 const added=events.filter(e=>e.sequence>p.sequence);if(added.length)await database.dailyEvents.bulkAdd(added.map(e=>({...e,profileId,grade})));
 await database.dailyStates.put({...state,sessionIds});return next;
 });}
export function launchDaily(profileId:string,grade:number,cat:Catalog,database=db){return mutate(profileId,grade,undefined,async p=>{const settings=await assertBudget(profileId,database);const scoped={...cat,gradeRules:{...cat.gradeRules,[String(grade)]:{...cat.gradeRules[String(grade)],minutes:Math.min(cat.gradeRules[String(grade)].minutes,settings.targetMinutes)}}};return startDaily(archiveIncompatible(p,cat),scoped,localDate(),crypto.randomUUID(),settings.continuous);},database);}
export function confirmLesson(p:Progress,cat:Catalog,database=db,confirmation?:{date:string;newFacts:string[]}){return mutate(p.profileId,p.grade,p.revision,x=>{const date=localDate(),next=planAfterLesson(x,cat,date);const ids=Object.keys(next.facts).filter(id=>!x.facts[id]).sort();if(confirmation&&(confirmation.date!==date||JSON.stringify(ids)!==JSON.stringify([...confirmation.newFacts].sort())))throw Error('Rencana belajar berubah. Buka kembali materi awal.');return next;},database);}
export function hintDaily(p:Progress,database=db){return mutate(p.profileId,p.grade,p.revision,openHint,database);}
export function answerDaily(p:Progress,cat:Catalog,value:Attempt['value'],durationMs:number,database=db){return mutate(p.profileId,p.grade,p.revision,async x=>{await assertBudget(p.profileId,database);return submitDaily(x,cat,localDate(),value,durationMs);},database);}
export function nextDaily(p:Progress,cat:Catalog,database=db){return mutate(p.profileId,p.grade,p.revision,x=>advanceDaily(x,cat),database);}
export function stopDaily(p:Progress,ms:number,database=db){return mutate(p.profileId,p.grade,p.revision,x=>pauseDaily(x,ms),database);}
export function archiveOldDaily(p:Progress,cat:Catalog,database=db){return mutate(p.profileId,p.grade,p.revision,x=>archiveIncompatible(x,cat),database);}
export function recordObservedDate(profileId:string,grade:number,database=db){return mutate(profileId,grade,undefined,p=>observeDate(p,localDate()),database);}

export function setDailyOptional(p:Progress,enabled:boolean,database=db){return mutate(p.profileId,p.grade,p.revision,x=>setOptionalPath(x,enabled),database);}
