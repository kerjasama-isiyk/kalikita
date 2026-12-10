import data from './practice-variants.json';
import type {Question,Visual} from './learningEngine';
interface Template {grade:number;competency:string;difficulty:number;optional:boolean;question:string;hints:string[];explanation:string}
type Row=[string,string,Record<string,string|number>,number,Visual|null];
const templates:Record<string,Template>=data.templates;
const rows=data.records as unknown as Row[];
const format=(text:string,values:Row[2])=>text.replace(/\{(\w+)\}/g,(_,key:string)=>{if(!Object.hasOwn(values,key))throw Error('Parameter variasi tidak tersedia: '+key);return String(values[key]);});
import prompts from './variant-prompts.json';
const alternatives: Record<string,string[]> = prompts;
const repeatedFacts = new Set(['7 × 5', '7 × 10', '8 × 2', '8 × 5', '8 × 10']);

function promptFor(id:string, template:string, values:Row[2], fallback:string) {
  if (template === 'TPL-01' && repeatedFacts.has(`${values.a} × ${values.b}`)) {
    return `Ada ${values.a} kotak, masing-masing berisi ${values.b} pensil. Berapa pensil semuanya?`;
  }
  const choices = alternatives[template];
  if (!choices) return format(fallback, values);
  // Stable across devices and offline resume.
  const index = parseInt(id.slice(-6), 16) % choices.length;
  return format(choices[index], values).replaceAll('…', '?').replace('?.', '?');
}

export const practiceVariants:Question[]=rows.map(([id,template,values,answer,visual])=>{const t=templates[template];if(!t)throw Error('Template variasi tidak tersedia');return {id,grade:t.grade,competency_id:t.competency,difficulty:t.difficulty,optional:t.optional,question:promptFor(id,template,values,t.question),options:null,accepted_answers:[answer],hints:t.hints.map((h,i)=>({level:i+1,text:format(h,values)})),explanation:format(t.explanation,values),visual,mode:'variant',sourceId:template,curriculum_category:t.optional?'pengayaan':'wajib',hint3Reveal:'uncertain'};});
const rewardFamilies=new Map(rows.map(([id,template])=>[id,template]));
/** Generated siblings share a single daily reward ceiling. Historical static IDs are unchanged. */
export const rewardQuestionKey=(id:string)=>rewardFamilies.has(id)?'variant-family:'+rewardFamilies.get(id):id;
