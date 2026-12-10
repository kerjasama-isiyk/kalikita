import {useState} from 'react';
import Kiko from './Kiko';
import ReadAloud from './ReadAloud';
import type {Value} from './learningEngine';
import QuestionVisual from './QuestionVisual';
import {guidedLessons,guideChoices} from './guidedLessons';
import GuideVisual from './GuideVisual';
/** Local React state only. Demonstrations never enter assessment or XP stores. */
export default function GuidedExample({competencyId,soundEnabled}:{competencyId:string;soundEnabled:boolean}){
 return <Guide key={competencyId} competencyId={competencyId} soundEnabled={soundEnabled}/>;
}
function Guide({competencyId,soundEnabled}:{competencyId:string;soundEnabled:boolean}){
 const ex=guidedLessons[competencyId];const [step,setStep]=useState(0),[marks,setMarks]=useState<string[]>([]),[choice,setChoice]=useState<Value|null>(null);
 if(!ex)return null;
 const correct=choice===ex.answer;
 const prompt=step===0?`${ex.worked} Sekarang amati model latihan. ${ex.intro}`:step===1?ex.prompt:`${ex.equation}. ${ex.explain}`;
 function model(rows:string[][],prefix:string,interactive:boolean){return <div className="guide-model" aria-label="Model matematika">{rows.map((row,i)=><div className="guide-row" data-container={competencyId==='G1-C09'||competencyId==='G4-C13'?'kotak':undefined} key={i} role="group" aria-label={`Baris ${i+1}`}>{row.map((token,j)=>{const id=`${prefix}${i}:${j}`,selected=marks.includes(id);const content=token==='ikat 10'?<span className="guide-stick-bundle" aria-hidden="true">{Array.from({length:10},(_,k)=><i key={k}/>)}<b>10</b></span>:token==='stik'?<span className="guide-single-stick" aria-hidden="true"/>:token;return interactive?<button type="button" key={id} className="guide-token" data-token={token} aria-label={`${token==='●'?'Titik':token}, baris ${i+1}, posisi ${j+1}`} aria-pressed={selected} onClick={()=>setMarks(old=>selected?old.filter(x=>x!==id):[...old,id])}>{content}</button>:<span key={id} className="guide-token guide-static" data-token={token} aria-label={token}>{content}</span>;})}</div>)}</div>}
 const practiceModel=<>{ex.rows.length>0&&model(ex.rows,'p',true)}{ex.visual&&<QuestionVisual visual={ex.visual}/>}<GuideVisual id={competencyId}/></>;
 return <section className="guided-example" aria-label="Contoh bersama Kiko">
  <div className="guide-top"><Kiko pose={step===2?'smile':step===1?'thinking':'reading'} size={64}/><div><small>Contoh bersama Kiko · {step+1}/3</small><h3>{step===0?'Kenali dan pahami':step===1?'Coba sendiri':'Lihat caranya'}</h3></div></div>
  <ReadAloud text={prompt} enabled={soundEnabled}/>
  {step===0&&<><div className="guide-worked"><strong>Contoh Kiko</strong><p>{ex.worked}</p>{ex.workedRows&&model(ex.workedRows,'w',false)}</div><strong>Amati model latihan berikutnya</strong><p>{ex.intro}</p>{practiceModel}<p className="guide-note" aria-live="polite">Ditandai: {marks.length}</p><button type="button" className="secondary" onClick={()=>setMarks([])}>Hapus tanda</button><button type="button" className="primary" onClick={()=>{setMarks([]);setStep(1);}}>Coba sendiri</button></>}
  {step===1&&<><p>{ex.prompt}</p>{practiceModel}<div className="guide-options" data-count={ex.options.length}>{guideChoices(competencyId,ex.options).map(n=><button type="button" className="secondary" key={String(n)} aria-pressed={choice===n} onClick={()=>setChoice(n)}>{String(n)}</button>)}</div>{choice!==null&&<p role="status" className={correct?'guide-correct':'guide-wrong'}>{correct?'Tepat! Yuk, lihat caranya.':'Belum tepat. Coba lagi atau lihat cara Kiko.'}</p>}<button type="button" className="primary" onClick={()=>setStep(2)}>Lihat cara Kiko</button><button type="button" className="secondary" onClick={()=>setStep(0)}>Kembali ke contoh</button></>}
  {step===2&&<><strong className="guide-equation">{ex.equation}</strong><p>{ex.explain}</p><button type="button" className="secondary" onClick={()=>{setStep(0);setMarks([]);setChoice(null);}}>Ulangi contoh Kiko</button></>}
  <small>Contoh latihan tanpa penilaian.</small>
 </section>;
}
