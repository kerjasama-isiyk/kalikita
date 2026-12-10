"""Check actual built files against native worker manifest, not just source."""
from pathlib import Path
from urllib.parse import unquote
import hashlib, json, re
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
worker=(dist/'sw.js').read_text()
lines=worker.splitlines()
assert lines[0].startswith('const BUILD_ID = ') and lines[1].startswith('const ASSETS = '), 'Invalid worker header'
revision=json.loads(lines[0][len('const BUILD_ID = '):-1]); assets=json.loads(lines[1][len('const ASSETS = '):-1]); paths=[unquote(p) for p in assets]
actual=sorted(p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file() and p!=dist/'sw.js')
assert sorted(paths)==actual and len(set(paths))==len(paths), 'Precache list mismatch'
for name in ['index.html','manifest.webmanifest','brand/logo.svg','brand/kiko.svg','brand/rpg-wordmark.webp','brand/rpg-splash.webp','audio/sunlit-adventure.mp3','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png']:
 assert name in actual, 'Missing '+name
# AS23 runtime files: verify exact original MP3 bytes in the offline build.
SFX={'audio/sfx/sfx01_magical_success.mp3': 'a876d8defeb1afde399fbb4db2024264b2c708e881ab81fa2e41d7e95908012c', 'audio/sfx/sfx02_magical_protection.mp3': 'a84adfa15dd2c24f75e5b290e5a0b40899681348984b1449c55ccf529b1d5eef', 'audio/sfx/sfx03_hero_attack.mp3': 'bba2b0f5b64b8150e790eb522320fe6bf838f9707d48b4c24efecd819ce05ed4', 'audio/sfx/sfx04_hero_magic.mp3': '7f6b4f57c5063f1ad744a6501ce183b2ac6672d6c8ba99667ae62cb236307dc4', 'audio/sfx/sfx05_monster_hit.mp3': 'e971abc91a7517de26ee78a1bc966661b001f4db8781d4ede5ade048fa97189b', 'audio/sfx/sfx06_shield_block.mp3': '4dbec14edeed920733f2ddc47e2cdc8c18e404284a3e47193990c354cd7de4b1'}
SFX['audio/sfx/sfx07_answer_retry.mp3']='32fad543aa647a03bebeeb847999eb434f430b853821051df6694ab0a5c0958f'
for name,checksum in SFX.items():
 assert name in actual and hashlib.sha256((dist/name).read_bytes()).hexdigest()==checksum, 'SFX missing or changed: '+name
for pose in ['welcome', 'smile', 'reading', 'thinking', 'hint', 'encourage', 'celebrate', 'rest', 'excited']:
 assert 'mascot/mascot-kiko-'+pose+'.webp' in actual, 'Missing Kiko pose: '+pose
m=json.loads((dist/'manifest.webmanifest').read_text());assert m['scope']=='/kalikita/' and m['start_url']=='/kalikita/', 'Manifest scope mismatch'
for icon in m['icons']:
 src=icon['src']; path=src.removeprefix('/kalikita/').removeprefix('./');assert path in actual, 'Missing manifest icon: '+src
for f in actual:
 if f.endswith(('.html','.css')):
  text=(dist/f).read_text();assert not re.search(r'(?:src|href)=[\"\']https?://|url\(\s*[\"\']?https?://|@import\s+[\"\']https?://',text,re.I), 'External asset in '+f
# Match Node JSON.stringify and the template bytes.
h=hashlib.sha256((root/'scripts/sw-template.js').read_bytes());size=0
for f in actual:
 b=(dist/f).read_bytes();size+=len(b);h.update(json.dumps([f,len(b)],ensure_ascii=False,separators=(',',':')).encode());h.update(b)
assert h.hexdigest()==revision,'Build revision mismatch'
registry=json.loads((root/'src/game-assets.json').read_text())
for a in registry['assets']:
 assert a['path'] in actual and hashlib.sha256((dist/a['path']).read_bytes()).hexdigest()==a['sha256'], 'Game asset missing or changed: '+a['path']
assert size<=16*1024*1024, f'CP08.5 full offline cache budget exceeded: {size} bytes'
print(f'PASS: dist integrity, {len(actual)} cached files, {size/1024:.2f} KiB, revision {revision[:12]}')
