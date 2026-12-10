/** Position rounds are practice only. Daily evaluation keeps its independent scheduler. */
import type {Grade} from './grades';
export type PositionRun={version:1;perBattle:number;guidePending:boolean};
export const positionStages=['Monster I · Pemanasan','Monster II · Pemahaman','Monster III · Penguatan','Mini Boss · Tantangan'] as const;
export function positionSize(grade:Grade){return grade<=2?3:grade<=4?4:5;}
export function positionCap(run:PositionRun){return run.perBattle*positionStages.length;}
export function positionStage(run:PositionRun,index:number){const stage=Math.min(3,Math.max(0,Math.floor(index/run.perBattle)));return {stage,label:positionStages[stage],number:Math.min(run.perBattle,Math.max(1,index-stage*run.perBattle+1)),size:run.perBattle,boss:stage===3};}
export function positionBoundary(run:PositionRun,answeredCount:number){return answeredCount>0&&answeredCount%run.perBattle===0;}
/** Raise challenge only when the previous battle showed independent understanding. */
export function nextBattleDifficulty(previous:number,outcomes:readonly string[]){const independent=outcomes.filter(x=>x==='C').length;return Math.max(1,Math.min(3,previous+(independent>=Math.ceil(outcomes.length*.75)?1:independent<Math.ceil(outcomes.length*.5)?-1:0)));}
export function validPositionRun(run:unknown,grade:Grade):run is PositionRun{if(!run||typeof run!=='object')return false;const x=run as PositionRun;return grade<=6&&x.version===1&&x.perBattle===positionSize(grade)&&typeof x.guidePending==='boolean';}
