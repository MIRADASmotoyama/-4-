#!/usr/bin/env bash
# v6 hand-off ZIPs — each < 30MB, nothing is uploaded or pushed.
#   1 実装状況      改修報告（地域ごとの状態）/ 設計 / IMPLEMENTATION_STATUS / 差分（v5.1 → v6）
#   2 画面          PC 1280x720（地域ごと）/ iPad 相当 1024x768 / 投資
#   3 素材台帳      MISSING_ASSETS.csv（不足画像の具体的な一覧）/ 原画ハッシュ照合 / 過去からの素材依頼
#   4 テスト結果    02_TEST_RESULTS.md とログ
#   5 未完了        03_UNFINISHED.md
#   6 遊べるゲーム  dist/（生徒用ビルド）を 6 と 6b に分割。同じ場所に展開 → start_*.command / .bat
# Usage: bash scripts/make-handoff-v6.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-17bc70c}
V=design/v6-20261211; R=docs/v6
OUT=artifacts/release/v6final-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v6final"
P1="$T/${N}_1_status_$D"; P2="$T/${N}_2_screens_$D"; P3="$T/${N}_3_asset_ledger_$D"; P4="$T/${N}_4_test_results_$D"; P5="$T/${N}_5_unfinished_$D"
mkdir -p "$P1"/diff "$P2" "$P3"/past_unfinished_assets "$P4"/logs "$P5"

# ---- 1 status
cp $R/01_IMPLEMENTATION_REPORT.md $V/V6_DESIGN.md IMPLEMENTATION_STATUS.md CLAUDE.md "$P1/"
# v6 final: spec decisions, iPad LAN play (instructions + script)
cp $R/04_SPEC_DECISIONS.md $R/05_IPAD_LAN_PLAY.md scripts/lan-play.mjs "$P1/" 2>/dev/null || true
git log --format='%h %ad %s' --date=short "$BASE"..HEAD > "$P1/diff/COMMITS.txt"
git diff --stat "$BASE"..HEAD -- . ':(exclude)public' ':(exclude)artifacts' > "$P1/diff/DIFF_STAT.txt"
git status --short > "$P1/diff/GIT_STATUS_AT_ZIP.txt"
{ git log -1 --format='HEAD %H%n%s'; echo "push: しない（ローカルのコミットのみ）。branch: $(git rev-parse --abbrev-ref HEAD)"; } > "$P1/diff/HEAD.txt"

# ---- 2 screens (palette PNG to keep the ZIP small)
python3 -I - "$P2" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
def q(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.open(src).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT).save(dst, optimize=True)
base = 'artifacts/screenshots/v6'
for f in sorted(glob.glob(f'{base}/**/*.png', recursive=True)):
    rel = os.path.relpath(f, base)
    if rel.startswith('peek'): continue
    if rel.startswith('normal_'): rel = os.path.join('stage04-08_normal_play', rel)
    q(f, os.path.join(out, rel))
# stages 1–3: the normal play of the student build (no debug API), one partner per file name prefix
for f in sorted(glob.glob('artifacts/screenshots/normal/*_stage0[123]_*.png') + glob.glob('artifacts/screenshots/normal/*_ending*.png')):
    q(f, os.path.join(out, 'stage01-03_normal_play', os.path.basename(f)))
# v6 final: patterns / migration / advanced missions / 3-column board of stages 1–3
for f in sorted(glob.glob('artifacts/screenshots/v6final/*.png') + glob.glob('artifacts/screenshots/v5/pc/s1-board3*.png')):
    q(f, os.path.join(out, 'v6final', os.path.basename(f)))
PY
cp artifacts/test-logs/v6-ipad-small-targets.json "$P2/" 2>/dev/null || true
cat > "$P2/README.md" <<EOF
# 画面（$D）
- stage04〜stage08 = PC 1280x720 で地域を最初から最後まで遊んだ画面（01 到着 → 02 ボス登場 → 初遭遇 → 調査 → 推理ボード → 仲間 → 地域の遊び → 解決パズル → 作戦 → ボス戦 → 回復 → 実社会の学び → 応援）。
- ipad/ = iPad 相当 1024x768・タッチ（**PC の Chromium で再現したもの。実機 iPad では未検証**）。v6-ipad-small-targets.json は 44 CSS px 未満の押せる部品の一覧。
- stage01-03_normal_play/ = 生徒用ビルドでタイトルから遊んだ画面（相棒4種、デバッグ API なし）。*_ending8.png は第8地域のあとのエンディング。
- stage04-08_normal_play/ = 同じ通常プレイの第4〜8地域（相棒ごとに最初の地域と第8地域）。
- v6final/ = 第1地域の3列ボード、同じ課題の別の解き方（plain／helpers／two-on-one）、ミラリンクと進化、旧セーブの移行、第4地域の発展ミッション。
- invest/ = ミラ博士との初めての投資（第1ステージのあと・必須）と練習口座。gold_* = ゴールドシティ。worldmap_* = ワールドマップ。
- 背景・ボス・住民の絵はすべて仮（「準備中」と表示）。不足画像は 3 の MISSING_ASSETS.csv。
- 256色に減色して容量を抑えています（元の PNG はリポジトリの artifacts/screenshots/v6/）。
EOF

# ---- 3 asset ledger
cp $R/MISSING_ASSETS.csv "$P3/"
cp -r $R/missing_assets "$P3/" 2>/dev/null || true
cp $R/MISSING_ASSETS_v6_59.csv scripts/build-missing-v6.mjs "$P3/" 2>/dev/null || true
cp artifacts/test-logs/v6-official-art-sha.txt artifacts/test-logs/v6final-official-art-sha.txt "$P3/" 2>/dev/null || true
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P3/past_unfinished_assets/"
cp docs/asset-requests/missing.csv "$P3/past_unfinished_assets/art_slots_missing_all.csv"
cat > "$P3/README.md" <<'EOF'
# 素材台帳
- MISSING_ASSETS.csv：最終完成に必要な絵の一覧（v6 final・148件）。正式な保存先・サイズ・形式・用途・画像生成指示つき。歩行マップ（地面・タイル・建物・小物）、到着イベント、ボス、住民、ミニゲーム、パズル、エンディング、ゴールドシティを含む。
- missing_assets/：同じ内容を地域ごとに分けたもの（1ファイル30KB程度）。MISSING_ASSETS_v6_59.csv は前回（59件）の版。
- v6final-official-art-sha.txt（v6 final）・v6-official-art-sha.txt（前回）：既存の正式原画（328点＋v5.1 の37点）が v5.1 の最終コミットから変わっていないことの照合結果。
- past_unfinished_assets/：v5.1 以前からの素材依頼（今回の一覧とは別）。
- 今回、新しい画像は作っていません（画像生成は停止中）。
EOF

# ---- 4 test results
cp $R/02_TEST_RESULTS.md "$P4/"
mkdir -p "$P4/logs/v6_previous"
cp artifacts/test-logs/v6final-*.txt artifacts/test-logs/normal_play_*.json "$P4/logs/" 2>/dev/null || true
cp artifacts/test-logs/v6-*.txt artifacts/test-logs/v6-*.json "$P4/logs/v6_previous/" 2>/dev/null || true

# ---- 5 unfinished
cp $R/03_UNFINISHED.md "$P5/"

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
{ git log -1 --format='build from commit %H (%s)'; echo 'student build (npm run build): no debug API, no teacher edit tab. version v6'; } > "$G6/BUILD.txt"

(cd "$T" && for p in */; do p=${p%/}; case "$p" in *_6_play_*|*_6b_play_*) (cd "$p" && zip -qr "../$p.zip" MIRAMON_WORLD_game);; *) zip -qr "$p.zip" "$p";; esac; done)
mv "$T"/*.zip "$OUT/"
rm -rf "$T"
ls -la "$OUT"
for z in "$OUT"/*.zip; do s=$(stat -c %s "$z"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $z $s"; exit 1; }; done
echo "all ZIPs < 30MB"
