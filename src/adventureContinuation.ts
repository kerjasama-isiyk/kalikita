import type {LearningPreferences} from './parentPolicy';
export type AdventureAction='daily'|'practice'|'blocked';
/** Agenda eligibility is independent of free practice. Parent stop preferences remain explicit. */
export function adventureAction(finishedToday:boolean,stopReason:string|undefined,settings:LearningPreferences,limited:boolean):AdventureAction{
 if(limited)return 'blocked';
 if(!finishedToday)return 'daily';
 if(!settings.continuous)return 'blocked';
 return stopReason==='no_eligible_items'?'practice':'daily';
}
