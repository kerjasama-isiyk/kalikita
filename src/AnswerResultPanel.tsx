import Kiko from './Kiko';
import {nearMiss} from './immersivePresentation';
import {answerStatus,feedbackLabels} from './answerFeedback';
import type {Question,Value} from './learningEngine';
export default function AnswerFeedback({question,event}:{question:Question;event:{outcome:string;value:Value|null}}){
 const status=answerStatus(event),right=status==='correct'||status==='assisted';
 const almost=status==='retry'&&!question.options?nearMiss(event.value,question.accepted_answers):'';
 const display=(v:Value)=>question.options?.find(o=>o.value===v)?.text??String(v);
 return <div className="arena-feedback" role="status" data-kind={status}><Kiko pose={status==='correct'?'excited':'encourage'} size={56}/><div><strong className="feedback-title"><span aria-hidden="true">{status==='correct'?'✓':status==='retry'?'×':status==='assisted'?'✓':'–'}</span> <span className="feedback-label">{feedbackLabels[status]}</span></strong>{status==='retry'&&event.value!==null&&<p><strong>Jawabanmu:</strong> {display(event.value)}</p>}{!right&&<><p><strong>Jawaban yang benar:</strong> {question.accepted_answers.map(display).join(' atau ')}</p>{almost&&<p className="near-miss">{almost}</p>}<p>Mari pelajari caranya.</p></>}{status==='assisted'&&<p>Bagus! Coba sendiri pada soal berikutnya.</p>}<p>{question.explanation}</p>{status==='correct'&&<p className="kiko-process">Kiko: Kamu menemukan jawaban {question.accepted_answers.map(display).join(' atau ')} tanpa petunjuk.</p>}</div></div>;
}
