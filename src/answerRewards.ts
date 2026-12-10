import {rewardQuestionKey} from './practiceVariants';
import {rewardVersion} from './contentCompatibility';
/** XP derived from persisted answer logs, never a mutable balance. */
export type XPSource='daily'|'learning';
export interface XPSession {id:string;profileId:string;grade:number;contentVersion:string;policyVersion:string;mode?:string}
export interface XPAnswer {id:string;sessionId:string;profileId:string;grade:number;questionId:string;localDate:string;contentVersion:string;policyVersion:string;outcome:string;value:unknown;purpose?:string;mode?:string}
export interface XPReceipt {source:XPSource;id:string}
export interface XPLog {source:XPSource;sessions:XPSession[];events:XPAnswer[]}
const valid=rewardVersion;
export function answerReward(profileId:string,logs:XPLog[],receipt?:XPReceipt){
 const rewards=new Map<string,number>(),without=new Map<string,number>();
 for(const log of logs){const sessions=new Map(log.sessions.filter(s=>s.profileId===profileId&&valid(s)).map(s=>[s.id,s]));
  for(const e of log.events){const s=sessions.get(e.sessionId);if(!s||e.profileId!==profileId||s.grade!==e.grade||!valid(e)||!e.questionId||!/^\d{4}-\d{2}-\d{2}$/.test(e.localDate)||e.value===null||e.value===undefined)continue;
   if(log.source==='learning'&&(s.mode!==e.mode||!['diagnostic','practice'].includes(e.mode??'')))continue;
   if(log.source==='daily'&&!['scheduled_fact_review','competency_evaluation','guided_retry','concept_review'].includes(e.purpose??''))continue;
   const amount=e.outcome==='C'&&e.purpose!=='guided_retry'?10:e.outcome==='H'||(e.outcome==='C'&&e.purpose==='guided_retry')?5:0;if(!amount)continue;
   const key=JSON.stringify([e.grade,rewardQuestionKey(e.questionId),e.localDate]);rewards.set(key,Math.max(rewards.get(key)??0,amount));
   if(receipt?.source!==log.source||receipt.id!==e.id)without.set(key,Math.max(without.get(key)??0,amount));
  }
 }
 const sum=(m:Map<string,number>)=>[...m.values()].reduce((a,b)=>a+b,0);const xp=sum(rewards);
 return {answerXP:xp,earnedXP:receipt?xp-sum(without):0};
}
