import GameCollection from './GameCollection';
import Numeria from './Numeria';
import {readGame} from './gameStore';
import {heroes} from './gameEngine';
import {heroThumb} from './gameImages';
import Kiko,{avatarAsset} from './Kiko';
import {useEffect,useState} from 'react';
import AdventureMap from './AdventureMap';
import LearningArena from './LearningArena';
import RealLearningArena from './RealLearningArena';
import DailyLearningArena from './DailyLearningArena';
import LearningProgressPanel from './LearningProgressPanel';
import type {DailyContent} from './dailyContent';
import type {Progress} from './dailyEngine';
import {activeCompetency,dailyAnalytics} from './dailyEngine';
import {readDaily,recordObservedDate,setDailyOptional} from './dailyStore';
import {localDate} from './learningEngine';
import type {TrialProfile} from './db';
import {gradeConfig,grades,type Grade} from './grades';
import {learningSummary} from './learningStore';
import {competenciesForGrade} from './competencyMap';
import {recommend,type Mode} from './learningEngine';
export default function ChildDashboard({profile,onBack,onEdit,dailyContent}:{profile:TrialProfile;onBack:()=>void;onEdit:()=>void;dailyContent?:DailyContent}){
 const [view,setView]=useState<'dashboard'|'map'|'arena'|'real'|'daily'|'world'|'collection'>('dashboard');const [material,setMaterial]=useState<Grade>(profile.grade),[mode,setMode]=useState<Mode>('diagnostic'),[target,setTarget]=useState<string|undefined>(),[summary,setSummary]=useState<Awaited<ReturnType<typeof learningSummary>>|null>(null),[error,setError]=useState('');
 const [game,setGame]=useState<Awaited<ReturnType<typeof readGame>>|null>(null),[gameError,setGameError]=useState(''),[regionIds,setRegionIds]=useState<string[]|undefined>();
 useEffect(()=>{let live=true;if(view==='dashboard'){setGameError('');void readGame(profile.id).then(g=>{if(live)setGame(g);}).catch(()=>{if(live)setGameError('Koleksi belum dapat dibuka.');});}return()=>{live=false;};},[profile.id,view]);
 const [adultOpen,setAdultOpen]=useState(false);
 const ready=gradeConfig(material).content==='baseline';
 const [progress,setProgress]=useState<Progress|null>(null),[dailyError,setDailyError]=useState(''),[dailyBusy,setDailyBusy]=useState(false);
 useEffect(()=>{let live=true;setProgress(null);setDailyError('');if(ready&&dailyContent&&(view==='dashboard'||view==='map'))recordObservedDate(profile.id,material).then(()=>readDaily(profile.id,material)).then(x=>{if(live)setProgress(x);}).catch(e=>{if(live)setDailyError(e instanceof Error?e.message:'Progres belum dapat dibuka.');});return()=>{live=false;};},[profile.id,material,view,ready,dailyContent]);
 useEffect(()=>{let live=true;setSummary(null);setError('');if(ready&&view==='dashboard')learningSummary(profile.id,material).then(x=>{if(live)setSummary(x);}).catch(()=>{if(live)setError('Riwayat belum dapat dibuka.');});return()=>{live=false;};},[profile.id,material,view,ready]);
 useEffect(()=>{if(view!=='dashboard'){document.getElementById(view==='world'?'world-title':view==='collection'?'game-title':view==='map'?'map-title':view==='arena'?'arena-title':view==='daily'?'daily-arena-title':'real-arena-title')?.focus({preventScroll:true});window.scrollTo(0,0);}},[view]);
 function close(){const previous=view;setView('dashboard');requestAnimationFrame(()=>{document.getElementById(previous==='world'?'open-world':previous==='collection'?'open-collection':previous==='map'?'open-adventure-map':previous==='arena'?'open-arena':'start-learning')?.focus({preventScroll:true});window.scrollTo(0,0);});}
 function start(m:Mode,c?:string){setMode(m);setTarget(c);setView('real');}
 if(view==='world')return <Numeria grade={material} onBack={close} onRegion={ids=>{setRegionIds(ids);setView('map');}}/>;
 if(view==='collection'&&game)return <GameCollection profileId={profile.id} game={game} onBack={close} onSelect={id=>setGame(old=>old?{...old,heroId:id}:old)}/>;
 if(view==='daily'&&ready&&dailyContent)return <DailyLearningArena profile={profile} grade={material} catalog={dailyContent.catalog} lessons={dailyContent.lessons} onBack={close}/>;
 if(view==='map')return <AdventureMap profile={{...profile,grade:material}} onBack={close} onPractice={c=>start('practice',c)} onDiagnostic={c=>start('diagnostic',c)} completed={progress?.completed} regionIds={regionIds}/>;
 if(view==='arena'&&ready)return <LearningArena grade={material} onBack={close} soundEnabled={profile.soundEnabled}/>;
 if(view==='real'&&ready)return <RealLearningArena profile={profile} grade={material} mode={mode} target={target} onBack={close}/>;
 const config=gradeConfig(profile.grade),junior=gradeConfig(material).theme==='junior',diag=summary?.diagnostic,done=diag?.status==='completed',rec=ready?competenciesForGrade(material).find(c=>c.id===recommend(material,diag?.results??{})):undefined;
 const dailyStats=progress&&dailyContent?dailyAnalytics(progress,dailyContent.catalog,localDate()):null;const dailyComp=progress&&dailyContent?activeCompetency(progress,dailyContent.catalog):undefined;const dailyActive=progress?.sessions.at(-1);const finishedToday=dailyActive?.status==='completed'&&(dailyActive.date===localDate()||dailyActive.events.at(-1)?.localDate===localDate());
 const diagnosticLabel=done?'Diagnostik selesai':diag?'Lanjutkan diagnostik':'Mulai diagnostik';
 return <section className="child-dashboard child-first view" data-theme={config.theme} aria-labelledby="dashboard-title">
 <div className="child-nav"><button className="back" onClick={onBack}>← Ganti profil</button><span className="grade-label">Kelas {material} {gradeConfig(material).level}</span></div>
 <div className="child-greeting"><Kiko pose="welcome" size={88}/><div><h2 id="dashboard-title" tabIndex={-1}>Halo, {profile.name}!</h2><p>Ayo bermain matematika!</p></div><img className="child-avatar" src={avatarAsset(profile.avatar)} alt="" width="40" height="40"/></div>
 <section className="daily-mission real-mission child-main-action"><h3>{!ready?'Pilih materi belajar':finishedToday?'Hebat, belajar selesai!':'Petualangan hari ini'}</h3>{ready?<><p>Target sesi {junior?10:20} menit</p><button id="start-learning" className="primary" disabled={!summary||!!(done&&dailyContent&&(!progress||finishedToday))} onClick={()=>done&&dailyContent?setView('daily'):start(done?'practice':'diagnostic')}>{done&&dailyContent?(finishedToday?'Belajar hari ini selesai':dailyActive&&['lesson','active','paused'].includes(dailyActive.status)?'Lanjutkan belajar hari ini':'Mulai belajar hari ini'):summary?.practice&&done?'Lanjutkan belajar':'Mulai belajar'}</button>{!done&&<p className="child-small">Kiko akan mengenal kemampuanmu dulu.</p>}</>:<p>Pilih kelas 1 atau 4 di pengaturan.</p>}{error&&<p role="alert">{error}</p>}</section>
 <div className="child-shortcuts"><button id="open-adventure-map" className="secondary" disabled={!ready} onClick={()=>{setRegionIds(undefined);setView('map');}}><span aria-hidden="true" className="child-symbol">◇</span>Buka peta petualangan</button><button className="secondary" disabled={!ready||!summary} onClick={()=>start('practice')}><span aria-hidden="true" className="child-symbol">✎</span>{summary?.practice?'Lanjutkan latihan':'Latihan bebas'}</button></div>
 {game&&<div className="game-shortcuts"><button id="open-world" className="secondary" onClick={()=>setView('world')}>Dunia Numeria</button><button id="open-collection" className="secondary" onClick={()=>setView('collection')}>{game.heroId&&heroes.find(h=>h.id===game.heroId)&&<img src={heroThumb(heroes.find(h=>h.id===game.heroId)!.slug)} alt="" width="32" height="32"/>}Koleksiku · Lv. {game.level}</button></div>}{gameError&&<p role="alert">{gameError}</p>}
 {dailyStats&&<section className="child-progress"><strong>Perjalananku</strong><progress max={dailyStats.coreTotal||1} value={dailyStats.coreCompleted} aria-label="Pos petualangan selesai"/><small>{dailyStats.coreCompleted} dari {dailyStats.coreTotal} pos selesai</small></section>}
 <details className="child-adult" open={adultOpen} onToggle={e=>setAdultOpen(e.currentTarget.open)}><summary>Untuk orang tua · pengaturan &amp; riwayat</summary><div className="adult-body"><button className="secondary" onClick={onEdit}>Edit profil saya</button><section className="material-picker"><label htmlFor="material-grade">Kelas materi yang ingin dipelajari</label><select id="material-grade" value={material} onChange={e=>setMaterial(Number(e.target.value) as Grade)}>{grades.map(g=><option key={g.grade} value={g.grade} disabled={g.content!=='baseline'&&g.grade!==profile.grade}>Kelas {g.grade} {g.level}{g.content==='planned'?' — belum tersedia':''}</option>)}</select><small>Pilihan ini tidak mengubah kelas profil.</small></section>{ready&&<button className="secondary" disabled={!summary} onClick={()=>start('diagnostic')}>{diagnosticLabel}</button>}{ready&&<p className="study-note">{done?dailyComp?`Pos aktif: ${dailyContent?.names[dailyComp.id]??dailyComp.id}`:'Penguatan sesuai agenda review.':`Saran latihan: ${rec?.name??'kompetensi awal'}`}</p>}<section><h3>Jejak belajarku</h3>{summary?.events.length?<><p>{summary.events.length} jawaban tersimpan · {summary.completedPractice} latihan selesai</p><small>Diagnostik: {Object.keys(diag?.results??{}).length}/{competenciesForGrade(material).filter(c=>c.required_for_path).length} pos dipetakan.</small></>:<p>Belum ada data sesi belajar.</p>}</section>{summary?.sessions.some(s=>s.contentVersion!==dailyContent?.catalog.version)&&<small>Riwayat versi lama tetap tersimpan. Sesi yang tidak kompatibel dimulai ulang.</small>}{dailyContent&&progress&&<><LearningProgressPanel progress={progress} catalog={dailyContent.catalog} names={dailyContent.names}/><section className="daily-lesson"><label><input type="checkbox" checked={progress.optional} disabled={dailyBusy||!!(dailyActive&&['lesson','active','paused'].includes(dailyActive.status))} onChange={e=>{setDailyBusy(true);setDailyError('');void setDailyOptional(progress,e.target.checked).then(setProgress).catch(err=>setDailyError(err instanceof Error?err.message:'Pengaturan belum tersimpan.')).finally(()=>setDailyBusy(false));}}/> Ikut materi pengayaan (opsional)</label><small>Pengayaan tidak menjadi syarat ketuntasan.</small></section></>}{ready&&<button id="open-arena" className="text-action" onClick={()=>setView('arena')}>Coba arena belajar</button>}<small>Area ini belum dilindungi PIN.</small></div></details>{dailyError&&<p role="alert">{dailyError}</p>}
 </section>;
}
