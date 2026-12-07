import { useState } from 'react';
import type { TrialProfile } from './db';
import { gradeConfig } from './grades';
import { competenciesForGrade, mapCounts, prerequisiteNames } from './competencyMap';
export default function AdventureMap({profile,onBack}:{profile:TrialProfile;onBack:()=>void}){
 const [expanded,setExpanded]=useState<string|null>(null);
 const config=gradeConfig(profile.grade), list=competenciesForGrade(profile.grade), counts=mapCounts(profile.grade);
 return <section className="adventure-map child-dashboard view" data-theme={config.theme} aria-labelledby="map-title">
 <nav className="map-breadcrumb" aria-label="Navigasi peta"><button className="back" onClick={onBack}>← Ruang belajar</button><span aria-current="page">Peta petualangan</span></nav>
 <div className="map-hero"><div><p className="grade-label">Kelas {profile.grade} {config.level} · {profile.name}</p><h2 id="map-title" tabIndex={-1}>Peta petualangan</h2><p>Kenali pos-pos matematika yang akan kamu jelajahi.</p></div><img src={`${import.meta.env.BASE_URL}brand/kiko.svg`} alt="" width="88" height="88"/></div>
 <section className="map-summary" aria-label="Ringkasan materi"><strong>{counts.total} kompetensi</strong><span>{counts.core} jalur utama · {counts.optional} pengayaan opsional</span><p>Ini adalah peta materi. Progres dan rekomendasi belajar belum tersedia.</p></section>
 {list.length===0?<p className="pending-message">Materi kelas ini belum tersedia.</p>:<ol className="mission-path" aria-label="Daftar kompetensi">{list.map(c=>{const open=expanded===c.id;return <li className="mission-node" key={c.id} data-competency={c.id}><span className="mission-number" aria-hidden="true">{c.level}</span><div className="mission-body"><button className="mission-toggle" onClick={()=>setExpanded(open?null:c.id)} aria-expanded={open} aria-controls={`mission-${c.id}`}><span className="mission-copy"><small>{c.module}</small><strong>{c.name}</strong><span className="mission-kind">{c.required_for_path?'Jalur utama':'Pengayaan opsional'}</span></span><span className="mission-chevron" aria-hidden="true">{open?'−':'+'}</span></button><div className="mission-detail" id={`mission-${c.id}`} hidden={!open}><p><strong>Tujuan belajar</strong></p><p>{c.learning_objective}</p><p><strong>Prasyarat materi</strong></p>{c.prerequisite_ids.length?<ul>{prerequisiteNames(c).map((name,i)=><li key={c.prerequisite_ids[i]}>{name}</li>)}</ul>:<p>Tidak ada prasyarat dalam peta.</p>}<p className="map-pending">Latihan akan tersedia setelah mesin pembelajaran diaktifkan.</p></div></div></li>;})}</ol>}
 <button className="secondary" onClick={onBack}>Kembali ke ruang belajar</button></section>;
}
