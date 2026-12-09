import {activeHeroSlugs} from './gameEngine';
import {heroImage,gameAsset} from './gameImages';
export type Pose='idle'|'attack'|'magic'|'celebrate'|'thinking'|'encourage'|'defend';
export const rpgAsset=(group:string,name:string)=>gameAsset(`rpg/${group}/${name}.webp`);
export function activeHero(slug:string){return activeHeroSlugs.some(s=>s===slug);}
export function poseImage(slug:string,pose:Pose){return activeHero(slug)?rpgAsset('AS15',`hero-${slug}-${pose}`):heroImage(slug);}
export function lobbyImage(slug:string,wide=false){return activeHero(slug)?rpgAsset('AS13',`lobby-${slug}-${wide?'landscape':'portrait'}`):wide?rpgAsset('AS14','arena-numeria-village-plaza'):rpgAsset('AS13','lobby-numeria-village-portrait');}
// Cosmetic encounter routing only. It never changes scheduling, mastery, XP or stored events.
import encounterRegistry from './encounter-registry.json';
const routes:Record<string,readonly string[]>=encounterRegistry;
export function encounter(competency:string,mode:string){const [arena,monster,boss]=routes[competency]??['numeria-gate','slime'];return {arena:mode==='diagnostic'?'numeria-gate':arena,monster:mode==='diagnostic'?'training-dummy':monster,boss:mode==='daily'||mode==='adventure'?boss:undefined};}
export type BattleEvent={id:string;outcome:string;value:unknown;competencyId?:string;purpose?:string};
export function battleProgress(events:readonly BattleEvent[],competency:string,currentId?:string){const correct=events.filter(e=>e.competencyId===competency&&e.value!==null&&e.value!==undefined&&['C','H'].includes(e.outcome)&&e.purpose!=='guided_retry');const n=new Set(correct.map(e=>e.id)).size;const hit=correct.some(e=>e.id===currentId);const step=n>0&&n%3===0&&hit?3:n%3;return {step,remaining:3-step,victory:step===3,hit};}
