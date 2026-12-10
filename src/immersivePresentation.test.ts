import {describe,it,expect} from 'vitest';
import {earnedChests,rewardDelta,hasReward,nearMiss,effortCopy,type RewardTotals} from './immersivePresentation';
import {regions} from './gameEngine';
import {regionStories,regionForTopics,opponentName} from './livingWorld';
const zero:RewardTotals={days:0,completed:0,coins:0,xp:0,level:1,achievements:[{id:'first',name:'Petualangan pertama',unlocked:false}]};
describe('CP10.4 presentation without changes to learning evidence',()=>{
 it('derives newly earned first-day items only from saved totals',()=>{const after={...zero,days:1,coins:5,xp:20,achievements:[{...zero.achievements[0],unlocked:true}]};const delta=rewardDelta(zero,after);expect(delta).toMatchObject({coins:5,xp:20,level:0});expect(delta.chests.map(c=>c.kind)).toEqual(['wooden']);expect(delta.medals.map(m=>m.id)).toEqual(['first']);expect(hasReward(rewardDelta(after,after))).toBe(false);});
 it('separates cosmetic day chests from academic completion',()=>{expect(earnedChests({...zero,days:10}).map(c=>c.kind)).toEqual(['wooden','silver','legendary']);expect(earnedChests({...zero,completed:5}).map(c=>c.kind)).toEqual(['golden','crystal']);});
 it('recognizes an exact one-unit near miss without claiming cause',()=>{expect(nearMiss(420,[419])).toContain('Selisihnya 1');for(const [v,a] of [[null,[419]],['420',[419]],[421,[419]],[419,[419]],[420,[419,422]],[1,['2']]] as const)expect(nearMiss(v,a)).toBe('');});
 it('reports observed outcomes, not an unobserved strategy',()=>{expect(effortCopy(2,1,4)).toContain('2 dari 4');expect(effortCopy(0,1,4)).toContain('bantuan Kiko');expect(effortCopy(0,0,4)).not.toContain('benar');});
 it('assigns story to every existing region and never merges mixed IDs',()=>{expect(Object.keys(regionStories).sort()).toEqual(regions.map(r=>r.id).sort());for(const r of regions)expect(regionForTopics(r.ids)?.id).toBe(r.id);expect(regionForTopics([regions[0].ids[0],regions[1].ids[0]])).toBeUndefined();expect(regionForTopics([])).toBeUndefined();expect(opponentName('slime','king-slime')).toBe('Raja Slime');});
});
