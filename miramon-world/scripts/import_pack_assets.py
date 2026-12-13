# Copy adopted 2026-12-07 pack images into public/assets/v4/ (new paths only; never overwrites existing files).
# Usage: python3 -I scripts/import_pack_assets.py <packAssetsDir> <publicDir>
import sys, os
from PIL import Image
SRC, PUB = sys.argv[1], sys.argv[2]
OUT = os.path.join(PUB, 'assets', 'v4')
JOBS = [  # (src glob dir, dest dir, max size, keep alpha)
    ('bosses', 'bosses', 560),
    ('additions/battle_bg', 'battle_bg', 1280),
    ('additions/effects', 'fx', 320),
    ('additions/board', 'board', 320),
    ('additions/investment', 'invest', 256),
    ('additions/company', 'company', 256),
    ('additions/items', 'items', 192),
    ('additions/restoration', 'restore', 960),
    ('additions/icons', 'icons', 128),
    ('final/miralink/tech_scene', 'link/scene', 960),
    ('final/miralink/fx', 'link/fx', 512),
]
# also: final/miralink/tech_scene → public/assets/techs/<id>.webp (640px) only for techs without art (cure-link, cure-logi, agri-seed, dro-gear, coin-tech)
n = 0
for src, dst, size in JOBS:
    d = os.path.join(SRC, src)
    os.makedirs(os.path.join(OUT, dst), exist_ok=True)
    for f in sorted(os.listdir(d)):
        if not f.lower().endswith(('.png', '.webp', '.jpg')):
            continue
        out = os.path.join(OUT, dst, os.path.splitext(f)[0] + '.webp')
        if os.path.exists(out):
            continue
        im = Image.open(os.path.join(d, f))
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        im.thumbnail((size, size), Image.LANCZOS)
        im.save(out, 'WEBP', quality=82, method=6)
        n += 1
print('written', n, 'files to', OUT)
