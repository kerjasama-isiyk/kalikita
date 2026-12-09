import {describe,it,expect} from 'vitest';
import {soundPlan,cueGain} from './battleSound';
describe('CP09.2 AS23 cue selection',()=>{
 it('plays physical success and contact in training and battle',()=>{for(const mode of ['training','battle'] as const){const plan=soundPlan('correct',mode);expect(plan.map(c=>c.id)).toEqual(['success','attack','hit']);expect(plan.map(c=>c.delay)).toEqual([0,.15,.4]);}});
 it('uses magic instead of physical attack',()=>{expect(soundPlan('correct','battle',true).map(c=>c.id)).toEqual(['success','magic','hit']);});
 it('plays gentle protection and block on a wrong battle answer only',()=>{const plan=soundPlan('retry','battle');expect(plan.map(c=>c.id)).toEqual(['protection','block']);expect(plan[1].delay).toBe(.4);expect(plan[1].gain).toBeLessThan(.48);});
 it('never plays a counterattack for the dummy, demo or a skipped question',()=>{expect(soundPlan('retry','training').map(c=>c.id)).toEqual(['protection']);expect(soundPlan('retry','demo').map(c=>c.id)).toEqual(['protection']);expect(soundPlan('skip','battle')).toEqual([]);expect(soundPlan('correct','demo').map(c=>c.id)).toEqual(['success']);expect(soundPlan('complete','demo').map(c=>c.id)).toEqual(['success']);});
 it('scales SFX gain without affecting music and clamps malformed volume',()=>{const cue=soundPlan('correct')[0];expect(cueGain(cue,60)).toBeCloseTo(.39);expect(cueGain(cue,0)).toBe(0);expect(cueGain(cue,200)).toBe(.65);expect(cueGain(cue,NaN)).toBe(0);});
});
