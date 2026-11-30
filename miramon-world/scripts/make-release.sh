#!/usr/bin/env bash
# Builds the two hand-off ZIPs (run after `npm run build` and the E2E screenshots):
#   artifacts/release/miramon-world-v1.0-dist.zip      — playable build (open with any static server)
#   artifacts/release/MIRAMON_for_ChatGPT_<date>.zip   — what ChatGPT needs next (< 30MB)
set -euo pipefail
cd "$(dirname "$0")/.."
D=$(date +%Y%m%d)
OUT=artifacts/release; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
(cd dist && zip -qr "../$OUT/miramon-world-v1.0-dist.zip" .)
T=$(mktemp -d); H="$T/MIRAMON_for_ChatGPT_$D"; mkdir -p "$H"/{originals/monsters,originals/characters,originals/buildings,screenshots,import_record}
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$H/"
cp public/assets/monsters/*.webp "$H/originals/monsters/"
cp public/assets/chars/*.webp "$H/originals/characters/"
cp public/assets/buildings/*.webp public/assets/bg/title.jpg "$H/originals/buildings/"
cp design/source-art/*_sheet.png "$H/"
cp docs/asset-import/*.csv "$H/import_record/"
# screenshots as JPEG (keeps the ZIP well under 30MB)
python3 -I -c "
import sys, glob, os
from PIL import Image
out = sys.argv[1]
for f in sorted(glob.glob('artifacts/screenshots/after/*.png')):
    Image.open(f).convert('RGB').save(os.path.join(out, os.path.basename(f)[:-4] + '.jpg'), 'JPEG', quality=80)
" "$H/screenshots"
cat > "$H/README.md" <<TXT
# MIRAMON WORLD → ChatGPT 引き継ぎ資料（$D）
- ASSET_REQUESTS.md：未充足の画像枠すべて（保存先・サイズ・透過・ChatGPT用指示）と、今回の取り込み結果（割当表）
- DESIGN_REQUESTS.md：画面デザインの依頼（室内背景、第2・3ステージ背景・施設、進化形の残り など、具体的な寸法つき）
- originals/：正式原画（ミラモン12体＋採用済み進化形、主人公・NPC、建物、タイトル背景）。顔・配色・衣装はこれに合わせてください
- *_sheet.png：一覧シート（名前・ファイル名つき）
- screenshots/：現在のゲーム画面（室内・第2・3ステージ・ボード・エンディング等）
- import_record/：素材パックの割当表（id → 保存先 → 枠）
画像の中には文字・数字・ロゴを入れないでください。
TXT
(cd "$T" && zip -qr "$OLDPWD/$OUT/MIRAMON_for_ChatGPT_$D.zip" "MIRAMON_for_ChatGPT_$D")
rm -rf "$T"
ls -la "$OUT"
