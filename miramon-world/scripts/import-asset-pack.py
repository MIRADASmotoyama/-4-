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
# manifest rows may use 'id' or 'asset_id'; packs without a manifest (e.g. a single HQ image) are addressed by file path.
mf = pack / 'manifest.json'
assets = {}
if mf.exists():
    for r in json.loads(mf.read_text(encoding='utf-8-sig')):
        assets[r.get('id') or r.get('asset_id')] = r
plan, errors, seen = [], [], set()
with open(a.mapping, encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        key, target = row['id'].strip(), row['target_path'].strip()
        rel = Path(target)
        if key not in assets and (pack / key).is_file() and (pack / key).resolve().is_relative_to(pack):
            assets[key] = {'file': key}  # addressed by pack-relative path
        if key not in assets: errors.append(f'unknown asset {key}'); continue
        if rel.is_absolute() or '..' in rel.parts or rel.parts[0] != 'public' or rel.suffix.lower() not in ('.webp', '.jpg', '.png'):
            errors.append(f'unsafe destination {target}'); continue
        dest = (repo / rel).resolve()
        if dest in seen: errors.append(f'duplicate destination {target}'); continue
        seen.add(dest)
        src = pack / assets[key]['file']
        digest = hashlib.sha256(src.read_bytes()).hexdigest()
        if assets[key].get('sha256') and digest != assets[key]['sha256']: errors.append(f'checksum mismatch {key}'); continue
        if row.get('sha256', '').strip() and digest != row['sha256'].strip(): errors.append(f'checksum mismatch (mapping) {key}'); continue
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
