import {rewardVersion} from './contentCompatibility';
import type {DailySessionRow,DailyEventRow,DailyStateRow} from './dailyStore';
import registry from './game-assets.json';
export const heroes=registry.heroes;
export const regions=registry.regions;
export const anchors=registry.anchors;
export const heroIds=heroes.map(h=>h.id);
export const validHero=(id:string)=>heroIds.includes(id);
export const profileAvatarIds=heroes.map(h=>`profile-${h.slug}`);
export const activeHeroSlugs=['elior','arden','seraph','liora'] as const;
export const activeAvatarIds=activeHeroSlugs.map(slug=>`profile-${slug}`);
export function heroForAvatar(avatar:string){return heroes.find(h=>`profile-${h.slug}`===avatar);}
export function characterForProfile(avatar:string,heroId?:string){return heroForAvatar(avatar)??heroes.find(h=>h.id===heroId);}

export function avatarName(id:string){return heroes.find(h=>`profile-${h.slug}`===id)?.name??({kiko:'Kiko',dino:'Dino',bunny:'Kelinci',astro:'Astro'} as Record<string,string>)[id]??'Kiko';}
export type RewardSession=Pick<DailySessionRow,'id'|'profileId'|'grade'|'status'|'contentVersion'|'policyVersion'>;
export type RewardEvent=Pick<DailyEventRow,'profileId'|'grade'|'sessionId'|'purpose'|'localDate'|'value'|'contentVersion'|'policyVersion'>;
export type RewardState=Pick<DailyStateRow,'profileId'|'grade'|'completed'>;
// Derived rewards, no mutable balance or replay reward. One credit per local completion date, across grades.
export function gameProgress(profileId:string,sessions:RewardSession[],events:RewardEvent[],states:RewardState[]){
 const valid=rewardVersion;
 const eligible=new Map(sessions.filter(s=>s.profileId===profileId&&s.status==='completed'&&valid(s)).map(s=>[s.id,s]));
 const dates=new Map<string,string>();
 for(const e of events){const s=eligible.get(e.sessionId);if(!s||s.grade!==e.grade||e.profileId!==profileId||!valid(e)||!/^\d{4}-\d{2}-\d{2}$/.test(e.localDate))continue;
  // Any genuine answer, assisted or independent; a skipped/retry-only session cannot earn rewards.
  if(e.value!==null&&e.purpose!=='guided_retry')dates.set(e.sessionId,dates.get(e.sessionId)??'');
 }
 for(const e of events){const s=eligible.get(e.sessionId);if(dates.has(e.sessionId)&&s?.grade===e.grade&&e.profileId===profileId&&valid(e)&&/^\d{4}-\d{2}-\d{2}$/.test(e.localDate)&&e.localDate>(dates.get(e.sessionId)??''))dates.set(e.sessionId,e.localDate);}
 const days=new Set([...dates.values()].filter(Boolean)).size;
 const known=new Set(regions.flatMap(r=>r.ids));
 const completed=new Set(states.filter(s=>s.profileId===profileId).flatMap(s=>Object.keys(s.completed).filter(id=>known.has(id)&&id.startsWith(`G${s.grade}-`)))).size;
 const xp=days*20+completed*10,coins=days*5;
 return {days,completed,xp,coins,level:1+Math.floor(xp/100),next:xp%100,achievements:[{id:'first',name:'Petualangan pertama',unlocked:days>=1},{id:'three',name:'Tiga hari belajar',unlocked:days>=3},{id:'skill',name:'Kemampuan baru',unlocked:completed>=1},{id:'five',name:'Lima pos tuntas',unlocked:completed>=5},{id:'ten',name:'Sepuluh hari belajar',unlocked:days>=10}]};
}
