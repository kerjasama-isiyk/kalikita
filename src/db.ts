import {profileAvatarIds,activeAvatarIds,heroForAvatar,characterForProfile,validHero} from './gameEngine';
import Dexie, { type Table } from 'dexie';
import type { Session, AnswerEvent } from './learningEngine';
import type { DailyStateRow, DailySessionRow, DailyEventRow } from './dailyStore';
import type {LearningPreferences,PinRecord} from './parentPolicy';
import { type Grade } from './grades';
import {gradeReadiness} from './gradeReadiness';
export type ProfileId = string;
export type Avatar = 'kiko'|'dino'|'bunny'|'astro'|`profile-${string}`;
export const avatars:Avatar[] = ['kiko','dino','bunny','astro',...profileAvatarIds.map(id=>id as Avatar)];
export const selectableAvatars=activeAvatarIds.map(id=>id as Avatar);
export interface ProfilePreferences { name: string; avatar: Avatar; soundEnabled: boolean; }
export interface TrialProfile extends ProfilePreferences { id: ProfileId; grade: Grade; visits: number; heroId?: string; learningPreferences?:LearningPreferences; gradeHistory: {grade: Grade; since: string|null}[]; }
function defaultPreferences(grade: Grade): ProfilePreferences { return {name:grade===1?'Penjelajah Cilik':grade===4?'Petualang Matematika':`Pelajar Kelas ${grade}`,avatar:grade<=3?'kiko':'dino',soundEnabled:true}; }
export function validatePreferences(input: ProfilePreferences): ProfilePreferences {
 const name=input.name.trim().normalize('NFC');
 if(!name || Array.from(name).length>22 || /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(name)) throw new Error('Nama panggilan harus berisi 1–22 karakter tanpa karakter kontrol.');
 if(!avatars.includes(input.avatar) || typeof input.soundEnabled!=='boolean') throw new Error('Pilihan avatar atau suara tidak valid.');
 return {name,avatar:input.avatar,soundEnabled:input.soundEnabled};
}
export class KaliKitaDB extends Dexie {
 profiles!: Table<TrialProfile, ProfileId>;
 sessions!: Table<Session,string>;
 answerEvents!: Table<AnswerEvent,string>;
 dailyStates!: Table<DailyStateRow,[string,number]>;
 dailySessions!: Table<DailySessionRow,string>;
 dailyEvents!: Table<DailyEventRow,string>;
 familySettings!: Table<PinRecord,string>;
 constructor(name = 'kalikita-local') {
  super(name);
  this.version(1).stores({profiles:'id'});
  this.version(2).stores({profiles:'id'}).upgrade(tx=>tx.table('profiles').toCollection().modify((p: TrialProfile)=>{
   Object.assign(p,defaultPreferences(p.grade),{gradeHistory:[{grade:p.grade,since:null}]});
  }));
  this.version(3).stores({profiles:'id',sessions:'id,profileId,[profileId+grade+mode],status',answerEvents:'id,profileId,sessionId,[profileId+grade]'});
  this.version(4).stores({profiles:'id',sessions:'id,profileId,[profileId+grade+mode],status',answerEvents:'id,profileId,sessionId,[profileId+grade]',dailyStates:'[profileId+grade],profileId',dailySessions:'id,profileId,[profileId+grade]',dailyEvents:'id,profileId,[profileId+grade],sessionId'});
  this.version(5).stores({profiles:'id',sessions:'id,profileId,[profileId+grade+mode],status',answerEvents:'id,profileId,sessionId,[profileId+grade]',dailyStates:'[profileId+grade],profileId',dailySessions:'id,profileId,[profileId+grade]',dailyEvents:'id,profileId,[profileId+grade],sessionId',familySettings:'id'});
 }
}
export const db=new KaliKitaDB();
// Opening a database must never create a child profile.
// Legacy portraits remain readable; a prior valid fantasy hero can supply the matching portrait.
// No bulk rewrite: persist only on explicit profile save or visit.
export function alignedProfile(profile:TrialProfile):TrialProfile {
 const hero=characterForProfile(profile.avatar,profile.heroId);
 return hero?{...profile,avatar:`profile-${hero.slug}`,heroId:hero.id}:profile;
}
export async function listProfiles(database=db){return (await database.profiles.toArray()).map(alignedProfile);}
export async function deleteProfile(id:ProfileId,database=db){
 await database.transaction('rw',[database.profiles,database.sessions,database.answerEvents,database.dailyStates,database.dailySessions,database.dailyEvents],async()=>{
  const profile=await database.profiles.get(id);if(!profile)throw new Error('Profil tidak ditemukan.');
  await database.answerEvents.where('profileId').equals(id).delete();
  await database.sessions.where('profileId').equals(id).delete();
  await database.dailyEvents.where('profileId').equals(id).delete();
  await database.dailySessions.where('profileId').equals(id).delete();
  await database.dailyStates.where('profileId').equals(id).delete();
  await database.profiles.delete(id);
 });
}
export async function recordVisit(id:ProfileId,database=db){
 return database.transaction('rw',database.profiles,async()=>{
  const profile=await database.profiles.get(id);if(!profile)throw new Error('Profil tidak ditemukan.');
  const next={...alignedProfile(profile),visits:profile.visits+1};await database.profiles.put(next);return next;
 });
}
export async function updateProfile(id:ProfileId,input:ProfilePreferences,database=db,newGrade?:Grade){
 if(newGrade!==undefined&&(!Number.isInteger(newGrade)||newGrade<1||newGrade>12))throw new Error('Kelas tidak valid.');
 const valid=validatePreferences(input);
 return database.transaction('rw',database.profiles,async()=>{
  const profile=await database.profiles.get(id);if(!profile)throw new Error('Profil tidak ditemukan.');
  const grade=newGrade??profile.grade;
  const gradeHistory=grade===profile.grade?profile.gradeHistory:[...profile.gradeHistory,{grade,since:new Date().toISOString()}];
  const next={...profile,...valid,grade,gradeHistory,heroId:heroForAvatar(valid.avatar)?.id};await database.profiles.put(next);return next;
 });
}
export async function createProfile(grade:Grade,input:ProfilePreferences,database=db){
 if(!Number.isInteger(grade)||grade<1||grade>12||!gradeReadiness(grade).freePractice)throw new Error('Materi kelas tersebut belum tersedia.');
 const valid=validatePreferences(input);
 const profile:TrialProfile={id:crypto.randomUUID(),grade,visits:0,...valid,heroId:heroForAvatar(valid.avatar)?.id,gradeHistory:[{grade,since:new Date().toISOString()}]};
 await database.profiles.add(profile);return profile;
}

export async function selectHero(id:ProfileId,heroId:string,database=db){if(!validHero(heroId))throw Error('Hero tidak tersedia.');return database.transaction('rw',database.profiles,async()=>{const p=await database.profiles.get(id);if(!p)throw Error('Profil tidak ditemukan.');await database.profiles.update(id,{heroId,avatar:`profile-${heroId.slice(5)}`});return heroId;});}
