import base from './daily-metadata.json';
import academic from './academic-runtime.json';
import type {Competency,Fact,GradeRule} from './dailyEngine';
type DailyMetadata={version:string;policyVersion:string;gradeRules:Record<string,GradeRule>;competencies:Competency[];facts:Fact[];recallByQuestion:Record<string,string|null>;lessons:Record<string,{name:string;explanation:string;example:string;strategy:string}>};
export const dailyMetadata:DailyMetadata={...base,gradeRules:{...base.gradeRules,...academic.gradeRules},competencies:[...base.competencies,...academic.competencies],lessons:{...base.lessons,...academic.lessons}};
