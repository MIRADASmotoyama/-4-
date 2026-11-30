#!/usr/bin/env python3
"""Import ChatGPT asset-pack PNGs into art-slot paths (WebP/JPG), following the pack's apply_assets.py rules:
explicit mapping only, SHA-256 verified, never overwrite an existing file, dry run unless --apply.
Usage: python3 -I scripts/import-asset-pack.py --pack <pack dir> --mapping docs/asset-import/<x>_mapping.csv [--apply]
"""
import argparse, csv, hashlib, json
from pathlib import Path
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--pack', required=True)
ap.add_argument('--mapping', required=True)
ap.add_argument('--repo', default=str(Path(__file__).resolve().parent.parent))
ap.add_argument('--apply', action='store_true')
a = ap.parse_args()
pack = Path(a.pack).resolve(strict=True)
repo = Path(a.repo).resolve(strict=True)
assets = {r['id']: r for r in json.loads((pack / 'manifest.json').read_text(encoding='utf-8-sig'))}
plan, errors, seen = [], [], set()
with open(a.mapping, encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        key, target = row['id'].strip(), row['target_path'].strip()
        rel = Path(target)
        if key not in assets: errors.append(f'unknown asset {key}'); continue
        if rel.is_absolute() or '..' in rel.parts or rel.parts[0] != 'public' or rel.suffix.lower() not in ('.webp', '.jpg', '.png'):
            errors.append(f'unsafe destination {target}'); continue
        dest = (repo / rel).resolve()
        if dest in seen: errors.append(f'duplicate destination {target}'); continue
        seen.add(dest)
        src = pack / assets[key]['file']
        if hashlib.sha256(src.read_bytes()).hexdigest() != assets[key]['sha256']: errors.append(f'checksum mismatch {key}'); continue
        if dest.exists(): print(f'SKIP exists (not overwritten): {target}'); continue
        plan.append((key, src, dest))
if errors:
    print('\n'.join(errors)); raise SystemExit('No files written; fix the mapping first.')
for key, src, dest in plan:
    print(('WRITE' if a.apply else 'DRY RUN'), key, '->', dest.relative_to(repo))
    if a.apply:
        dest.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src)
        im.load()
        if dest.suffix.lower() == '.webp':
            im.save(dest, 'WEBP', quality=92, method=6)  # keeps alpha; no upscaling
        elif dest.suffix.lower() == '.jpg':
            im.convert('RGB').save(dest, 'JPEG', quality=90)
        else:
            im.save(dest, 'PNG', optimize=True)
print(f'{len(plan)} file(s); apply={a.apply}')
