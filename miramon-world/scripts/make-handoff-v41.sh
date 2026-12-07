#!/usr/bin/env bash
# v4.1 (MIRAMON_v4_review) hand-off ZIPs — each < 30MB, nothing is uploaded or pushed.
#   1 仕様書            SPEC_V41 / v4 SPEC / 55項目の対応表 / iPad LAN 手順
#   2 実装報告          実装報告 / 未完成事項 / ミラリンク前後の計算ログ / 投資教材の数値表 / 実装差分
#   3 画面              PC 1280x720 (3) / iPad 1024x768 (3b) / v4.1 の確認画面 (3c)
#   4 素材台帳          必須・参考・将来・未制作 / 不足素材 / 採用した背景
#   5 テスト結果        TEST_RESULTS_V41 / 通常プレイのログ / 単体・E2E のログ / UI 計測
#   6 遊べるゲーム      dist/（生徒用ビルド）を 6 と 6b に分割。同じ場所に展開 → start_*.command / .bat
# Usage: bash scripts/make-handoff-v41.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-b49e0f3~1}
V=design/v41-20261207
OUT=artifacts/release/v41-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v41"
P1="$T/${N}_1_spec_$D"; P2="$T/${N}_2_report_$D"; P3="$T/${N}_3_screens_pc_$D"; P3B="$T/${N}_3b_screens_ipad_$D"; P3C="$T/${N}_3c_screens_checks_$D"
P4="$T/${N}_4_asset_ledger_$D"; P5="$T/${N}_5_test_results_$D"
mkdir -p "$P1" "$P2"/{diff,calc} "$P3" "$P3B" "$P3C" "$P4" "$P5"/logs

# ---- 1 spec
cp $V/SPEC_V41.md $V/AUDIT_55_RESPONSE.csv $V/IPAD_LAN_TEST.md "$P1/"
cp design/v4-20261207/SPEC_20261207.md "$P1/SPEC_v4_base_20261207.md"
cp CLAUDE.md "$P1/"

# ---- 2 report + diff + calculation logs
cp $V/IMPLEMENTATION_REPORT_V41.md $V/UNFINISHED_V41.md $V/AUDIT_55_RESPONSE.csv IMPLEMENTATION_STATUS.md "$P2/"
cp $V/calc/* "$P2/calc/"
git log --format='%h %ad %s' --date=short "$BASE"..HEAD > "$P2/diff/COMMITS.txt"
git diff --stat "$BASE"..HEAD -- . ':(exclude)public' ':(exclude)artifacts' > "$P2/diff/DIFF_STAT.txt"
git diff "$BASE"..HEAD -- src tests scripts playwright.config.ts package.json vite*.ts ':(exclude)src/data/art-slots.json' ':(exclude)src/data/art-slots.runtime.json' ':(exclude)src/data/available-assets.json' > "$P2/diff/source.patch"
git status --short > "$P2/diff/GIT_STATUS_AT_ZIP.txt"
{ git log -1 --format='HEAD %H%n%s'; echo "push: しない（ローカルのコミットのみ）。branch: $(git rev-parse --abbrev-ref HEAD)"; } > "$P2/diff/HEAD.txt"
split -b 9000000 -d "$P2/diff/source.patch" "$P2/diff/source.patch.part" 2>/dev/null && [ "$(ls "$P2"/diff/source.patch.part* | wc -l)" -gt 1 ] && rm "$P2/diff/source.patch" || rm -f "$P2"/diff/source.patch.part*

# ---- 3 screens (palette PNG to keep the ZIPs small)
python3 -I - "$P3" "$P3B" "$P3C" <<'PY'
import sys, glob, os
from PIL import Image
pc, ipad, chk = sys.argv[1:4]
def q(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.open(src).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT).save(dst, optimize=True)
for dev, out in (('pc', pc), ('ipad', ipad)):
    for f in sorted(glob.glob(f'artifacts/screenshots/v41-20261207/{dev}/*.png')): q(f, os.path.join(out, dev, os.path.basename(f)))
for d in ('v41-battle', 'v41-board', 'v41-bg', 'v41-prelearn', 'normal'):
    for f in sorted(glob.glob(f'artifacts/screenshots/{d}/**/*.png', recursive=True)):
        q(f, os.path.join(chk, d, os.path.relpath(f, f'artifacts/screenshots/{d}')))
PY
cp artifacts/screenshots/v41-20261207/ui_check.json "$P3/" 2>/dev/null || true
cp artifacts/screenshots/v41-battle/battle_check.json "$P3C/" 2>/dev/null || true
cat > "$P3/README.md" <<EOF
# 画面（$D）
- 3 = PC 1280x720、3b = iPad 1024x768（**PC のブラウザで iPad の大きさを再現したもの。実機 iPad では未確認**）、3c = v4.1 の確認画面（ボス戦・ボード・背景・事前学習・通常プレイの最後の画面）。
- 番号：01 タイトル、02-05 相棒診断・加入クイズ、s1/s2/s3_10-24 各地域（初戦・撤退・ボード・影響の予想(16b)・鍵・仲間選び・再戦・勝利・復旧・報酬・ふりかえり）、30-31 投資、40 メニュー、41-43 図鑑、50 冒険日記、50b 学習記録、51 発展・レポート・講師（試作）、60 研究所ミラリンク。
- ui_check.json：撮影した各画面で「44px 未満の押せる部品」「14px 未満の文字」を計測した結果（CSS px）。
- 256色に減色して容量を抑えています（元の PNG はリポジトリの artifacts/screenshots/）。
EOF
cp "$P3/README.md" "$P3B/README.md"; cp "$P3/README.md" "$P3C/README.md"

# ---- 4 asset ledger
cp -r $V/ledger/* "$P4/"
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P4/"
cp docs/asset-requests/missing.csv "$P4/art_slots_missing_all.csv"
python3 -I - "$P4" <<'PY'
import sys, os
from PIL import Image, ImageDraw
out = sys.argv[1]
files = ['delivery_inside', 'recruit_ice_storage', 'miralink', 'shop_inside', 'home']
sheet = Image.new('RGB', (3 * 420, 2 * 260), (240, 240, 240)); d = ImageDraw.Draw(sheet)
for i, n in enumerate(files):
    im = Image.open(f'public/assets/bg/{n}.jpg').convert('RGB'); im.thumbnail((410, 230))
    x, y = (i % 3) * 420, (i // 3) * 260
    sheet.paste(im, (x + 5, y + 5)); d.text((x + 6, y + 240), f'public/assets/bg/{n}.jpg', fill=(20, 30, 80))
sheet.save(os.path.join(out, 'adopted_backgrounds_v41.jpg'), quality=85)
PY
cat > "$P4/README.md" <<'EOF'
# 素材台帳（v4.1）
- ASSET_LEDGER_required_in_place_*.csv … 必須（ゲームで使用中・ファイルあり）
- ASSET_LEDGER_not_made.csv … 未制作（必要だがファイルがない。画面は代わりの表示）
- ASSET_LEDGER_future_*.csv … 将来（品質向上・企業画像・タイムトラベル tt.* は今回対象外）
- ASSET_LEDGER_reference.csv … 参考（ゲームに使わない：人物・建物の候補シート、旧 HQ Work 02 は保留）
- MISSING_ASSETS_V41.csv … 不足素材の一覧（未制作＋将来）
- SUMMARY.json … 件数と、今回採用した背景5点の sha256（パックの ASSET_MANIFEST.csv と一致）
- 既存の正式原画・既存ファイルは上書きしていない。背景5点は新しいファイル名で追加。
EOF

# ---- 5 test results
cp $V/TEST_RESULTS_V41.md "$P5/"
cp artifacts/test-logs/normal_play_*.json "$P5/logs/" 2>/dev/null || true
cp artifacts/test-logs/v41-*.txt artifacts/test-logs/nav_check_* "$P5/logs/" 2>/dev/null || true
cp -r artifacts/test-logs/normal_runs "$P5/logs/" 2>/dev/null || true
mkdir -p "$P5/logs/normal_play_screens"; cp artifacts/screenshots/normal/*_{ending,last}.png "$P5/logs/normal_play_screens/" 2>/dev/null || true
cp artifacts/screenshots/v41-20261207/ui_check.json artifacts/screenshots/v41-battle/battle_check.json "$P5/logs/" 2>/dev/null || true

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
