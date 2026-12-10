import type {Journey} from './journey';
export default function JourneyPreparation({preparation,onStart}:{preparation:NonNullable<Journey['preparation']>;onStart?:()=>void}){
 const {state,attempted,total,answers}=preparation;
 return <div className="journey-current journey-preparation" data-testid="journey-preparation"><strong>Arena Pemanasan · Kamu di sini</strong><span>Kenali kemampuanmu</span><progress max={total||1} value={attempted} aria-label="Topik yang sudah dicoba"/><small>{attempted} dari {total} topik sudah dicoba · {answers} soal tercatat</small><p>{state==='needs_attention'?'Konten diagnostik perlu diperiksa. Riwayatmu tetap aman.':'Kiko mengenali kemampuanmu sebelum pos petualangan dimulai. Jumlah soal menyesuaikan jawabanmu.'}</p>{onStart&&state!=='needs_attention'&&<button className="secondary" onClick={onStart}>{state==='not_started'?'Mulai persiapan':'Lanjutkan persiapan'}</button>}</div>;
}
