import type {Value} from './learningEngine';
import {symbolChoices} from './comparisonSymbols';
export default function AnswerChoices({options,accepted,submitted,busy,onAnswer}:{options:{key:string;value:Value;text:string}[];accepted:Value[];submitted?:{value:Value|null};busy:boolean;onAnswer:(value:Value)=>void}){
 const comparison=symbolChoices(options);
 return <div className="answer-grid real-answers" data-comparison={comparison?'true':undefined}>{options.map(o=>{const right=!!submitted&&accepted.some(a=>a===o.value),selected=!!submitted&&submitted.value===o.value;const wrong=selected&&!right;return <button key={o.key} className="arena-answer" aria-label={comparison?({'>':'Lebih besar dari (>)','<':'Lebih kecil dari (<)','=':'Sama dengan (=)'} as Record<string,string>)[o.text]:undefined} disabled={busy||!!submitted} data-state={right?'correct':wrong?'retry':'idle'} data-reviewed={submitted?'true':undefined} onClick={()=>onAnswer(o.value)}><span>{o.text}</span>{right&&<small className="answer-label">{selected?'✓ Jawabanmu benar':'Kunci jawaban'}</small>}{wrong&&<small className="answer-label">Pilihanmu · belum tepat</small>}</button>})}</div>;
}
