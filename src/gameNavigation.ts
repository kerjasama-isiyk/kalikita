import {useEffect,useRef} from 'react';
// A single priority dispatcher. History entries contain no protected profile data.
const handlers=new Map<symbol,{priority:number;run:()=>boolean}>();
export function dispatchBack(){for(const h of [...handlers.values()].sort((a,b)=>b.priority-a.priority))if(h.run())return true;return false;}
export function useBackHandler(priority:number,run:()=>boolean){const latest=useRef(run);latest.current=run;useEffect(()=>{const key=Symbol();handlers.set(key,{priority,run:()=>latest.current()});return()=>{handlers.delete(key);};},[priority]);}
const marker='kalikitaBackGuard';
export function useBackGuard(active:boolean){const live=useRef(active);live.current=active;useEffect(()=>{if(active&&!history.state?.[marker])history.pushState({[marker]:true},'');const pop=()=>{if(!live.current)return;if(!history.state?.[marker])history.pushState({[marker]:true},'');dispatchBack();};window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop);},[active]);}
