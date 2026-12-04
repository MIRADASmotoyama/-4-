#!/usr/bin/env python3
"""Review a ChatGPT asset pack BEFORE adopting it (開発統合・次期実装指示 §7): size, transparency, a quality grade,
a suggested art slot (by file name), and whether the name collides with existing official art (never overwrite).
Writes a CSV only; adopting still goes through scripts/import-asset-pack.py with an explicit mapping.
Usage: python3 -I scripts/review-asset-pack.py <pack dir> [--out design/integration-20261204/pack_review_<name>.csv]
Grades: A = slot-sized or larger and matches a slot → adopt candidate / B = usable at reduced size /
        C = low-res or diagram-like → restricted use (icons, thumbnails, reference only)."""
import argparse, csv, json
from pathlib import Path
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('pack')
ap.add_argument('--out')
a = ap.parse_args()
repo = Path(__file__).resolve().parent.parent
pack = Path(a.pack).resolve(strict=True)
slots = json.loads((repo / 'src/data/art-slots.json').read_text(encoding='utf-8'))['slots']
have = set(json.loads((repo / 'src/data/available-assets.json').read_text(encoding='utf-8')))
by_stem = {Path(s['file']).stem.lower(): s for s in slots}
existing = {p.stem.lower(): str(p.relative_to(repo)) for p in (repo / 'public/assets').rglob('*') if p.is_file()}
rows = []
for f in sorted(p for p in pack.rglob('*') if p.suffix.lower() in ('.png', '.webp', '.jpg', '.jpeg')):
    with Image.open(f) as im:
        w, h = im.size
        alpha = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
        colors = len(im.convert('RGB').resize((64, 64)).getcolors(4096) or [])
    slot = by_stem.get(f.stem.lower())
    need = max(int(x) for x in slot['size'].split('x')) if slot and 'x' in slot['size'] and slot['size'].split('x')[0].isdigit() else 0
    flat = colors < 60  # very few colors → likely a simple diagram / icon sheet
    grade = 'C' if (max(w, h) < 512 or flat) else ('A' if slot and max(w, h) >= need else 'B')
    collide = existing.get(f.stem.lower())
    rows.append({
        'file': str(f.relative_to(pack)), 'size': f'{w}x{h}', 'alpha': 'yes' if alpha else 'no', 'colors64': colors,
        'grade': grade, 'slot': slot['id'] if slot else '', 'slotSize': slot['size'] if slot else '',
        'slotTransparent': ('yes' if slot.get('transparent') else 'no') if slot else '',
        'slotAlreadyHasArt': ('yes' if slot and slot['file'] in have else 'no') if slot else '',
        'nameCollision': f'yes：{collide}（上書き禁止。新しい名前で置く）' if collide else 'no',
        'note': '限定用途（アイコン・小サムネ・参考）' if grade == 'C' else ('採用候補' if grade == 'A' and not collide else '要確認'),
    })
out = Path(a.out) if a.out else repo / 'design/integration-20261204' / f'pack_review_{pack.name}.csv'
out.parent.mkdir(parents=True, exist_ok=True)
with open(out, 'w', encoding='utf-8-sig', newline='') as fh:
    wr = csv.DictWriter(fh, fieldnames=list(rows[0].keys()) if rows else ['file'])
    wr.writeheader(); wr.writerows(rows)
print(f'{len(rows)} images → {out}  A={sum(r["grade"]=="A" for r in rows)} B={sum(r["grade"]=="B" for r in rows)} C={sum(r["grade"]=="C" for r in rows)}')
