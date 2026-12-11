import {gradeReadiness} from './gradeReadiness';
import {avatarName,heroForAvatar} from './gameEngine';
import {poseImage,lobbyImage} from './rpgPresentation';
import Kiko,{avatarAsset} from './Kiko';
import { useEffect, useState, type FormEvent } from 'react';
import { selectableAvatars, validatePreferences, type Avatar, type ProfilePreferences } from './db';
import { grades, gradeConfig, type Grade } from './grades';
export function Welcome({onStart}:{onStart:()=>void}){
 return <section className="welcome view rpg-welcome" aria-labelledby="welcome-title"><img className="rpg-splash" src={`${import.meta.env.BASE_URL}brand/rpg-splash.webp`} alt="KaliKita — petualangan di Numeria" width="900" height="600"/><div className="welcome-quest"><Kiko pose="welcome" size={76} alt="Kiko si Bintang Kali"/><div><p className="eyebrow">Selamat datang di Numeria</p><h2 id="welcome-title" tabIndex={-1}>Halo, aku Kiko!</h2><p className="welcome-subtitle">Pilih Hero, jelajahi dunia, dan bertumbuh bersama matematika.</p></div></div><button className="primary" onClick={onStart}>Buat profil pertamamu</button><small className="welcome-note">Belajar sesuai kemampuanmu, tanpa terburu-buru.</small></section>;
}
export function Onboarding({onSave,onCancel}:{onSave:(values:ProfilePreferences,grade:Grade)=>Promise<void>;onCancel:()=>void}){
 const [step,setStep]=useState(1),[name,setName]=useState(''),[grade,setGrade]=useState<Grade|null>(null),[avatar,setAvatar]=useState<Avatar>('profile-arden'),[soundEnabled,setSound]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState('');
 useEffect(()=>{document.getElementById('wizard-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[step]);
 async function next(e:FormEvent<HTMLFormElement>){e.preventDefault();if(saving)return;setError('');try{
  if(step===1){const valid=validatePreferences({name,avatar,soundEnabled});setName(valid.name);setStep(2);return;}
  if(grade===null||!gradeReadiness(grade).freePractice)throw new Error('Pilih kelas yang tersedia.');
  if(step===2){setStep(3);return;}
  setSaving(true);await onSave({name,avatar,soundEnabled},grade);
 }catch(e){setError(e instanceof Error?e.message:'Profil belum berhasil disimpan.');setSaving(false);}}
 const chosenHero=heroForAvatar(avatar);
 return <section className="profile-editor view r5-wizard" data-step={step} aria-labelledby="wizard-title"><p className="eyebrow">Langkah {step} dari 3</p><div className="wizard-progress" aria-hidden="true">{[1,2,3].map(n=><span key={n} className={n<=step?'filled':''}/>)}</div><h2 id="wizard-title" tabIndex={-1}>{step===1?'Siapa namamu?':step===2?'Kamu sekarang kelas berapa?':'Pilih teman petualanganmu'}</h2><form onSubmit={e=>void next(e)}>
 {step===1&&<><label htmlFor="wizard-name">Nama panggilan anak</label><input id="wizard-name" value={name} onChange={e=>setName(e.target.value)} required autoComplete="off" placeholder="Nama panggilan"/><small>1–22 karakter. Tidak perlu nama lengkap.</small></>}
 {step===2&&<><label htmlFor="wizard-grade">Kelas saat ini</label><select id="wizard-grade" required value={grade??''} onChange={e=>{const n=Number(e.target.value) as Grade;setGrade(n||null);if(n)setAvatar(n<=3?'profile-arden':'profile-seraph');}}><option value="" disabled>Pilih kelas</option>{grades.map(g=><option key={g.grade} value={g.grade} disabled={!gradeReadiness(g.grade).freePractice}>Kelas {g.grade} {g.level}{!gradeReadiness(g.grade).freePractice?' — belum tersedia':''}</option>)}</select><small>Materi sedang disiapkan untuk kelas lainnya.</small></>}
 {step===3&&<><fieldset disabled={saving}><legend>Pilih karakter (Avatar &amp; Hero)</legend><small>Satu pilihan untuk foto profil dan Hero petualangan.</small>{chosenHero&&<div className="r5-hero-preview" data-hero={chosenHero.slug} style={{backgroundImage:`linear-gradient(0deg,#14182788,transparent 65%),url("${lobbyImage(chosenHero.slug)}")`}}><img src={poseImage(chosenHero.slug,'idle')} alt="" width="220" height="220"/><strong>{avatarName(avatar)}</strong></div>}<div className="avatar-grid">{selectableAvatars.map(a=><button className="avatar-option" key={a} type="button" aria-pressed={avatar===a} onClick={()=>setAvatar(a)}><img src={avatarAsset(a)} alt="" width="64" height="64"/><span>{avatarName(a)}</span></button>)}</div></fieldset><label className="sound-choice"><input type="checkbox" checked={soundEnabled} onChange={e=>setSound(e.target.checked)} disabled={saving}/> Aktifkan suara belajar</label><small>Pilihan ini digunakan saat belajar.</small>{grade&&<div className="profile-preview" data-theme={gradeConfig(grade).theme}><img src={avatarAsset(avatar)} alt="" width="56" height="56"/><div><strong>{name}</strong><p>Kelas {grade} {gradeConfig(grade).level}</p></div></div>}</>}
 {error&&<p className="error" role="alert">{error}</p>}<div className="editor-actions"><button className="secondary" type="button" disabled={saving} onClick={()=>{setError('');if(step===1)onCancel();else setStep(step-1);}}>{step===1?'Batal':'Kembali'}</button><button className="primary" type="submit" disabled={saving}>{saving?'Menyimpan…':step===3?'Simpan profil':'Lanjut'}</button></div></form></section>;
}
