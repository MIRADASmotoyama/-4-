#!/usr/bin/env python3
"""Review a ChatGPT asset pack BEFORE adopting it (開発統合・次期実装指示 §7): opens every image, size, transparency,
a quality grade, a suggested art slot (by file name), and whether the name collides with existing art (never overwrite).
Writes a CSV only; adopting still goes through scripts/import-asset-pack.py with an explicit mapping.
Usage: python3 -I scripts/review-asset-pack.py <pack dir> [--out design/integration-20261204/pack_review_<name>.csv]
Grades: A = slot-sized or larger and matches a slot → adopt candidate / B = usable at reduced size /
        C = low-res or diagram-like → restricted use (icons, thumbnails, reference only) / X = cannot be opened.
Preview sheets and design references (folders previews/, design_references/, references/) are listed as 'reference'
and never graded for adoption; a .png that has a same-named .webp next to it is listed as 'duplicate'."""
import argparse, csv, json
from pathlib import Path
from PIL import Image

REF_DIRS = {'previews', 'design_references', 'references'}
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
    rel = f.relative_to(pack)
    kind = 'reference' if REF_DIRS & set(rel.parts[:-1]) or f.name.lower().startswith('preview') else 'asset'
    if kind == 'asset' and f.suffix.lower() == '.png' and f.with_suffix('.webp').exists(): kind = 'duplicate'
    try:
        with Image.open(f) as im:
            im.load(); w, h = im.size
            rgba = im.convert('RGBA')
            alpha = im.mode in ('RGBA', 'LA', 'PA') or 'transparency' in im.info
            a_ch = rgba.getchannel('A')
            hist = a_ch.histogram()
            clear = sum(hist[:16]) / (w * h)  # fully/nearly transparent share
            edge = [a_ch.getpixel((x, y)) for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]]
            colors = len(rgba.convert('RGB').resize((64, 64)).getcolors(4096) or [])
        ok = True
    except Exception as e:  # noqa: BLE001
        ok, w, h, alpha, clear, edge, colors = False, 0, 0, False, 0, [], 0
    slot = by_stem.get(f.stem.lower())
    need = 0
    if slot and 'x' in slot['size'] and slot['size'].split('x')[0].isdigit(): need = max(int(x) for x in slot['size'].split('x')[:2])
    flat = colors < 60  # very few colors → likely a simple diagram / icon sheet
    if not ok: grade = 'X'
    elif kind != 'asset': grade = '-'
    else: grade = 'C' if (max(w, h) < 512 or flat) else ('A' if slot and max(w, h) >= need else 'B')
    collide = existing.get(f.stem.lower())
    alpha_note = ''
    if alpha: alpha_note = f'透明 {clear:.0%}' + ('・四隅も透明' if edge and max(edge) < 16 else '・四隅が不透明（切り抜き要確認）')
    rows.append({
        'file': str(rel), 'kind': kind, 'opens': 'yes' if ok else 'NO', 'size': f'{w}x{h}', 'alpha': 'yes' if alpha else 'no', 'alphaCheck': alpha_note,
        'colors64': colors, 'grade': grade, 'slot': slot['id'] if slot else '', 'slotSize': slot['size'] if slot else '',
        'slotTransparent': ('yes' if slot.get('transparent') else 'no') if slot else '',
        'slotAlreadyHasArt': ('yes' if slot and slot['file'] in have else 'no') if slot else '',
        'nameCollision': f'yes：{collide}（上書き禁止。新しい名前で置く）' if collide else 'no',
        'note': {'reference': '参考のみ（採用対象外）', 'duplicate': '同名 .webp あり（重複）'}.get(kind) or ('開けない' if not ok else '限定用途（アイコン・小サムネ・参考）' if grade == 'C' else '採用候補' if grade == 'A' and not collide else '要確認'),
    })
out = Path(a.out) if a.out else repo / 'design/integration-20261204' / f'pack_review_{pack.name}.csv'
out.parent.mkdir(parents=True, exist_ok=True)
with open(out, 'w', encoding='utf-8-sig', newline='') as fh:
    wr = csv.DictWriter(fh, fieldnames=list(rows[0].keys()) if rows else ['file'])
    wr.writeheader(); wr.writerows(rows)
A = [r for r in rows if r['kind'] == 'asset']
print(f'{pack.name}: {len(rows)} images (assets {len(A)}, reference {sum(r["kind"]=="reference" for r in rows)}, duplicate {sum(r["kind"]=="duplicate" for r in rows)}, unopenable {sum(r["opens"]=="NO" for r in rows)}) '
      f'A={sum(r["grade"]=="A" for r in A)} B={sum(r["grade"]=="B" for r in A)} C={sum(r["grade"]=="C" for r in A)} → {out.relative_to(repo) if out.is_relative_to(repo) else out}')
