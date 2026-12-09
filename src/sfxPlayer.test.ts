import {describe,it,expect,vi,afterEach} from 'vitest';
import {SfxPlayer} from './sfxPlayer';
import {soundPlan} from './battleSound';
function fixture(){
 const starts:number[]=[],stops=vi.fn(),duck=vi.fn();const nodes:unknown[]=[];
 class Context{
  state='running';currentTime=2;destination={};
  resume=vi.fn(async()=>{});close=vi.fn(async()=>{this.state='closed';});
  decodeAudioData=vi.fn(async()=>({duration:.5}));
  createGain(){return {gain:{value:0},connect:vi.fn(),disconnect:vi.fn()};}
  createBufferSource(){const node={buffer:null,loop:false,onended:null,start:(t:number)=>starts.push(t),stop:stops,connect:vi.fn(),disconnect:vi.fn()};nodes.push(node);return node;}
 }
 vi.stubGlobal('window',{AudioContext:Context});vi.stubGlobal('document',{hidden:false});vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})));
 return {player:new SfxPlayer('/kalikita/',duck),starts,stops,duck};
}
afterEach(()=>vi.unstubAllGlobals());
describe('CP09.2 one-shot audio lifecycle',()=>{
 it('consumes a ticket only once and schedules the three cues at their offsets',async()=>{const f=fixture();try{const ticket=f.player.prepare();await f.player.play(ticket,soundPlan('correct','battle'),60);await f.player.play(ticket,soundPlan('correct','battle'),60);expect(f.starts).toHaveLength(3);expect(f.starts[1]-f.starts[0]).toBeCloseTo(.15);expect(f.starts[2]-f.starts[0]).toBeCloseTo(.4);expect(f.duck).toHaveBeenLastCalledWith(true);}finally{f.player.dispose();}});
 it('cancels an in-flight decode before playback',async()=>{const f=fixture();try{const ticket=f.player.prepare();const pending=f.player.play(ticket,soundPlan('correct','battle'),60);f.player.stop();await pending;expect(f.starts).toHaveLength(0);expect(f.duck).toHaveBeenLastCalledWith(false);}finally{f.player.dispose();}});
 it('stops queued nodes and restores music on cancellation',async()=>{const f=fixture();try{const ticket=f.player.prepare();await f.player.play(ticket,soundPlan('retry','battle'),60);expect(f.starts).toHaveLength(2);f.player.stop();expect(f.stops).toHaveBeenCalledTimes(2);expect(f.duck).toHaveBeenLastCalledWith(false);await f.player.play(ticket,soundPlan('retry','battle'),60);expect(f.starts).toHaveLength(2);}finally{f.player.dispose();}});
});
