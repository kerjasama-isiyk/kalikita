import Kiko from './Kiko';
import {answerStatus,feedbackLabels} from './answerFeedback';
import type {Question,Value} from './learningEngine';
export default function AnswerFeedback({question,event}:{question:Question;event:{outcome:string;value:Value|null}}){
 const status=answerStatus(event),right=status==='correct'||status==='assisted';
 const display=(v:Value)=>question.options?.find(o=>o.value===v)?.text??String(v);
 return <div className="arena-feedback" role="status" data-kind={status}><Kiko pose={status==='correct'?'excited':'encourage'} size={56}/><div><strong className="feedback-title"><span aria-hidden="true">{status==='correct'?'✓':status==='retry'?'×':status==='assisted'?'✓':'–'}</span> <span className="feedback-label">{feedbackLabels[status]}</span></strong>{status==='retry'&&event.value!==null&&<p><strong>Jawabanmu:</strong> {display(event.value)}</p>}{!right&&<><p><strong>Jawaban yang benar:</strong> {question.accepted_answers.map(display).join(' atau ')}</p><p>Mari pelajari caranya.</p></>}{status==='assisted'&&<p>Bagus! Coba sendiri pada soal berikutnya.</p>}<p>{question.explanation}</p></div></div>;
}
