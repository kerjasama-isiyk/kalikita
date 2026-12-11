import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {beforeEach,afterEach,describe,it,expect} from 'vitest';
import {KaliKitaDB,createProfile,deleteProfile,updateProfile} from './db';
import {openSession,saveAnswer,advance,revealHint,pause,learningSummary,confirmPositionGuide} from './learningStore';
import {currentQuestion,createSession,appendAnswer} from './learningEngine';
let database:KaliKitaDB;const values={name:'Uji',avatar:'kiko' as const,soundEnabled:false};
beforeEach(()=>{database=new KaliKitaDB('learning-'+crypto.randomUUID());});afterEach(async()=>{await database.delete();});
describe('CP03 persistence',()=>{
 it('atomically creates one session and prevents duplicate or stale answers',async()=>{const p=await createProfile(1,values,database);const [a,b]=await Promise.all([openSession(p.id,1,'practice',undefined,database),openSession(p.id,1,'practice',undefined,database)]);expect(a.id).toBe(b.id);const answer=currentQuestion(a).accepted_answers[0];const result=await Promise.allSettled([saveAnswer(a,answer,1,database),saveAnswer(b,answer,1,database)]);expect(result.filter(r=>r.status==='fulfilled')).toHaveLength(1);expect(await database.answerEvents.count()).toBe(1);expect((await database.sessions.get(a.id))?.events).toHaveLength(1);});
 it('retains hint and feedback across reload and avoids grading a retry',async()=>{const p=await createProfile(1,values,database);let s=await openSession(p.id,1,'diagnostic',undefined,database);s=await revealHint(s,database);database.close();await database.open();s=await openSession(p.id,1,'diagnostic',undefined,database);expect(s.hintCount).toBe(1);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],25,database);database.close();await database.open();s=await openSession(p.id,1,'diagnostic',undefined,database);expect(s.events[0].outcome).toBe('H');expect(s.queue).toHaveLength(1);s=await advance(s,database);expect(s.queue).toHaveLength(2);expect(s.hintCount).toBe(0);});
 it('resumes manually paused item and retains elapsed time',async()=>{const p=await createProfile(4,values,database);let s=await openSession(p.id,4,'practice',undefined,database);s=await pause(s,100,database);expect(s.status).toBe('paused');const id=currentQuestion(s).id;s=await openSession(p.id,4,'practice',undefined,database);expect(currentQuestion(s).id).toBe(id);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],50,database);expect(s.events[0].durationMs).toBe(150);});
 it('separates sibling, grade and purpose and preserves old history after grade change',async()=>{const a=await createProfile(1,values,database),b=await createProfile(4,{...values,name:'B'},database);let s=await openSession(a.id,1,'practice',undefined,database);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],1,database);let d=await openSession(a.id,1,'diagnostic',undefined,database);d=await saveAnswer(d,null,1,database);expect(d.events[0].sequence).toBe(2);await updateProfile(a.id,values,database,4);expect((await learningSummary(a.id,4,database)).events).toEqual([]);expect((await learningSummary(b.id,4,database)).events).toEqual([]);expect((await learningSummary(a.id,1,database)).events).toHaveLength(2);});
 it('deletes only chosen profile learning data atomically',async()=>{const a=await createProfile(1,values,database),b=await createProfile(1,{...values,name:'B'},database);for(const p of [a,b]){const s=await openSession(p.id,1,'practice',undefined,database);await saveAnswer(s,null,1,database);}await deleteProfile(a.id,database);expect(await database.sessions.count()).toBe(1);expect(await database.answerEvents.count()).toBe(1);expect((await database.answerEvents.toArray())[0].profileId).toBe(b.id);});
 it('rejects invalid numeric input before creating any event',async()=>{const p=await createProfile(4,values,database);const s=await openSession(p.id,4,'practice',undefined,database);await expect(saveAnswer(s,-1,1,database)).rejects.toThrow();expect(await database.answerEvents.count()).toBe(0);});
});

it('upgrades a genuine v3 database, retains old events and archives incompatible active sessions',async()=>{
 const old=new Dexie(database.name);old.version(1).stores({profiles:'id'});old.version(2).stores({profiles:'id'});old.version(3).stores({profiles:'id',sessions:'id,profileId,[profileId+grade+mode],status',answerEvents:'id,profileId,sessionId,[profileId+grade]'});
 const p={id:'legacy',grade:4,visits:7,...values,gradeHistory:[{grade:4,since:null}]};await old.table('profiles').add(p);
 const now=new Date('2026-12-07T05:00:00Z');const s=createSession(p.id,4,'practice','old-session',now);const answered=appendAnswer(s,null,10,now);const event={...answered.events[0],questionId:'G4-C07-006',contentVersion:'1.1.1',policyVersion:'1.1.1'};
 const legacy={...answered,contentVersion:'1.1.1',policyVersion:'1.1.1',queue:[event.questionId],events:[event]};await old.table('sessions').add(legacy);await old.table('answerEvents').add(event);old.close();
 await database.open();expect(await database.profiles.get(p.id)).toEqual(p);expect(await database.answerEvents.get(event.id)).toEqual(event);expect(await database.dailyStates.count()).toBe(0);
 const next=await openSession(p.id,4,'practice',undefined,database);expect(next.id).not.toBe(legacy.id);expect(next.contentVersion).toBe('1.1.4');expect((await database.sessions.get(legacy.id))?.status).toBe('archived');expect(await database.answerEvents.get(event.id)).toEqual(event);
});

it('upgrades old long diagnostic atomically without deleting persisted answers',async()=>{const p=await createProfile(1,values,database);let s=await openSession(p.id,1,'diagnostic',undefined,database);delete s.diagnosticStrategy;await database.sessions.put(s);for(let i=0;i<12;i++){s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],1,database);s=await advance(s,database);}const before=await database.answerEvents.toArray();const resumed=await openSession(p.id,1,'diagnostic',undefined,database);expect(resumed.status).toBe('completed');expect(resumed.events).toEqual(s.events);expect(await database.answerEvents.toArray()).toEqual(before);});

it('R4 persists the guide acknowledgement and the exact battle boundary across pause and reload',async()=>{
 const p=await createProfile(2,values,database);let s=await openSession(p.id,2,'practice','G2-C01',database,true);expect(s.positionRun?.guidePending).toBe(true);await expect(saveAnswer(s,null,1,database)).rejects.toThrow();s=await pause(s,100,database);database.close();await database.open();s=await openSession(p.id,2,'practice','G2-C01',database);expect(s.positionRun?.guidePending).toBe(true);
 s=await confirmPositionGuide(s,database);expect(s.events).toHaveLength(0);for(let i=0;i<3;i++){s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],10,database);if(i<2)s=await advance(s,database);}const events=s.events;s=await pause(s,0,database);database.close();await database.open();s=await openSession(p.id,2,'practice','G2-C01',database);expect(s.events).toEqual(events);expect(s.positionRun?.guidePending).toBe(false);s=await advance(s,database);expect(s.queue).toHaveLength(4);expect(s.events).toHaveLength(3);expect(await database.dailyStates.count()).toBe(0);
});


it('R4 target minutes do not terminate the position, but the parent daily limit still blocks new answers',async()=>{
 const p=await createProfile(1,values,database);await database.profiles.update(p.id,{learningPreferences:{targetMinutes:5,continuous:true,restReminder:true,maxMinutes:10}});let s=await openSession(p.id,1,'practice','G1-C01',database);s=await saveAnswer(s,null,5*60000,database);s=await advance(s,database);expect(s.status).toBe('active');s=await saveAnswer(s,null,5*60000,database);s=await advance(s,database);await expect(saveAnswer(s,null,1,database)).rejects.toThrow('Batas waktu belajar hari ini tercapai');expect((await database.sessions.get(s.id))?.events).toHaveLength(2);
});

it('R2 isolates free practice from position sessions and resumes each exact question',async()=>{
 const p=await createProfile(1,values,database);let pos=await openSession(p.id,1,'practice','G1-C01',database,true,'position');pos=await confirmPositionGuide(pos,database);pos=await saveAnswer(pos,null,12,database);pos=await pause(pos,0,database);
 let free=await openSession(p.id,1,'practice','G1-C01',database,false,'free');expect(free.id).not.toBe(pos.id);expect(free.practiceLane).toBe('free');free=await saveAnswer(free,null,10,database);free=await pause(free,0,database);
 const latest=await learningSummary(p.id,1,database);expect(latest.position?.id).toBe(pos.id);expect(latest.freePractice?.id).toBe(free.id);
 const resumed=await openSession(p.id,1,'practice','G1-C01',database,true,'position');expect(resumed.id).toBe(pos.id);expect(resumed.events).toEqual(pos.events);expect(resumed.queue).toEqual(pos.queue);expect(await database.answerEvents.count()).toBe(2);
});
it('R2 preserves an unclassified legacy practice session when resumed through the free route',async()=>{
 const p=await createProfile(1,values,database);const old=await openSession(p.id,1,'practice','G1-C01',database);const saved=await saveAnswer(old,null,10,database);const resumed=await openSession(p.id,1,'practice','G1-C01',database,false,'free');expect(resumed.id).toBe(saved.id);expect(resumed.practiceLane).toBeUndefined();expect(resumed.events).toEqual(saved.events);
});
