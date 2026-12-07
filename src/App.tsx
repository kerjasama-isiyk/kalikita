import { useEffect, useState } from 'react';
import { ensureProfiles, recordVisit, type ProfileId, type TrialProfile } from './db';
import { applyUpdate, subscribePwa, type PwaState } from './pwa';
import baseline from './content-baseline.json';
const pwaLabels: Record<PwaState, string> = {initializing:'Menyiapkan cache…', ready:'Cache siap diuji offline', update:'Pembaruan tersedia', unsupported:'PWA tidak didukung', dev:'Mode pengembangan — offline belum aktif', error:'Gagal menyiapkan cache'};
const labels = { 'demo-grade-1': {name:'Penjelajah Cilik', detail:'Angka dan kelompok', symbol:'1'}, 'demo-grade-4':{name:'Petualang Matematika', detail:'Perkalian dan pola', symbol:'4'}};
export default function App() {
  const [profiles, setProfiles] = useState<TrialProfile[]>([]);
  const [selected, setSelected] = useState<ProfileId | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pwa, setPwa] = useState<PwaState>('initializing');
  const [online, setOnline] = useState(navigator.onLine);
  const [about, setAbout] = useState(false);
  useEffect(() => { let active = true; ensureProfiles().then(p => { if(active) setProfiles(p); }).catch(() => { if(active) setError('Penyimpanan lokal tidak dapat dibuka. Gunakan browser biasa, bukan mode privat.'); }); return () => {active = false;}; }, []);
  useEffect(() => subscribePwa(setPwa), []);
  useEffect(() => { const change = () => setOnline(navigator.onLine); window.addEventListener('online',change); window.addEventListener('offline',change); return () => {window.removeEventListener('online',change);window.removeEventListener('offline',change);}; }, []);
  async function visit(id: ProfileId) {
    if (busy) return;
    setBusy(true); setError('');
    try { const next = await recordVisit(id); setProfiles(old => old.map(p => p.id === id ? next : p)); setSelected(id); }
    catch { setError('Data uji tidak berhasil disimpan. Coba kembali.'); }
    finally {setBusy(false);}
  }
  const profile = profiles.find(p => p.id === selected);
  return <main className="shell">
    <header className="header"><div className="brand"><span className="mark" aria-hidden="true">×</span><div><h1>KaliKita</h1><p>Belajar, bermain, bertumbuh.</p></div></div><span className="version">ALPHA 01.1</span></header>
    <div className="status" role="status"><span className={online?'dot':'dot offline'}/>{online?'Terhubung':'Offline'}<span className="sep">·</span>{pwaLabels[pwa]}</div>
    {pwa==='update' && <button className="secondary" onClick={() => {applyUpdate().catch(()=>setError('Pembaruan belum berhasil. Coba lagi.'));}}>Perbarui aplikasi</button>}
    {error && <p role="alert" className="error">{error}</p>}
    {!profile ? <><section className="hero"><div><p className="eyebrow">RUANG BELAJAR KELUARGA</p><h2>Petualangan matematika dimulai!</h2><p>Siapa yang akan belajar hari ini?</p></div><div className="art" aria-hidden="true"><span>2</span><b>×</b><span>5</span><i>✦</i></div></section>
      <section aria-label="Pilih profil uji" className="profiles">{profiles.map(p=><button key={p.id} className="profile" onClick={()=>void visit(p.id)} disabled={busy}><span className={'avatar g'+p.grade}>{labels[p.id].symbol}</span><span className="profile-copy"><strong>{labels[p.id].name}</strong><small>Kelas {p.grade} SD · {labels[p.id].detail}</small><small>Data uji: {p.visits} kunjungan</small></span><span aria-hidden="true" className="arrow">›</span></button>)}{!profiles.length&&!error&&<p>Menyiapkan profil lokal…</p>}</section></> : <section className="detail"><button className="back" onClick={()=>setSelected(null)}>← Kembali</button><div className={'avatar large g'+profile.grade}>{profile.grade}</div><h2>{labels[profile.id].name}</h2><p>Kelas {profile.grade} SD</p><p className="count" data-testid="visit-count">{profile.visits}</p><p>Kunjungan uji tersimpan di perangkat ini.</p><button className="primary" disabled={busy} onClick={()=>void visit(profile.id)}>Tambah kunjungan uji</button><p className="note">Ini bukan nilai atau progres belajar. Latihan akan tersedia setelah mesin pembelajaran dikembangkan.</p></section>}
    <button className="secondary" aria-expanded={about} onClick={()=>setAbout(v=>!v)}>{about?'Tutup informasi':'Informasi fondasi aplikasi'} <span aria-hidden="true">{about?'−':'+'}</span></button>
    {about&&<section className="info"><h2>CP01 — Fondasi PWA</h2><p>Master konten {baseline.version} · {baseline.totalRecords.toLocaleString('id-ID')} record · {baseline.competencies} kompetensi.</p><p>Konten belum diaktifkan. Data uji disimpan di IndexedDB perangkat, bukan dikirim ke server. Situs bersifat publik.</p><p>Untuk uji offline: buka build produksi, tunggu cache siap, aktifkan mode pesawat, lalu buka ulang aplikasi.</p></section>}
    <footer>KaliKita v0.1.1-alpha · Prototipe pengujian</footer>
  </main>;
}
