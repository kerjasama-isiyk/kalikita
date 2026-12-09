export interface AudioPreferences { music: boolean; volume: number; effects: boolean; effectsVolume: number; narration: boolean }
export type MusicPreferences=Pick<AudioPreferences,'music'|'volume'>;
export const audioDefaults: Readonly<AudioPreferences>={music:true,volume:25,effects:true,effectsVolume:60,narration:true};
export const audioKey=(scope:string)=>`kalikita:audio:v1:${scope}`;
export const musicKey='kalikita:music:v2';
export function normalizeAudio(value:unknown):AudioPreferences {
 const v=value&&typeof value==='object'?value as Partial<AudioPreferences>:{};
 return {music:typeof v.music==='boolean'?v.music:audioDefaults.music,volume:typeof v.volume==='number'&&Number.isFinite(v.volume)?Math.min(100,Math.max(0,Math.round(v.volume))):audioDefaults.volume,effects:v.effects!==false,effectsVolume:typeof v.effectsVolume==='number'&&Number.isFinite(v.effectsVolume)?Math.min(100,Math.max(0,Math.round(v.effectsVolume))):audioDefaults.effectsVolume,narration:v.narration!==false};
}
export function normalizeMusic(value:unknown):MusicPreferences{const {music,volume}=normalizeAudio(value);return {music,volume};}
export function readMusic():MusicPreferences{try{const raw=localStorage.getItem(musicKey);if(raw!==null)return normalizeMusic(JSON.parse(raw));
 // The family setting is the migration source. An explicit legacy off is kept; missing preferences are on.
 return normalizeMusic(JSON.parse(localStorage.getItem(audioKey('family'))??'null'));
 }catch{return normalizeMusic(null);}}
export function writeMusic(value:MusicPreferences){try{localStorage.setItem(musicKey,JSON.stringify(normalizeMusic(value)));}catch{/* session preference still works */}}
export function readAudio(scope:string):AudioPreferences{try{return normalizeAudio(JSON.parse(localStorage.getItem(audioKey(scope))??'null'));}catch{return {...audioDefaults};}}
export function writeAudio(scope:string,value:AudioPreferences){try{localStorage.setItem(audioKey(scope),JSON.stringify(normalizeAudio(value)));}catch{/* device storage unavailable: session preference still works */}}
export function removeAudio(scope:string){try{localStorage.removeItem(audioKey(scope));}catch{/* unavailable */}}
