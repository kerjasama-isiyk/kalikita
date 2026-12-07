import {describe,it,expect} from 'vitest';
import {feedbackKind,nextHintLevel,resultMessage} from './feedback';
describe('demo feedback',()=>{
 it('distinguishes pending, retry and correct',()=>{expect(feedbackKind({attempts:0,hintsViewed:0,solved:false})).toBe('pending');expect(feedbackKind({attempts:1,hintsViewed:0,solved:false})).toBe('retry');expect(feedbackKind({attempts:2,hintsViewed:1,solved:true})).toBe('correct');});
 it('caps sequential hints',()=>{expect(nextHintLevel(0,3)).toBe(1);expect(nextHintLevel(1,3)).toBe(2);expect(nextHintLevel(3,3)).toBe(3);expect(nextHintLevel(0,0)).toBe(0);});
 it('recognizes assisted practice without awarding mastery',()=>{expect(resultMessage({attempts:1,hintsViewed:2,solved:true})).toContain('bantuan');expect(resultMessage({attempts:2,hintsViewed:0,solved:true})).toContain('mencoba lagi');});
 it('recognizes independent completion',()=>{expect(resultMessage({attempts:1,hintsViewed:0,solved:true})).toContain('menyelesaikan contoh');});
});
