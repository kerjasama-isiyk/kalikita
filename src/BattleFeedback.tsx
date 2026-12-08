import Kiko from './Kiko';
import {useEffect,useState} from 'react';
import type {TrialProfile} from './db';
import {readGame} from './gameStore';
import {characterForProfile} from './gameEngine';
import {heroImage,gameAsset,gameIcon} from './gameImages';
import type {XPSource} from './answerRewards';
export default function BattleFeedback({profile,source,event}:{profile:TrialProfile;source:XPSource;event?:{id:string;outcome:string;value:unknown}}){
 const [result,setResult]=useState<Awaited<ReturnType<typeof readGame>>|null>(null),[failed,setFailed]=useState(false);const id=event?.id;
 useEffect(()=>{let live=true;setResult(null);setFailed(false);readGame(profile.id,undefined,id?{source,id}:undefined).then(x=>{if(live)setResult(x);}).catch(()=>{if(live)setFailed(true);});return()=>{live=false;};},[profile.id,source,id]);
 const hero=characterForProfile(profile.avatar,profile.heroId);const wrong=event?.outcome==='W',skip=event?.value===null;
 return <section className="battle-panel" aria-label="Petualangan Hero" data-outcome={event?(wrong?'retry':'correct'):'ready'}><div className="battle-art">{hero?<img src={heroImage(hero.slug)} alt={profile.name}/>:<Kiko pose="thinking" size={48}/>}<span aria-hidden="true">VS</span><img className="battle-monster" src={gameAsset('monsters/monster-slime.webp')} alt="Monster penjaga"/></div><div className="battle-copy" role="status"><strong>{!event?'Ayo hadapi tantangan!':skip?'Soal dilewati.':wrong?'Monster bertahan. Ayo pelajari caranya!':`Serangan berhasil! ${profile.name}`}</strong>{event&&(wrong?<small>XP tetap aman. Kamu bisa belajar lagi.</small>:result?<span className="battle-xp" aria-label="XP jawaban ini"><img src={gameIcon('experience-star')} alt=""/>{result.earnedXP>0?`+${result.earnedXP} XP`:'XP untuk soal atau kelompok variasi ini sudah diraih hari ini'}</span>:<small>{failed?'Reward belum dapat ditampilkan. Jawaban sudah tersimpan.':'Memeriksa reward…'}</small>)}{result&&<><small>Level {result.level} · {result.xp} XP</small><progress max={100} value={result.next} aria-label="XP Hero menuju level berikutnya"/></>}{failed&&!event&&<small>XP belum dapat ditampilkan.</small>}</div></section>;
}
