import type {Question} from './learningEngine';
import raw from './comparison-symbols.json';
// Only reviewed question IDs and exact source contracts are eligible. No scoring or catalog mutation.
type Entry={expected:Pick<Question,'question'|'options'|'accepted_answers'|'visual'>;question:string;options:NonNullable<Question['options']>;hints:Question['hints'];explanation:string;symbol:string};
const entries=raw as unknown as Record<string,Entry>;
export const comparisonIds=Object.keys(entries);
export const comparisonOrder=['>','<','='];
export function comparisonQuestion(q:Question):Question {
 const e=entries[q.id];
 if(!e||q.mode!=='practice'||q.question!==e.expected.question||JSON.stringify(q.options)!==JSON.stringify(e.expected.options)||JSON.stringify(q.accepted_answers)!==JSON.stringify(e.expected.accepted_answers)||JSON.stringify(q.visual)!==JSON.stringify(e.expected.visual))return q;
 return {...q,question:e.question,options:e.options,hints:e.hints,explanation:e.explanation,hint3Reveal:'uncertain'};
}
export function symbolChoices(options:readonly {text:string}[]){return options.length===3&&comparisonOrder.every(op=>options.some(o=>o.text===op));}
