import {db,type KaliKitaDB} from './db';
import {gameProgress,characterForProfile} from './gameEngine';
import {answerReward,type XPReceipt} from './answerRewards';
export async function readGame(profileId:string,database:KaliKitaDB=db,receipt?:XPReceipt){return database.transaction('r',[database.profiles,database.dailySessions,database.dailyEvents,database.dailyStates,database.sessions,database.answerEvents],async()=>{
 const profile=await database.profiles.get(profileId);if(!profile)throw Error('Profil tidak ditemukan.');
 const [sessions,events,states,learningSessions,learningEvents]=await Promise.all([database.dailySessions.where('profileId').equals(profileId).toArray(),database.dailyEvents.where('profileId').equals(profileId).toArray(),database.dailyStates.where('profileId').equals(profileId).toArray(),database.sessions.where('profileId').equals(profileId).toArray(),database.answerEvents.where('profileId').equals(profileId).toArray()]);
 const base=gameProgress(profileId,sessions,events,states,learningSessions,learningEvents);const reward=answerReward(profileId,[{source:'daily',sessions,events},{source:'learning',sessions:learningSessions,events:learningEvents}],receipt);const xp=base.xp+reward.answerXP;
 return {heroId:characterForProfile(profile.avatar,profile.heroId)?.id,...base,...reward,xp,level:1+Math.floor(xp/100),next:xp%100};
});}
