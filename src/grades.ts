export type Grade = 1|2|3|4|5|6|7|8|9|10|11|12;
export type AgeTheme = 'junior'|'adventurer'|'explorer'|'studio';
export interface GradeConfig { grade: Grade; level: 'SD'|'SMP'|'SMA'; theme: AgeTheme; content: 'baseline'|'learning-center'|'planned'; }
const numbers: Grade[] = [1,2,3,4,5,6,7,8,9,10,11,12];
export const grades: readonly GradeConfig[] = numbers.map(grade => ({grade, level:grade<=6?'SD':grade<=9?'SMP':'SMA', theme:grade<=3?'junior':grade<=6?'adventurer':grade<=9?'explorer':'studio',content:grade===1||grade===4?'baseline':grade===2||grade===5?'learning-center':'planned'}));
export function gradeConfig(grade: Grade): GradeConfig { return grades[grade-1]!; }
