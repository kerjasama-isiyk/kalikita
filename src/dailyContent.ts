import {staticQuestions,extensionQuestions,extensionDiagnostics,contentVersion,policy} from './learningEngine';
import type {Catalog,Competency,Fact,GradeRule} from './dailyEngine';
export type LessonCatalog=Record<string,{name:string;explanation:string;example:string;strategy:string}>;
import {validateDailyCatalog} from './dailyCatalogValidation';
/** Pinned v1.1.2 candidate adapter contract. */
export interface DailyMetadata {version:string;policyVersion:string;gradeRules:Record<string,GradeRule>;competencies:Competency[];facts:Fact[];recallByQuestion:Record<string,string|null>;lessons:LessonCatalog}
export interface DailyContent {catalog:Catalog;lessons:LessonCatalog;names:Record<string,string>}
export function prepareDailyContent(metadata:DailyMetadata):DailyContent {
 if(metadata.version!==contentVersion||metadata.policyVersion!==policy.version)throw Error('Versi konten dan metadata tidak cocok.');
 const catalog:Catalog={version:metadata.version,policyVersion:metadata.policyVersion,gradeRules:metadata.gradeRules,competencies:metadata.competencies,facts:metadata.facts,questions:[...staticQuestions,...extensionQuestions,...extensionDiagnostics].map(q=>({...q,recall_fact_id:metadata.recallByQuestion[q.id]??null}))};
 const result=validateDailyCatalog(catalog);if(!result.ok)throw Error('Metadata pembelajaran tidak valid: '+result.errors.slice(0,5).join('; '));
 if(catalog.competencies.some(c=>!metadata.lessons[c.id]?.explanation||!metadata.lessons[c.id]?.example||!metadata.lessons[c.id]?.strategy))throw Error('Materi pengantar kompetensi belum lengkap.');
 return {catalog,lessons:metadata.lessons,names:Object.fromEntries(Object.entries(metadata.lessons).map(([id,l])=>[id,l.name]))};
}
