import registry from './grade-registry.json';
export type Grade = 1|2|3|4|5|6|7|8|9|10|11|12;
export type AgeTheme = 'junior'|'adventurer'|'explorer'|'studio';
export interface GradeConfig { grade: Grade; level: 'SD'|'SMP'|'SMA'; theme: AgeTheme; content: 'baseline'|'learning-center'|'planned'; label:string; practiceCap:number; practiceMinutes:number; diagnosticCap:number; diagnosticMinutes:number; formalApproved:boolean; backupMinSchema:number; }
export const grades: readonly GradeConfig[] = Object.entries(registry).map(([key,config])=>{const grade=Number(key) as Grade;return {...config,grade,level:grade<=6?'SD':grade<=9?'SMP':'SMA',theme:grade<=3?'junior':grade<=6?'adventurer':grade<=9?'explorer':'studio',content:config.content as GradeConfig['content']};});
export function gradeConfig(grade: Grade): GradeConfig {const g=grades.find(g=>g.grade===grade);if(!g)throw Error('Kelas tidak valid.');return g;}
