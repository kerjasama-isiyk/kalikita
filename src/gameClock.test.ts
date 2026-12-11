import {describe,it,expect} from 'vitest';
import {tickClock,elapsedClock,type ActiveClock} from './gameClock';
describe('CP10.6 active time',()=>{it('excludes pause and background intervals',()=>{let c:ActiveClock={key:'q',ms:0,start:0};c=tickClock(c,'q',false,1000);expect(elapsedClock(c,60000)).toBe(1000);c=tickClock(c,'q',true,60000);expect(elapsedClock(c,62000)).toBe(3000);});it('resets only on the next question',()=>{const c=tickClock({key:'a',ms:1000,start:10},'b',true,300);expect(elapsedClock(c,450)).toBe(150);});});
