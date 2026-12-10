import source from './competency-map.json';
import academic from './academic-runtime.json';
import extension from './learning-extension.json';
import type { Grade } from './grades';
export interface MapCompetency { id:string; grade:number; domain_id:string; module:string; level:number; name:string; curriculum_category:string; prerequisite_ids:string[]; required_for_path:boolean; learning_objective:string }
export const competencies: readonly MapCompetency[] = [...source.competencies,...extension.competencies.map(c=>{const rule=academic.competencies.find(x=>x.id===c.id);return rule?{...c,required_for_path:rule.required_for_path,prerequisite_ids:rule.prerequisite_ids}:c;})];
export function competenciesForGrade(grade:Grade): MapCompetency[]{return competencies.filter(c=>c.grade===grade).sort((a,b)=>a.level-b.level);}
export function mapCounts(grade:Grade){const list=competenciesForGrade(grade);return {total:list.length,core:list.filter(c=>c.required_for_path).length,optional:list.filter(c=>!c.required_for_path).length};}
export function prerequisiteNames(c:MapCompetency){return c.prerequisite_ids.map(id=>competencies.find(p=>p.id===id)?.name??id);}
