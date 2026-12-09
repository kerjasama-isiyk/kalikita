import {describe,it,expect} from 'vitest';
import {activeHeroSlugs,heroIds} from './gameEngine';
import {battleProgress,encounter,poseImage,lobbyImage} from './rpgPresentation';
const ev=(id:string,outcome='C',value:unknown=2,competencyId='G1-C01',purpose?:string)=>({id,outcome,value,competencyId,purpose});
describe('CP08.5 cosmetic RPG presentation',()=>{
 it('keeps 12 legacy-compatible identities but only four active choices',()=>{expect(activeHeroSlugs).toEqual(['elior','arden','seraph','liora']);expect(heroIds).toHaveLength(12);expect(poseImage('aster','attack')).toContain('heroes/hero-aster-idle.webp');expect(poseImage('elior','attack')).toContain('AS15/hero-elior-attack.webp');expect(lobbyImage('aster')).toContain('lobby-numeria-village');});
 it('keeps tutorial arena separate and bosses cosmetic in daily sessions',()=>{expect(encounter('G4-C14','diagnostic')).toEqual({arena:'numeria-gate',monster:'training-dummy',boss:undefined});expect(encounter('G4-C14','practice').boss).toBeUndefined();expect(encounter('G4-C14','daily').boss).toBe('numeria-grand-guardian');});
 it('counts saved correct answers, not retries, duplicates, other competencies or skips',()=>{const e=[ev('a'),ev('a'),ev('b','H'),ev('c','W'),ev('d','C',null),ev('e','C',3,'G1-C02'),ev('f','C',3,'G1-C01','guided_retry')];expect(battleProgress(e,'G1-C01','b')).toMatchObject({step:2,remaining:1,victory:false,hit:true});});
 it('reconstructs victory on reload and begins another cosmetic encounter without changing rewards',()=>{const e=[ev('a'),ev('b'),ev('c')];expect(battleProgress(e,'G1-C01','c')).toMatchObject({remaining:0,victory:true});expect(battleProgress(e,'G1-C01')).toMatchObject({remaining:3,victory:false});expect(battleProgress([...e,ev('d','W')],'G1-C01','d')).toMatchObject({remaining:3,victory:false,hit:false});});
});
