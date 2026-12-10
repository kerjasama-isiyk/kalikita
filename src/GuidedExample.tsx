import {useState} from 'react';
import Kiko from './Kiko';
import ReadAloud from './ReadAloud';
import academic from './academic-runtime.json';
import {getQuestion,type Value} from './learningEngine';
import QuestionVisual from './QuestionVisual';
import {guidedExamples} from './guidedExamples';
/** All interactions here are local React state, never assessment evidence. */
export default function GuidedExample({competencyId,soundEnabled}:{competencyId:string;soundEnabled:boolean}){
 const ex=guidedExamples[competencyId];const [step,setStep]=useState(0),[marks,setMarks]=useState<string[]>([]),[choice,setChoice]=useState<number|null>(null);
 if(!ex)return <AcademicGuided competencyId={competencyId} soundEnabled={soundEnabled}/>;
 const correct=choice===ex.answer;
 const prompt=step===0?ex.intro:step===1?ex.prompt:ex.equation+'. '+ex.explain;
 return <section className="guided-example" aria-label="Contoh bersama Kiko"><div className="guide-top"><Kiko pose={step===2?'smile':step===1?'thinking':'reading'} size={64}/><div><small>Contoh bersama Kiko · {step+1}/3</small><h3>{step===0?'Lihat dan sentuh':step===1?'Coba jawab':'Lihat caranya'}</h3></div></div>{step<2&&<p>{prompt}</p>}<ReadAloud text={prompt} enabled={soundEnabled}/>{step<2&&<div className="guide-model" aria-label="Model matematika">{ex.rows.map((row,i)=><div className="guide-row" key={i} role="group" aria-label={`Baris ${i+1}`}>{row.map((token,j)=>{const id=`${i}:${j}`,selected=marks.includes(id);return <button type="button" key={id} className="guide-token" aria-label={`${token==='●'?'Titik':token}, baris ${i+1}, posisi ${j+1}`} aria-pressed={selected} onClick={()=>setMarks(old=>selected?old.filter(x=>x!==id):[...old,id])}>{token==='●'?'●':token}</button>})}</div>)}</div>}{step===0&&<><p className="guide-note" aria-live="polite">Ditandai: {marks.length}</p><button type="button" className="secondary" onClick={()=>setMarks([])}>Hapus tanda</button><button type="button" className="primary" onClick={()=>setStep(1)}>Coba sendiri</button></>}{step===1&&<><div className="guide-options">{ex.options.map(n=><button type="button" className="secondary" key={n} aria-pressed={choice===n} onClick={()=>setChoice(n)}>{n}</button>)}</div>{choice!==null&&<p role="status">{correct?'Tepat! Yuk, lihat caranya.':'Coba lihat gambar lagi atau pelajari caranya.'}</p>}<button type="button" className="primary" onClick={()=>setStep(2)}>Lihat cara Kiko</button></>}{step===2&&<><strong className="guide-equation">{ex.equation}</strong><p>{ex.explain}</p><button type="button" className="secondary" onClick={()=>{setStep(0);setMarks([]);setChoice(null);}}>Ulangi contoh Kiko</button></>}<small>Contoh latihan tanpa penilaian.</small></section>;
}

// Supplier worked examples are excluded from all formal evaluation pools. Local UI only.
const guided:Record<string,{guided_example:string;concrete_action:string;guided_practice_candidate_id:string;remedial_activity:string}>=academic.guided;
function AcademicGuided({competencyId,soundEnabled}:{competencyId:string;soundEnabled:boolean}){
 const lesson=guided[competencyId];const [choice,setChoice]=useState<Value|null>(null),[show,setShow]=useState(false);
 if(!lesson)return null;const q=getQuestion(lesson.guided_practice_candidate_id);
 return <section className="guided-example" aria-label="Contoh bersama Kiko"><div className="guide-top"><Kiko pose="reading" size={64}/><h3>Contoh bersama Kiko</h3></div><p>{lesson.guided_example}</p><ReadAloud text={lesson.guided_example} enabled={soundEnabled}/><p>{lesson.concrete_action}</p><p>{q.question}</p><QuestionVisual visual={q.visual}/><div className="guide-options">{q.options?.map(o=><button key={o.option_id} type="button" className="secondary" aria-pressed={choice===o.value} onClick={()=>setChoice(o.value)}>{o.text}</button>)}</div>{choice!==null&&<p role="status">{q.accepted_answers.includes(choice)?'Tepat!':'Belum tepat. Ayo lihat caranya.'}</p>}<button type="button" className="secondary" onClick={()=>setShow(v=>!v)}>{show?'Tutup cara':'Lihat cara Kiko'}</button>{show&&<p>{q.explanation}</p>}<small>Contoh latihan tanpa penilaian.</small></section>;
}
