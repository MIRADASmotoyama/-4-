#!/usr/bin/env bash
# Builds the two hand-off ZIPs (run after `npm run build` and the E2E screenshots):
#   artifacts/release/miramon-world-v1.0-dist.zip      — playable build (open with any static server)
#   artifacts/release/MIRAMON_for_ChatGPT_<date>.zip   — what ChatGPT needs next (< 30MB)
set -euo pipefail
cd "$(dirname "$0")/.."
D=$(date +%Y%m%d)
OUT=artifacts/release; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
(cd dist && zip -qr "../$OUT/miramon-world-v1.0-dist.zip" .)
T=$(mktemp -d)
P1="$T/MIRAMON_for_ChatGPT_${D}_part1_docs"; P2="$T/MIRAMON_for_ChatGPT_${D}_part2_monsters"; P4="$T/MIRAMON_for_ChatGPT_${D}_part2b_characters"; P3="$T/MIRAMON_for_ChatGPT_${D}_part3_screenshots"
mkdir -p "$P1/asset-requests" "$P2/monsters" "$P4"/{characters,buildings} "$P3"
# part 1: what to make (small text files, easy to read and edit)
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P1/"
cp docs/asset-requests/* "$P1/asset-requests/"
cp docs/asset-import/*.csv "$P1/asset-requests/"
# part 2: official originals and overview sheets (keep faces / colors / outfits)
# PNG (not WebP): ChatGPT reads PNG reliably; keep transparency, cap at 1024px
python3 -I -c "
import sys, glob, os
from PIL import Image
dst, dst2 = sys.argv[1], sys.argv[2]
for sub, pat in [('monsters', 'public/assets/monsters/*.webp'), ('characters', 'public/assets/chars/*.webp'), ('buildings', 'public/assets/buildings/*.webp'), ('buildings', 'public/assets/bg/title.jpg')]:
    for f in sorted(glob.glob(pat)):
        im = Image.open(f); im.load(); im.thumbnail((768, 768))
        im.save(os.path.join(dst if sub == 'monsters' else dst2, sub, os.path.splitext(os.path.basename(f))[0] + '.png'), 'PNG', optimize=True)
" "$P2" "$P4"
cp design/source-art/monsters_sheet.png "$P2/"
cp design/source-art/characters_sheet.png design/source-art/places_sheet.png "$P4/"
# part 3: current game screens as JPEG
python3 -I -c "
import sys, glob, os
from PIL import Image
for f in sorted(glob.glob('artifacts/screenshots/after/*.png')):
    im = Image.open(f).convert('RGB'); im.thumbnail((1280, 960))
    im.save(os.path.join(sys.argv[1], os.path.basename(f)[:-4] + '.jpg'), 'JPEG', quality=72)
" "$P3"
README="# MIRAMON WORLD → ChatGPT 引き継ぎ資料（$D）
part1_docs：何を作るか（ASSET_REQUESTS.md＝一覧、asset-requests/＝カテゴリ別の詳細と missing.csv、DESIGN_REQUESTS.md＝画面デザインの依頼と寸法）
part2_monsters / part2b_characters：正式原画（ミラモン／主人公・NPC・建物、PNG）と一覧シート。顔・配色・衣装はこれに合わせてください
part3_screenshots：現在のゲーム画面
画像の中には文字・数字・ロゴを入れないでください。"
for P in "$P1" "$P2" "$P4" "$P3"; do echo "$README" > "$P/README.md"; (cd "$T" && zip -qr -9 "$OLDPWD/$OUT/$(basename "$P").zip" "$(basename "$P")"); done
# the three overview sheets also as plain PNG files (attach these directly if a ZIP cannot be read)
cp design/source-art/characters_sheet.png design/source-art/monsters_sheet.png design/source-art/places_sheet.png "$OUT/"
rm -rf "$T"
ls -la "$OUT"
