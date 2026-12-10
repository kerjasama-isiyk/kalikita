import Kiko from './Kiko';
import {rpgAsset} from './rpgPresentation';
import {hasReward,type RewardDelta} from './immersivePresentation';
export default function RewardCeremony({reward}:{reward:RewardDelta|null}){
 if(!reward||!hasReward(reward))return null;
 return <section className="reward-ceremony" aria-label="Hadiah baru" role="status"><div className="reward-ceremony-heading"><Kiko pose="celebrate" size={72}/><div><p className="eyebrow">Pencapaian baru</p><h3>Hadiah untuk petualanganmu!</h3></div></div><img className="reward-spark" src={rpgAsset('AS20','vfx-quest-completed-burst')} alt=""/>{reward.chests.map(c=><div key={c.kind} className="reward-chest-card"><div className="reward-chest-animation" aria-hidden="true">{(['closed','opening','opened'] as const).map(state=><img key={state} data-chest-state={state} src={rpgAsset('AS18',`chest-${c.kind}-${state}`)} alt=""/>)}</div><strong>Peti {c.name} terbuka!</strong></div>)}<div className="reward-earned">{reward.coins>0&&<span>+{reward.coins} koin bintang</span>}{reward.xp>0&&<span>+{reward.xp} XP bonus</span>}{reward.level>0&&<span>Level {reward.level} tercapai!</span>}{reward.medals.map(m=><span key={m.id}>Medali: {m.name}</span>)}</div><p>Hadiah tersimpan di Koleksiku.</p></section>;
}
