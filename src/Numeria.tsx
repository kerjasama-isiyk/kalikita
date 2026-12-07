import {useState} from 'react';
import {anchors,regions} from './gameEngine';
import {gameAsset} from './gameImages';
import type {Grade} from './grades';
import {competenciesForGrade} from './competencyMap';
export default function Numeria({grade,onRegion,onBack}:{grade:Grade;onRegion:(ids:string[])=>void;onBack:()=>void}){
 const [active,setActive]=useState<string|null>(null);const gradeIds=new Set(competenciesForGrade(grade).map(c=>c.id));const available=(r:typeof regions[number])=>r.ids.filter(id=>gradeIds.has(id));
 return <section className="view numeria"><button className="back" onClick={onBack}>← Ruang belajar</button><h2 id="world-title" tabIndex={-1}>Dunia Numeria</h2><p>Pilih tempat untuk berpetualang!</p><div className="numeria-map"><img src={gameAsset('maps/numeria-world-map.webp')} alt="Peta dunia Numeria"/>{anchors.map((a,i)=>{const r=regions.find(r=>r.id===a.id)!;return <button key={a.id} aria-label={r.name} aria-pressed={active===r.id} style={{left:`${a.x*100}%`,top:`${a.y*100}%`}} onClick={()=>{setActive(r.id);document.getElementById('region-'+r.id)?.scrollIntoView({block:'nearest'});}}>{i+1}</button>;})}</div><div className="numeria-regions">{regions.map(r=>{const ids=available(r);return <article id={'region-'+r.id} key={r.id} data-active={active===r.id}><img src={gameAsset(`regions/${r.id}.webp`)} alt=""/><h3>{r.name}</h3><button className="secondary" disabled={!ids.length} onClick={()=>onRegion(ids)}>{ids.length?'Jelajahi pos':'Belum tersedia'}</button></article>;})}</div></section>;
}
