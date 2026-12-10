import {diagnosticCoverage} from './foundationPresentation';
import {gradeConfig,type Grade} from './grades';
import {competenciesForGrade} from './competencyMap';
import bank from './learning-bank.json';
import extension from './learning-extension.json';
import {dailyMetadata as daily} from './dailyMetadata';
import {extensionQuestions,extensionDiagnostics} from './learningEngine';
import assets from './game-assets.json';
import encounters from './encounter-registry.json';
import {compatibleDiagnostic} from './contentCompatibility';
import type {Session,AnswerEvent} from './learningEngine';
const allQuestions=[...bank.questions,...extensionQuestions,...extensionDiagnostics];
const paths=new Set(assets.assets.map(a=>a.path));
const routeIndex:Record<string,string[]>=encounters;
const lessonIndex:Record<string,{name:string;explanation:string;example:string;strategy:string}>=daily.lessons;
const rules:Record<string,unknown>=daily.gradeRules;
function resolveGradeReadiness(grade:Grade){
 const cfg=gradeConfig(grade),topics=competenciesForGrade(grade),ids=topics.map(c=>c.id),available=cfg.content!=='planned'&&topics.length>0;
 const practiceIds=ids.filter(id=>allQuestions.some(q=>q.grade===grade&&q.competency_id===id&&q.mode==='practice'));
 const screened=ids.filter(id=>allQuestions.filter(q=>q.grade===grade&&q.competency_id===id&&q.mode==='diagnostic'&&!q.optional).length>=5);
 const expected=cfg.formalApproved?topics.filter(c=>c.required_for_path).map(c=>c.id):screened;
 const learningCenter=available&&ids.every(id=>{const l=lessonIndex[id];return !!(l?.explanation&&l.example&&l.strategy)||extension.lessons.some(l=>l.competency_id===id&&!!l.concept_explanation&&!!l.example&&!!l.strategy);});
 const freePractice=available&&practiceIds.length===ids.length;
 const diagnostic=available&&expected.length>0&&expected.every(id=>screened.includes(id));
 const mapped=ids.every(id=>assets.regions.filter(r=>r.ids.includes(id)&&paths.has(`game/regions/${r.id}.webp`)).length===1);
 const stageReady=ids.every(id=>{const route=routeIndex[id];return !!route&&paths.has(`game/rpg/AS14/arena-${route[0]}.webp`)&&paths.has(`game/rpg/AS07/monster-${route[1]}.webp`)&&(!route[2]||paths.has(`game/rpg/AS16/boss-${route[2]}-idle.webp`));});
 const adventureMap=available&&mapped&&freePractice&&stageReady;
 const numeriaWorld=adventureMap&&paths.has('game/maps/numeria-world-map.webp');
 const formalMastery=cfg.formalApproved&&diagnostic&&learningCenter&&adventureMap&&!!rules[String(grade)]&&ids.every(id=>daily.competencies.some(c=>c.id===id&&c.grade===grade&&c.evaluation_question_ids.length>=10));
 return {learningCenter,freePractice,diagnostic,adventureMap,numeriaWorld,practiceAdventure:adventureMap&&diagnostic,dailyQuest:formalMastery,formalMastery,bossChallenge:adventureMap&&ids.some(id=>!!routeIndex[id]?.[2]),screened,missingDiagnostics:ids.filter(id=>!screened.includes(id))};
}
const cache=new Map<Grade,ReturnType<typeof resolveGradeReadiness>>();
export function gradeReadiness(grade:Grade){const old=cache.get(grade);if(old)return old;const fresh=resolveGradeReadiness(grade);cache.set(grade,fresh);return fresh;}
export function adventureUnlocked(profileId:string,grade:Grade,diagnostic?:Session){return gradeReadiness(grade).practiceAdventure&&diagnostic?.status==='completed'&&diagnostic.profileId===profileId&&diagnostic.grade===grade&&diagnostic.mode==='diagnostic'&&!diagnostic.optional&&compatibleDiagnostic(diagnostic,bank.version,bank.policy.version);}
export function practiceJourney(profileId:string,grade:Grade,diagnostic:Session|undefined,events:readonly AnswerEvent[]){
 const topics=competenciesForGrade(grade),cap=gradeReadiness(grade),unlocked=adventureUnlocked(profileId,grade,diagnostic);
 const d=diagnostic?.profileId===profileId&&diagnostic.grade===grade&&diagnostic.mode==='diagnostic'&&!diagnostic.optional&&compatibleDiagnostic(diagnostic,bank.version,bank.policy.version)&&diagnostic.status!=='archived'?diagnostic:undefined;
 const practiced=new Set(events.filter(e=>e.profileId===profileId&&e.grade===grade&&e.mode==='practice'&&e.value!==null).map(e=>e.competencyId));
 const positions=topics.map(c=>({...c,practiced:practiced.has(c.id),boss:!!routeIndex[c.id]?.[2]}));
 const available=positions.filter(c=>!c.practiced);const active=unlocked?(available.find(c=>d?.results[c.id]==='remedial')??available.find(c=>d?.results[c.id]!=='verified_for_entry')??available[0]??positions[0]):undefined;
 const preparation=unlocked?undefined:{state:d?.status==='content_error'?'needs_attention' as const:d?'in_progress' as const:'not_started' as const,mapped:diagnosticCoverage(d,cap.screened).confirmed,attempted:diagnosticCoverage(d,cap.screened).attempted,total:cap.screened.length,answers:d?.events.length??0};
 return {positions,active,preparation,unlocked,practiced:positions.filter(c=>c.practiced).length,total:positions.length};
}
export type PracticeJourney=ReturnType<typeof practiceJourney>;
