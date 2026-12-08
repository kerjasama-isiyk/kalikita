import {useState} from 'react';
import type {Visual} from './learningEngine';
const symbols:Record<string,string>={apel:'🍎',jeruk:'🍊',buku:'📘',kue:'🧁',bintang:'★',kelereng:'●',balok:'■',pensil:'✏️',stiker:'✿',bola:'⚽',permen:'🍬',telur:'🥚',kursi:'🪑',titik:'●'};
function Objects({name,count}:{name:string;count:number}){const [marked,setMarked]=useState<number[]>([]);return count===0?<div className="visual-empty" aria-label="Tidak ada benda">Kosong</div>:<div className="visual-objects">{Array.from({length:count},(_,i)=><button type="button" key={i} aria-label={name} aria-pressed={marked.includes(i)} className="visual-object" onClick={()=>setMarked(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i])}><span aria-hidden="true">{symbols[name]??'●'}</span></button>)}</div>}
export default function QuestionVisual({visual:v}:{visual:Visual|null}){if(!v)return null;
 switch(v.type){
 case 'object_count':return <section className="question-visual" aria-label="Gambar benda"><Objects name={v.object} count={v.count}/></section>;
 case 'two_groups':return <section className="question-visual visual-pair" aria-label="Bandingkan kelompok"><div><span>Kelompok A</span><Objects name={v.object} count={v.group_a}/></div><div><span>Kelompok B</span><Objects name={v.object} count={v.group_b}/></div></section>;
 case 'group_array':return <section className="question-visual" aria-label="Gambar kelompok"><div className="visual-groups">{Array.from({length:v.groups},(_,i)=><div key={i} className="visual-group" role="group" aria-label="Kelompok benda"><Objects name={v.object} count={v.members_per_group}/></div>)}</div>{v.extra!==undefined&&<div className="visual-extra"><span>Benda di luar kelompok</span><Objects name={v.object} count={v.extra}/></div>}</section>;
 case 'number_line':return <section className="question-visual" aria-label="Urutan bilangan"><div className="visual-line">{v.terms.map((n,i)=><span key={i} className={i===v.missing_index?'missing':''} aria-label={i===v.missing_index?'Bilangan yang hilang':String(n)}>{i===v.missing_index?'?':n}</span>)}</div></section>;
 case 'area_model':{const parts=v.parts.filter(n=>n>0);return <section className="question-visual" aria-label="Model luas"><div className="area-model"><span>{v.multiplier}</span><div className="area-parts">{parts.map((n,i)=><div key={i} style={{flex:n}}><span>{n}</span><div className="area-cell"/></div>)}</div></div></section>;}
 default:throw Error('Visual konten tidak didukung.');
 }
}
