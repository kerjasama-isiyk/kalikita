export type ActiveClock={key:string;ms:number;start:number|null};
export function tickClock(c:ActiveClock,key:string,running:boolean,now:number):ActiveClock{if(c.key!==key)return {key,ms:0,start:running?now:null};return {key,ms:c.ms+(c.start===null?0:Math.max(0,now-c.start)),start:running?now:null};}
export function elapsedClock(c:ActiveClock,now:number){return c.ms+(c.start===null?0:Math.max(0,now-c.start));}
