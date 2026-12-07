import {gameAsset} from './gameImages';
import type {Avatar} from './db';
export const kikoPoses=['welcome','smile','reading','thinking','hint','encourage','celebrate','rest','excited'] as const;
export type KikoPose=typeof kikoPoses[number];
export const kikoAsset=(pose:KikoPose)=>`${import.meta.env.BASE_URL}mascot/mascot-kiko-${pose}.webp`;
export const avatarAsset=(avatar:Avatar)=>avatar==='kiko'?kikoAsset('smile'):avatar.startsWith('profile-')?gameAsset(`avatars/${avatar}.webp`):`${import.meta.env.BASE_URL}brand/avatar-${avatar}.svg`;
/** Decorative companion. State is conveyed by text; motion is finite and CSS respects reduced-motion. */
export default function Kiko({pose,size=64,alt='',animate=true}:{pose:KikoPose;size?:number;alt?:string;animate?:boolean}){
 return <img key={pose} className="kiko-mascot" data-kiko-pose={pose} data-kiko-motion={animate?'on':'off'} src={kikoAsset(pose)} width={size} height={size} alt={alt} decoding="async"/>;
}
