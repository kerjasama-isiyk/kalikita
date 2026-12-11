import {useAudioSettings} from './AudioSettings';
import {useEffect,useState} from 'react';
export function readableMath(text:string){return text.replace(/×/g,' kali ').replace(/÷/g,' dibagi ').replace(/\+/g,' tambah ').replace(/−/g,' dikurangi ').replace(/=/g,' sama dengan ').replace(/[□…]/g,' kosong ').replace(/\s+/g,' ').trim();}
/** Explicit opt-in. Only device-local Indonesian speech; never transmit text to online voices. */
export default function ReadAloud({text,enabled=true}:{text:string;enabled?:boolean}){
 const {settings,setNarrating}=useAudioSettings();enabled=enabled&&settings.narration;
 const [message,setMessage]=useState(''),[speaking,setSpeaking]=useState(false);
 useEffect(()=>{setMessage('');setSpeaking(false);return()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();};},[text,enabled]);
 useEffect(()=>{setNarrating(speaking);return()=>setNarrating(false);},[speaking,setNarrating]);
 useEffect(()=>{const pause=()=>{if(document.hidden){window.speechSynthesis?.cancel();setSpeaking(false);}};document.addEventListener('visibilitychange',pause);return()=>document.removeEventListener('visibilitychange',pause);},[]);
 function read(){if(!enabled)return;if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){setMessage('Suara bacaan belum tersedia di perangkat ini.');return;}const synth=window.speechSynthesis;if(speaking){synth.cancel();setSpeaking(false);return;}const voice=synth.getVoices().find(v=>v.localService&&/^id(?:[-_]|$)/i.test(v.lang));if(!voice){setMessage('Suara bahasa Indonesia lokal belum tersedia. Kamu tetap bisa membaca soal.');return;}try{synth.cancel();const u=new SpeechSynthesisUtterance(readableMath(text));u.voice=voice;u.lang=voice.lang;u.rate=.86;u.onend=()=>setSpeaking(false);u.onerror=()=>{setSpeaking(false);setMessage('Bacaan suara belum berhasil.');};setMessage('');setSpeaking(true);synth.speak(u);}catch{setSpeaking(false);setMessage('Bacaan suara belum tersedia.');}}
 return <div className="read-aloud"><button type="button" className="text-action" disabled={!enabled} aria-label={speaking?'Hentikan bacaan':'Dengarkan'} onClick={read}><svg className="read-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16 8q5 4 0 8"/></svg><span>{speaking?'Hentikan bacaan':'Dengarkan'}</span></button>{message&&<small role="status">{message}</small>}</div>;
}
