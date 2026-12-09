import {useAudioSettings} from './AudioSettings';
import {useEffect,useRef} from 'react';
import {soundPlan,type SoundKind,type SoundMode} from './battleSound';
import {SfxPlayer} from './sfxPlayer';
export function useDemoSound(){
 const {settings,setFeedback}=useAudioSettings();
 const prefs=useRef(settings);prefs.current=settings;
 const player=useRef<SfxPlayer|null>(null),mounted=useRef(false);
 useEffect(()=>{mounted.current=true;const hide=()=>{if(document.hidden)player.current?.stop();};const pagehide=()=>player.current?.stop();document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',pagehide);return()=>{mounted.current=false;document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',pagehide);player.current?.dispose();player.current=null;};},[]);
 useEffect(()=>{player.current?.stop();},[settings.effects,settings.effectsVolume]);
 function prepare(enabled:boolean):number|null{
  if(!mounted.current||!enabled||!prefs.current.effects||prefs.current.effectsVolume===0||document.hidden){player.current?.stop();return null;}
  const p=player.current??new SfxPlayer(import.meta.env.BASE_URL,setFeedback);player.current=p;return p.prepare();
 }
 function playPrepared(ticket:number|null,kind:SoundKind,mode:SoundMode='demo',magic=false){
  if(!mounted.current||!prefs.current.effects)return;
  void player.current?.play(ticket,soundPlan(kind,mode,magic),prefs.current.effectsVolume);
 }
 function play(kind:SoundKind,enabled:boolean){playPrepared(prepare(enabled),kind);}
 function silence(){player.current?.stop();}
 return {prepare,playPrepared,play,silence};
}
