export interface LearningPreferences {targetMinutes:number;continuous:boolean;restReminder:boolean;maxMinutes:number|null}
import {gradeConfig,type Grade} from './grades';
export const defaultLearningPreferences=(grade:number):LearningPreferences=>({targetMinutes:gradeConfig(grade as Grade).practiceMinutes,continuous:true,restReminder:true,maxMinutes:null});
export function validateLearningPreferences(value:LearningPreferences):LearningPreferences{
 if(!Number.isInteger(value.targetMinutes)||value.targetMinutes<5||value.targetMinutes>45||typeof value.continuous!=='boolean'||typeof value.restReminder!=='boolean'||(value.maxMinutes!==null&&(!Number.isInteger(value.maxMinutes)||value.maxMinutes<value.targetMinutes||value.maxMinutes>90)))throw Error('Target atau batas waktu tidak valid.');return {...value};
}
export type TimeEvent={localDate:string;durationMs:number};
export function recordedTime(events:TimeEvent[],date:string){return events.filter(e=>e.localDate===date).reduce((sum,e)=>sum+(Number.isFinite(e.durationMs)?Math.max(0,e.durationMs):0),0);}
export function reachedLimit(p:LearningPreferences,ms:number){return p.maxMinutes!==null&&ms>=p.maxMinutes*60000;}
export function validatePin(pin:string){if(!/^\d{6}$/.test(pin))throw Error('PIN harus terdiri dari 6 angka.');}
export const PIN_ITERATIONS=310000;
export interface PinRecord {id:'parent';salt:string;hash:string;failures:number;blockedUntil:number;recoveryHash?:string}
const hex=(b:Uint8Array)=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
async function derive(pin:string,salt:string){const bytes=Uint8Array.from(salt.match(/../g)??[],x=>parseInt(x,16));const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:PIN_ITERATIONS},key,256)));}
export async function makePin(pin:string):Promise<PinRecord>{validatePin(pin);const salt=hex(crypto.getRandomValues(new Uint8Array(16)));return {id:'parent',salt,hash:await derive(pin,salt),failures:0,blockedUntil:0};}
export async function matchesPin(pin:string,record:PinRecord){validatePin(pin);const hash=await derive(pin,record.salt);let mismatch=hash.length^record.hash.length;for(let i=0;i<hash.length;i++)mismatch|=hash.charCodeAt(i)^record.hash.charCodeAt(i);return mismatch===0;}
