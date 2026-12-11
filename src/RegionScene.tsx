import {regionStories} from './livingWorld';
import {regions} from './gameEngine';
import {gameAsset} from './gameImages';
import {rpgAsset} from './rpgPresentation';
import Kiko from './Kiko';
export default function RegionScene({regionId,name,selected=false}:{regionId:string;name:string;selected?:boolean}){
 const r=regions.find(r=>r.id===regionId),story=regionStories[regionId];if(!r||!story)return null;
 return <section className="living-region" aria-label={`Adegan ${r.name}`} data-region={r.id}><div className="living-scene-art"><img className="living-region-bg" src={story.background?rpgAsset('AS24',story.background):gameAsset(`regions/${r.id}.webp`)} alt=""/>{story.npc?<img className="living-npc" src={rpgAsset('AS24',story.npc)} alt={story.speaker}/>:<Kiko pose="welcome" size={112}/>}</div><div className="living-scene-dialogue"><p className="eyebrow">{r.name} · Misi wilayah</p><h3>{story.mission}</h3><strong>{story.speaker}</strong><p>{name}, {story.voice.charAt(0).toLowerCase()+story.voice.slice(1)}</p>{!selected&&<p>Pilih pos di bawah untuk mulai. Kiko akan menemanimu.</p>}</div></section>;
}
