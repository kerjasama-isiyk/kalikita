/** Present the persisted assessment result, never the answer key or XP as a proxy. */
export type AnswerStatus='correct'|'assisted'|'retry'|'skipped';
export function answerStatus(event:{outcome:string;value:unknown}):AnswerStatus {
 if(event.value===null||event.value===undefined)return 'skipped';
 return event.outcome==='C'?'correct':event.outcome==='H'?'assisted':'retry';
}
export const feedbackLabels:Record<AnswerStatus,string>={correct:'Jawabanmu tepat!',assisted:'Jawaban tepat dengan bantuan',retry:'Jawaban belum tepat',skipped:'Soal dilewati'};
export function answerSound(event:{outcome:string;value:unknown}):'correct'|'retry'|'skip'{const status=answerStatus(event);return status==='skipped'?'skip':status==='retry'?'retry':'correct';}
