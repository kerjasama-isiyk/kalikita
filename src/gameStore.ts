import {db,type KaliKitaDB} from './db';
import {gameProgress} from './gameEngine';
export async function readGame(profileId:string,database:KaliKitaDB=db){return database.transaction('r',[database.profiles,database.dailySessions,database.dailyEvents,database.dailyStates],async()=>{
 const profile=await database.profiles.get(profileId);if(!profile)throw Error('Profil tidak ditemukan.');
 const [sessions,events,states]=await Promise.all([database.dailySessions.where('profileId').equals(profileId).toArray(),database.dailyEvents.where('profileId').equals(profileId).toArray(),database.dailyStates.where('profileId').equals(profileId).toArray()]);
 return {heroId:profile.heroId,...gameProgress(profileId,sessions,events,states)};
});}
