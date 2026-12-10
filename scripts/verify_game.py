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
ids=[i for region in r['regions'] for i in region['ids']];assert len(ids)==len(set(ids)) and set(ids)=={c['id'] for name in ('competency-map.json','learning-extension.json') for c in json.loads((root/'src'/name).read_text())['competencies']}
for a in r['anchors']:assert a['id'] in {x['id'] for x in r['regions']} and 0<=a['x']<=1 and 0<=a['y']<=1
print(f'PASS {len(paths)} game assets, 12 heroes, all {len(ids)} competencies mapped once')

for slug in ["elior","arden","seraph","liora"]:
 for pose in ["idle","attack","magic","celebrate","thinking","encourage","defend"]:assert f"game/rpg/AS15/hero-{slug}-{pose}.webp" in paths
 for aspect in ["portrait","landscape"]:assert f"game/rpg/AS13/lobby-{slug}-{aspect}.webp" in paths
print("PASS CP08.5: 28 Hero poses, 8 Hero lobby backgrounds; legacy assets retained")

routes=json.loads((root/'src/encounter-registry.json').read_text())
assert set(routes)==set(ids)
for cid,route in routes.items():
 assert len(route) in (2,3),cid
 assert f'game/rpg/AS14/arena-{route[0]}.webp' in paths,cid
 assert f'game/rpg/AS07/monster-{route[1]}.webp' in paths,cid
 if len(route)==3: assert f'game/rpg/AS16/boss-{route[2]}-idle.webp' in paths,cid
for region in r['regions']: assert f"game/regions/{region['id']}.webp" in paths
print(f'PASS {len(routes)} encounter routes; existing gameplay mapping preserved')
