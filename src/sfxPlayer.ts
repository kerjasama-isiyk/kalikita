import {sfxFiles,cueGain,type SoundCue,type SoundId} from './battleSound';
/** One short sequence at a time. Preparation is called synchronously in a user gesture.
 * The returned ticket is consumed once after a saved answer, never by rendering feedback. */
export class SfxPlayer {
 private context:AudioContext|null=null;
 private loaded:Promise<Map<SoundId,AudioBuffer>>|null=null;
 private resumed:Promise<void>|null=null;
 private nodes=new Set<{source:AudioBufferSourceNode;gain:GainNode}>();
 private timer:ReturnType<typeof setTimeout>|null=null;
 private sequence=0;
 private used=false;
 private preparedAt=0;
 constructor(private readonly base:string,private readonly duck:(value:boolean)=>void){}
 prepare():number|null{
  this.stop();
  if(document.hidden)return null;
  try{
   const C=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
   if(!C)return null;
   let c=this.context;
   if(!c||c.state==='closed'){c=new C();this.context=c;this.loaded=null;}
   // Calling resume before any asynchronous storage or decode work preserves activation on iOS.
   this.resumed=c.state==='running'?Promise.resolve():c.resume();void this.resumed.catch(()=>{});
   if(!this.loaded){const current=c;const loading=Promise.all((Object.keys(sfxFiles) as SoundId[]).map(async id=>{
    const response=await fetch(`${this.base}audio/sfx/${sfxFiles[id]}`);if(!response.ok)throw Error('SFX unavailable');
    const decoded=await current.decodeAudioData(await response.arrayBuffer());return [id,decoded] as const;
   })).then(entries=>new Map<SoundId,AudioBuffer>(entries));this.loaded=loading;void loading.catch(()=>{if(this.loaded===loading)this.loaded=null;});}
   this.preparedAt=performance.now();return this.sequence;
  }catch{return null;}
 }
 async play(ticket:number|null,cues:readonly SoundCue[],volume:number){
  if(ticket===null||ticket!==this.sequence||this.used||!cues.length||volume<=0||document.hidden)return;
  this.used=true;
  const c=this.context,loaded=this.loaded,resumed=this.resumed;
  if(!c||!loaded||!resumed)return;
  try{
   const [buffers]=await Promise.all([loaded,resumed]);
   if(ticket!==this.sequence||this.context!==c||document.hidden||c.state!=='running'||performance.now()-this.preparedAt>2500)return;
   const start=c.currentTime+.025;let end=start;
   this.duck(true);
   for(const cue of cues){const buffer=buffers.get(cue.id);if(!buffer)continue;
    const source=c.createBufferSource(),gain=c.createGain(),node={source,gain};source.buffer=buffer;source.loop=false;gain.gain.value=cueGain(cue,volume);source.connect(gain);gain.connect(c.destination);this.nodes.add(node);
    source.onended=()=>{if(this.nodes.delete(node)){source.disconnect();gain.disconnect();}};
    source.start(start+cue.delay);end=Math.max(end,start+cue.delay+buffer.duration);
   }
   this.timer=setTimeout(()=>{if(ticket===this.sequence){this.timer=null;this.duck(false);}},Math.max(0,(end-c.currentTime)*1000));
  }catch{if(ticket===this.sequence)this.stop();}
 }
 stop(){
  this.sequence++;this.used=false;
  if(this.timer!==null){clearTimeout(this.timer);this.timer=null;}
  for(const node of this.nodes){node.source.onended=null;try{node.source.stop();}catch{/* already stopped */}node.source.disconnect();node.gain.disconnect();}this.nodes.clear();this.duck(false);
 }
 dispose(){this.stop();const c=this.context;this.context=null;this.loaded=null;this.resumed=null;if(c&&c.state!=='closed')void c.close().catch(()=>{});}
}
