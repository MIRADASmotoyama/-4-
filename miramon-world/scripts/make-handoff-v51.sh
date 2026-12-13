#!/usr/bin/env bash
# v5.1 hand-off ZIPs — each < 30MB, nothing is uploaded or pushed.
#   1 改修結果      DESIGN_V51（判断と理由）/ 改修報告 / IMPLEMENTATION_STATUS / 差分（v5 → v5.1）
#   2 受入検証      受入条件ごとの Pass / Fail / 未検証 と根拠ログ
#   3 画像37点      採用状況（md/csv）・照合結果・縮小した見本。未完成の過去素材の一覧は別フォルダ（37点と混ぜない）
#   4 画面          PC 1280x720 / iPad 相当 1024x768 / 通常プレイ（生徒用ビルド）
#   5 テストログ    単体・型・E2E(PC)・通常プレイ(4相棒)・原画ハッシュ
#   6 遊べるゲーム  dist/（生徒用ビルド）を 6 と 6b に分割。同じ場所に展開 → start_*.command / .bat
#   7 不足事項      未実施・未検証・未実装・保留
# Usage: bash scripts/make-handoff-v51.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-0b89e25}
V=design/v51-20261210; R=docs/v51
OUT=artifacts/release/v51-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v5_1"
P1="$T/${N}_1_rework_$D"; P2="$T/${N}_2_acceptance_$D"; P3="$T/${N}_3_images37_$D"; P4="$T/${N}_4_screens_$D"
P5="$T/${N}_5_test_logs_$D"; P7="$T/${N}_7_shortfalls_$D"
mkdir -p "$P1"/diff "$P2" "$P3"/thumbs "$P3"/past_unfinished_assets "$P4" "$P5"/logs "$P7"

# ---- 1 rework results
cp $V/DESIGN_V51.md $R/01_IMPLEMENTATION_REPORT.md IMPLEMENTATION_STATUS.md CLAUDE.md "$P1/"
git log --format='%h %ad %s' --date=short "$BASE"..HEAD > "$P1/diff/COMMITS.txt"
git diff --stat "$BASE"..HEAD -- . ':(exclude)public' ':(exclude)artifacts' > "$P1/diff/DIFF_STAT.txt"
git diff "$BASE"..HEAD -- src tests scripts playwright.config.ts package.json vite*.ts ':(exclude)src/data/art-slots.json' ':(exclude)src/data/art-slots.runtime.json' ':(exclude)src/data/available-assets.json' > "$P1/diff/source.patch"
git status --short > "$P1/diff/GIT_STATUS_AT_ZIP.txt"
{ git log -1 --format='HEAD %H%n%s'; echo "push: しない（ローカルのコミットのみ）。branch: $(git rev-parse --abbrev-ref HEAD)"; } > "$P1/diff/HEAD.txt"

# ---- 2 acceptance
cp $R/02_ACCEPTANCE_RESULTS.md "$P2/"
cp $V/pack/03_ACCEPTANCE.md "$P2/pack_03_ACCEPTANCE_original.md"

# ---- 3 images 37 (adoption + small previews; past unfinished requests kept apart)
cp $R/ASSET_ADOPTION_37.md $R/ASSET_ADOPTION_37.csv $V/pack/ASSET_MANIFEST.csv "$P3/"
cp artifacts/test-logs/v51-assets37-sha.txt artifacts/test-logs/v51-official-art-sha.txt "$P3/" 2>/dev/null || true
python3 -I - "$P3/thumbs" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
for f in sorted(glob.glob('public/assets/v5/**/*.webp', recursive=True)):
    im = Image.open(f).convert('RGB'); im.thumbnail((480, 480))
    rel = os.path.relpath(f, 'public/assets/v5').replace('/', '__')
    im.save(os.path.join(out, rel[:-5] + '.jpg'), quality=82)
PY
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P3/past_unfinished_assets/"
cp docs/asset-requests/missing.csv "$P3/past_unfinished_assets/art_slots_missing_all.csv"
echo '過去から未完成の素材依頼（今回の37点とは別）。37点の採用状況は上の ASSET_ADOPTION_37.*' > "$P3/past_unfinished_assets/README.txt"

# ---- 4 screens (palette PNG to keep the ZIP small)
python3 -I - "$P4" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
def q(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.open(src).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT).save(dst, optimize=True)
for dev in ('pc', 'ipad'):
    for f in sorted(glob.glob(f'artifacts/screenshots/v5/{dev}/*.png')): q(f, os.path.join(out, dev, os.path.basename(f)))
for f in sorted(glob.glob('artifacts/screenshots/normal/*.png')):
    if not f.endswith('_now.png'): q(f, os.path.join(out, 'normal_play', os.path.basename(f)))
PY
cp artifacts/screenshots/v5/ui_check_pc.json artifacts/screenshots/v5/ui_check_ipad.json "$P4/" 2>/dev/null || true
cat > "$P4/README.md" <<EOF
# 画面（$D）
- pc = PC 1280x720、ipad = iPad 相当 1024x768（**PC の Chromium で iPad の大きさ・タッチを再現したもの。実機 iPad では未検証**）、
  normal_play = 生徒用ビルド（デバッグAPIなし）で4相棒をタイトルからエンディングまで通常操作した画面。
- s1-* 第1（市場の謎・地図の5地点・場面の調査・推理ボード・物流ライン・別の日）、s2-* 第2（村・実験室・配管キャンバス・結果・雨が降らない週）、
  s3-* 第3（病院の通信・制御室・作戦・1日の運用・雨で風のない日）、mission-* 専門ミッション（mission-sim-1 / -2-changed が「やってみよう」）、
  link-* ミラリンクの条件実験、research* 投資の調べ学習（research-quality が判断の質）、boss-* ボス戦（boss-support が設備の支援）、think-record 考えた記録。
- ui_check_*.json：44 CSS px 未満の押せる部品の一覧（撮影した画面のみ）。
- 256色に減色して容量を抑えています（元の PNG はリポジトリの artifacts/screenshots/）。
EOF

# ---- 5 test logs
cp artifacts/test-logs/v51-*.txt "$P5/logs/" 2>/dev/null || true
cp artifacts/test-logs/normal_play_*.json "$P5/logs/" 2>/dev/null || true
cp $R/02_ACCEPTANCE_RESULTS.md "$P5/"

# ---- 7 shortfalls
cp $R/03_SHORTFALLS.md "$P7/"

# ---- 6 playable game (student build dist/, split in two; both unpack into MIRAMON_WORLD_game/)
[ -f dist/index.html ] || { echo "dist/ missing: run npm run build first"; exit 1; }
if grep -rq "__MW" dist/assets/*.js; then echo "dist/ contains __MW (not a student build)"; exit 1; fi
P6="$T/${N}_6_play_game_$D"; P6B="$T/${N}_6b_play_images_$D"
G6="$P6/MIRAMON_WORLD_game"; G6B="$P6B/MIRAMON_WORLD_game"
mkdir -p "$G6/game/assets" "$G6B/game/assets"
BIG="v4 cards facilities jobs roles work"
for f in dist/*; do [ -f "$f" ] && cp "$f" "$G6/game/"; done
for e in dist/assets/*; do b=$(basename "$e"); case " $BIG " in *" $b "*) cp -r "$e" "$G6B/game/assets/";; *) cp -r "$e" "$G6/game/assets/";; esac; done
cp scripts/play/start_mac.command scripts/play/start_windows.bat scripts/play/serve.ps1 scripts/play/README_PLAY.md "$G6/"
printf '%s\n' 'MIRAMON WORLD の絵の残り（6b）。6 と同じ場所に展開すると、同じ MIRAMON_WORLD_game フォルダにまとまります。遊び方は README_PLAY.md（6）。' > "$G6B/README_6b.txt"
{ git log -1 --format='build from commit %H (%s)'; echo 'student build (npm run build): no debug API, no teacher edit tab. version v5.1'; } > "$G6/BUILD.txt"

(cd "$T" && for p in */; do p=${p%/}; case "$p" in *_6_play_*|*_6b_play_*) (cd "$p" && zip -qr "../$p.zip" MIRAMON_WORLD_game);; *) zip -qr "$p.zip" "$p";; esac; done)
mv "$T"/*.zip "$OUT/"
rm -rf "$T"
ls -la "$OUT"
for z in "$OUT"/*.zip; do s=$(stat -c %s "$z"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $z $s"; exit 1; }; done
echo "all ZIPs < 30MB"
