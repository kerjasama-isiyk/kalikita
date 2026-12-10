import 'fake-indexeddb/auto';
import {beforeEach,afterEach,it,expect} from 'vitest';
import {KaliKitaDB,createProfile,updateProfile} from './db';
import {openSession,saveAnswer,advance} from './learningStore';
import {currentQuestion} from './learningEngine';
import {snapshot,validateBackup,restoreBackup,encryptBackup,decryptBackup} from './backupStore';
import {readGame} from './gameStore';
import {configurePin,createRecovery,recoverPin,unlockPin} from './parentStore';
import {compatibleEvidence,compatibleDiagnostic} from './contentCompatibility';
let a:KaliKitaDB,b:KaliKitaDB;
beforeEach(()=>{a=new KaliKitaDB('backup-a-'+crypto.randomUUID());b=new KaliKitaDB('backup-b-'+crypto.randomUUID());});afterEach(async()=>{await a.delete();await b.delete();});
const pref={name:'Uji',avatar:'kiko' as const,soundEnabled:false};
const password='uji backup panjang 2026';
it('round-trips encrypted individual profile and preserves persisted XP and active session',async()=>{const p=await createProfile(1,pref,a);await createProfile(4,{...pref,name:'Saudara'},a);let s=await openSession(p.id,1,'practice',undefined,a);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],100,a);const data=await snapshot(p.id,a);const encrypted=await encryptBackup(data,password);expect(encrypted).not.toContain('Saudara');const decoded=await decryptBackup(encrypted,password);expect(decoded.profiles).toHaveLength(1);expect(await restoreBackup(decoded,b)).toEqual({added:1,unchanged:0});expect(await b.sessions.get(s.id)).toMatchObject({id:s.id,queue:s.queue,events:s.events});expect((await readGame(p.id,b)).xp).toBe((await readGame(p.id,a)).xp);expect(await restoreBackup(decoded,b)).toEqual({added:0,unchanged:1});});
it('rejects wrong passwords and tampered ciphertext',async()=>{await createProfile(1,pref,a);const text=await encryptBackup(await snapshot(undefined,a),password);await expect(decryptBackup(text,'salah password sekali')).rejects.toThrow();const x=JSON.parse(text);x.data=(x.data[0]==='a'?'b':'a')+x.data.slice(1);await expect(decryptBackup(JSON.stringify(x),password)).rejects.toThrow();});
it('rejects invalid references before writing anything',async()=>{const p=await createProfile(1,pref,a);const s=await openSession(p.id,1,'practice',undefined,a);await saveAnswer(s,null,10,a);const data=await snapshot(undefined,a);data.answerEvents[0].profileId='not-owner';expect(()=>validateBackup(data)).toThrow();await expect(restoreBackup(data,b)).rejects.toThrow();expect(await b.profiles.count()).toBe(0);});
it('rejects divergent existing profile and rolls back earlier inserts',async()=>{const p=await createProfile(1,pref,a);await restoreBackup(await snapshot(p.id,a),b);await updateProfile(p.id,{...pref,name:'Lain'},b);const other=await createProfile(4,{...pref,name:'Saudara'},a);const data=await snapshot(undefined,a);data.profiles.sort(x=>x.id===other.id?-1:1);await expect(restoreBackup(data,b)).rejects.toThrow('Tidak ada data ditimpa');expect(await b.profiles.count()).toBe(1);expect((await b.profiles.get(p.id))?.name).toBe('Lain');});
it('recovers PIN with a single-use random code without deleting profiles',async()=>{const p=await createProfile(1,pref,a);await configurePin('123456',a);const code=await createRecovery(a);await recoverPin(code,'654321',a);expect(await unlockPin('654321',a)).toBe(true);await expect(recoverPin(code,'111111',a)).rejects.toThrow();expect(await a.profiles.get(p.id)).toBeDefined();});
it('accepts compatible historical evidence but never transfers retired IDs',()=>{const old={contentVersion:'1.1.2',policyVersion:'1.1.2',questionId:'G1-C01-001'};expect(compatibleEvidence(old,'1.1.4','1.1.2')).toBe(true);expect(compatibleEvidence({...old,questionId:'G4-C07-004'},'1.1.4','1.1.2')).toBe(false);expect(compatibleDiagnostic({...old,status:'completed',queue:['DG4-007']},'1.1.4','1.1.2')).toBe(false);});
it('resumes a compatible old session while retaining original answer version',async()=>{const p=await createProfile(1,pref,a);let s=await openSession(p.id,1,'practice',undefined,a);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],10,a);const e={...s.events[0],contentVersion:'1.1.2'};await a.answerEvents.put(e);await a.sessions.put({...s,contentVersion:'1.1.2',events:[e]});const resumed=await openSession(p.id,1,'practice',undefined,a);expect(resumed.id).toBe(s.id);expect(resumed.contentVersion).toBe('1.1.4');expect(resumed.events[0].contentVersion).toBe('1.1.2');expect((await readGame(p.id,a)).xp).toBe(10);});

it('restores an active generated item and rejects unknown current question IDs',async()=>{const p=await createProfile(1,pref,a);let s=await openSession(p.id,1,'practice',undefined,a);s=await saveAnswer(s,null,10,a);s=await advance(s,a);expect(currentQuestion(s).mode).toBe('variant');const data=await snapshot(p.id,a);await restoreBackup(data,b);const restored=await openSession(p.id,1,'practice',undefined,b);expect(currentQuestion(restored).id).toBe(currentQuestion(s).id);data.sessions[0].queue[data.sessions[0].queue.length-1]='missing-current-item';expect(()=>validateBackup(data)).toThrow('antrean sesi aktif');});

it('exports CP08.6 payload schema 4 and still accepts CP07 schema 1',async()=>{const p=await createProfile(1,pref,a);const data=await snapshot(p.id,a);expect(data.schema).toBe(4);const older={...data,schema:1 as const};expect(validateBackup(older).schema).toBe(1);expect(await restoreBackup(older,b)).toEqual({added:1,unchanged:0});});

it('restores Learning Center practice and rejects it in legacy schema',async()=>{const p=await createProfile(2,pref,a);let s=await openSession(p.id,2,'practice','G2-C01',a);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],10,a);const data=await snapshot(p.id,a);expect(data.schema).toBe(4);expect(()=>validateBackup({...data,schema:2})).toThrow();await restoreBackup(data,b);const resumed=await openSession(p.id,2,'practice','G2-C01',b);expect(resumed.events).toEqual(s.events);expect(resumed.results).toEqual({});});

it('round-trips grade 2 and 5 provisional diagnostics in schema 4 and rejects legacy schema',async()=>{for(const grade of [2,5] as const){const p=await createProfile(grade,pref,a);let s=await openSession(p.id,grade,'diagnostic',undefined,a);s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],10,a);const data=await snapshot(p.id,a);expect(data.schema).toBe(4);expect(()=>validateBackup({...data,schema:3})).toThrow();await restoreBackup(data,b);const resumed=await openSession(p.id,grade,'diagnostic',undefined,b);expect(resumed.events).toEqual(s.events);expect(resumed.queue).toEqual(s.queue);}});

it('round-trips approved grade 2 and 5 daily sessions including concept review',async()=>{
 const {prepareDailyContent}=await import('./dailyContent'),{dailyMetadata}=await import('./dailyMetadata'),{launchDaily,confirmLesson,answerDaily,nextDaily,readDaily}=await import('./dailyStore'),{addDays}=await import('./dailyEngine'),{getQuestion,localDate}=await import('./learningEngine');
 const cat=prepareDailyContent(dailyMetadata).catalog;
 for(const grade of [2,5] as const){const profile=await createProfile(grade,pref,a);const c=cat.competencies.find(c=>c.grade===grade&&c.required_for_path&&!c.prerequisite_ids.length)!;
 // Seed a prior completed state to test persistence of the new event purpose, not to grant real user mastery.
 const date=localDate();await a.dailyStates.put({profileId:profile.id,grade,maxDate:addDays(date,-1),retryBacklog:[],facts:{},completed:{[c.id]:addDays(date,-1)},sessionIds:[],sequence:0,revision:0,optional:false});
 let p=await launchDaily(profile.id,grade,cat,a);p=await confirmLesson(p,cat,a);while(p.sessions.at(-1)!.status==='active'){const s=p.sessions.at(-1)!,q=getQuestion(s.queue[s.cursor].questionId);p=await answerDaily(p,cat,q.accepted_answers[0],1,a);p=await nextDaily(p,cat,a);}
 expect(p.events.some(e=>e.purpose==='concept_review')).toBe(true);const data=await snapshot(profile.id,a);await restoreBackup(data,b);expect(await readDaily(profile.id,grade,b)).toEqual(p);}
});

it('R4 restores a repeated question occurrence with its exact cursor, feedback, and XP',async()=>{
 const p=await createProfile(5,pref,a);let s=await openSession(p.id,5,'practice','G5-C02',a);
 for(let i=0;i<20;i++){s=await saveAnswer(s,currentQuestion(s).accepted_answers[0],10,a);if(new Set(s.queue).size<s.queue.length)break;s=await advance(s,a);}
 expect(new Set(s.queue).size).toBeLessThan(s.queue.length);const count=s.events.length;const xp=(await readGame(p.id,a)).xp;
 await restoreBackup(await snapshot(p.id,a),b);let resumed=await openSession(p.id,5,'practice','G5-C02',b);expect(resumed.events).toEqual(s.events);expect((await readGame(p.id,b)).xp).toBe(xp);await expect(saveAnswer(resumed,null,1,b)).rejects.toThrow();resumed=await advance(resumed,b);expect(resumed.events).toHaveLength(count);
});
