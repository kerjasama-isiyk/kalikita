import json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
r=json.loads((root/'src/game-assets.json').read_text()); paths=set()
for a in r['assets']:
 p=root/'public'/a['path'];assert a['path'] not in paths and p.is_file();paths.add(a['path']);assert hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256'] and p.stat().st_size==a['bytes'] and p.read_bytes()[:4]==b'RIFF',a['path']
assert paths=={p.relative_to(root/'public').as_posix() for p in (root/'public/game').rglob('*') if p.is_file()}
assert len({h['id'] for h in r['heroes']})==len(r['heroes'])==12
for h in r['heroes']:
 for path in [f"game/avatars/profile-{h['slug']}.webp",f"game/heroes/hero-{h['slug']}-idle.webp",f"game/thumbs/hero-{h['slug']}-thumbnail.webp"]:assert path in paths
ids=[i for region in r['regions'] for i in region['ids']];assert len(ids)==len(set(ids)) and set(ids)=={c['id'] for c in json.loads((root/'src/competency-map.json').read_text())['competencies']}
for a in r['anchors']:assert a['id'] in {x['id'] for x in r['regions']} and 0<=a['x']<=1 and 0<=a['y']<=1
print(f'PASS {len(paths)} game assets, 12 heroes, all 25 competencies mapped once')

for slug in ["elior","arden","seraph","liora"]:
 for pose in ["idle","attack","magic","celebrate","thinking","encourage","defend"]:assert f"game/rpg/AS15/hero-{slug}-{pose}.webp" in paths
 for aspect in ["portrait","landscape"]:assert f"game/rpg/AS13/lobby-{slug}-{aspect}.webp" in paths
print("PASS CP08.5: 28 Hero poses, 8 Hero lobby backgrounds; legacy assets retained")
