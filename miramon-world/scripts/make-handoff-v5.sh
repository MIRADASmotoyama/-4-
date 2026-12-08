#!/usr/bin/env bash
# v5 (探究型RPG化) hand-off ZIPs — each < 30MB, nothing is uploaded or pushed.
#   1 設計        DESIGN_V5（判断と理由）/ SPECS_V5（地域の流れ・旧版との比較・学習目標・ボス・投資・評価）/ 12体のミッション / 13リンク
#   2 実装報告    IMPLEMENTATION_REPORT_V5 / UNFINISHED_V5 / IMPLEMENTATION_STATUS / 実装差分
#   3 画面        PC 1280x720 (3) / iPad 1024x768 (3b) / 通常プレイ・通しプレイの画面 (3c)
#   4 素材台帳    ASSET_LEDGER_V5 / ChatGPT への不足素材リスト / 全体の依頼一覧
#   5 テスト結果  TEST_RESULTS_V5 / 単体・E2E・通常プレイのログ
#   6 遊べるゲーム dist/（生徒用ビルド）を 6 と 6b に分割。同じ場所に展開 → start_*.command / .bat
# Usage: bash scripts/make-handoff-v5.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-f9806f0}
V=design/v5-20261208
OUT=artifacts/release/v5-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v5"
P1="$T/${N}_1_design_$D"; P2="$T/${N}_2_report_$D"; P3="$T/${N}_3_screens_pc_$D"; P3B="$T/${N}_3b_screens_ipad_$D"; P3C="$T/${N}_3c_screens_play_$D"
P4="$T/${N}_4_asset_ledger_$D"; P5="$T/${N}_5_test_results_$D"
mkdir -p "$P1" "$P2"/diff "$P3" "$P3B" "$P3C" "$P4" "$P5"/logs

# ---- 1 design
cp $V/DESIGN_V5.md $V/SPECS_V5.md $V/MISSIONS_12.md $V/LINKS_13.md CLAUDE.md "$P1/"

# ---- 2 report + diff
cp $V/IMPLEMENTATION_REPORT_V5.md $V/UNFINISHED_V5.md IMPLEMENTATION_STATUS.md "$P2/"
git log --format='%h %ad %s' --date=short "$BASE"..HEAD > "$P2/diff/COMMITS.txt"
git diff --stat "$BASE"..HEAD -- . ':(exclude)public' ':(exclude)artifacts' > "$P2/diff/DIFF_STAT.txt"
git diff "$BASE"..HEAD -- src tests scripts playwright.config.ts package.json vite*.ts ':(exclude)src/data/art-slots.json' ':(exclude)src/data/art-slots.runtime.json' ':(exclude)src/data/available-assets.json' > "$P2/diff/source.patch"
git status --short > "$P2/diff/GIT_STATUS_AT_ZIP.txt"
{ git log -1 --format='HEAD %H%n%s'; echo "push: しない（ローカルのコミットのみ）。branch: $(git rev-parse --abbrev-ref HEAD)"; } > "$P2/diff/HEAD.txt"

# ---- 3 screens (palette PNG to keep the ZIPs small)
python3 -I - "$P3" "$P3B" "$P3C" <<'PY'
import sys, glob, os
from PIL import Image
pc, ipad, play = sys.argv[1:4]
def q(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.open(src).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT).save(dst, optimize=True)
for dev, out in (('pc', pc), ('ipad', ipad)):
    for f in sorted(glob.glob(f'artifacts/screenshots/v5/{dev}/*.png')): q(f, os.path.join(out, os.path.basename(f)))
for d in ('normal', 'play'):
    for f in sorted(glob.glob(f'artifacts/screenshots/{d}/*.png')):
        if d == 'normal' and f.endswith('_now.png'): continue
        q(f, os.path.join(play, d, os.path.basename(f)))
PY
cat > "$P3/README.md" <<EOF
# 画面（$D）
- 3 = PC 1280x720、3b = iPad 1024x768（**PC のブラウザで iPad の大きさ・タッチを再現したもの。実機 iPad では未確認**）、3c = 通常プレイ（生徒用ビルド、4相棒）と通しプレイの画面。
- s1-* 第1（仮説・聞きこみ・くいちがい・因果マップ・計画・結果）、s2-* 第2（実験・使う人・設計・結果・発展）、s3-* 第3（予測・足りない時間・計画・結果・別の天気）、
  mission-* 専門ミッション、link-* ミラリンク実験、research 投資の調べ学習、boss-* ボス戦、think 考えた記録。
- 256色に減色して容量を抑えています（元の PNG はリポジトリの artifacts/screenshots/）。
EOF
cp "$P3/README.md" "$P3B/README.md"; cp "$P3/README.md" "$P3C/README.md"

# ---- 4 asset ledger
cp $V/ASSET_LEDGER_V5.md $V/CHATGPT_MISSING_V5_*.csv ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P4/"
cp docs/asset-requests/missing.csv "$P4/art_slots_missing_all.csv"

# ---- 5 test results
cp $V/TEST_RESULTS_V5.md "$P5/"
cp artifacts/test-logs/normal_play_*.json "$P5/logs/" 2>/dev/null || true
cp artifacts/test-logs/v5-*.txt "$P5/logs/" 2>/dev/null || true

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
{ git log -1 --format='build from commit %H (%s)'; echo 'student build (npm run build): no debug API, no teacher edit tab'; } > "$G6/BUILD.txt"

(cd "$T" && for p in */; do p=${p%/}; case "$p" in *_6_play_*|*_6b_play_*) (cd "$p" && zip -qr "../$p.zip" MIRAMON_WORLD_game);; *) zip -qr "$p.zip" "$p";; esac; done)
mv "$T"/*.zip "$OUT/"
rm -rf "$T"
ls -la "$OUT"
for z in "$OUT"/*.zip; do s=$(stat -c %s "$z"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $z $s"; exit 1; }; done
echo "all ZIPs < 30MB"
