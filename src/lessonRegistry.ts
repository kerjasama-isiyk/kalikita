import extension from './learning-extension.json';
import {dailyMetadata as daily} from './dailyMetadata';
import {extensionQuestions} from './learningEngine';
import bank from './learning-bank.json';
import {competenciesForGrade} from './competencyMap';
import type {Grade} from './grades';
const core:Record<string,{name:string;explanation:string;example:string;strategy:string}>=daily.lessons;
export function lessonsForGrade(grade:Grade){return competenciesForGrade(grade).flatMap(c=>{const e=extension.lessons.find(l=>l.competency_id===c.id);if(e){const l=core[c.id];return [{...e,...(l?{concept_explanation:l.explanation,example:l.example,strategy:l.strategy,spoken_intro:l.explanation}:{}),practice_question_ids:extensionQuestions.filter(q=>q.competency_id===c.id).map(q=>q.id),guided:!!l}];}const l=core[c.id];return l?[{lesson_id:c.id,competency_id:c.id,grade,title:l.name,concept_explanation:l.explanation,example:l.example,strategy:l.strategy,spoken_intro:l.explanation,practice_question_ids:bank.questions.filter(q=>q.competency_id===c.id&&q.mode==='practice').map(q=>q.id),guided:true}]:[];});}
