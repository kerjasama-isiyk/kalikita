import {useEffect,useRef} from 'react';
export function useDemoSound(){
 const audio=useRef<AudioContext|null>(null);
 useEffect(()=>()=>{const ctx=audio.current;audio.current=null;if(ctx)void ctx.close().catch(()=>{});},[]);
 function play(kind:'correct'|'retry'|'complete',enabled:boolean){
  if(!enabled)return;
  try{
   const ctx=audio.current??new AudioContext();audio.current=ctx;
   const notes=kind==='retry'?[392]:kind==='correct'?[523.25,659.25]:[523.25,659.25,783.99];
   if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
   notes.forEach((hz,i)=>{const start=ctx.currentTime+i*.10;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.07,start+.02);gain.gain.exponentialRampToValueAtTime(.001,start+.15);osc.connect(gain);gain.connect(ctx.destination);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(start);osc.stop(start+.16);});
  }catch{/* Audio unavailable: the visual feedback remains fully usable. */}
 }
 function silence(){const ctx=audio.current;audio.current=null;if(ctx)void ctx.close().catch(()=>{});}
 return {play,silence};
}
