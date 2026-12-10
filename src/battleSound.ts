/** AS23 v1.0.0. Delays are in seconds relative to accepted answer feedback. */
export const sfxFiles={
 wrong:'sfx07_answer_retry.mp3',success:'sfx01_magical_success.mp3',protection:'sfx02_magical_protection.mp3',attack:'sfx03_hero_attack.mp3',magic:'sfx04_hero_magic.mp3',hit:'sfx05_monster_hit.mp3',block:'sfx06_shield_block.mp3'
} as const;
export type SoundId=keyof typeof sfxFiles;
export type SoundKind='correct'|'retry'|'complete'|'skip';
export type SoundMode='demo'|'training'|'battle';
export type SoundCue={id:SoundId;delay:number;gain:number};
// Secondary effects are attenuated by about 4 dB to avoid masking the main cue.
export function soundPlan(kind:SoundKind,mode:SoundMode='demo',magic=false):SoundCue[]{
 if(kind==='skip')return [];
 if(kind==='complete')return [{id:'success',delay:0,gain:.65}];
 if(kind==='retry')return [{id:'wrong',delay:0,gain:.55},...(mode==='battle'?[{id:'block' as const,delay:.4,gain:.48*.63}]:[])];
 return [{id:'success',delay:0,gain:.65},...(mode==='demo'?[]:[{id:magic?'magic' as const:'attack' as const,delay:.15,gain:.48*.63},{id:'hit' as const,delay:.4,gain:.4*.63}])];
}
export function cueGain(cue:SoundCue,volume:number){return cue.gain*Math.max(0,Math.min(100,Number.isFinite(volume)?volume:0))/100;}
