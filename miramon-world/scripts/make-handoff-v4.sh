#!/usr/bin/env bash
# 2026-12-07 hand-off ZIPs for the ChatGPT review (each < 30MB):
#   Part1 仕様・実装報告・テスト結果・素材採用・内容確認・差分（テキスト）
#   Part2 ゲーム画面（PC 1280x720 / iPad 1024x768）＋採用素材の一覧シート
#   Part3+Part4 遊べるゲーム（dist/ を2つに分けたもの。同じ場所に展開 → start_windows.bat / start_mac.command）
# Usage: bash scripts/make-handoff-v4.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-88b13c6}
OUT=artifacts/release/v4-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v4"
P1="$T/${N}_Part1_spec_report_tests_$D"; P2="$T/${N}_Part2_screens_pc_assets_$D"; P2B="$T/${N}_Part2b_screens_ipad_$D"
mkdir -p "$P1"/diff "$P2"/{pc,adopted_assets} "$P2B"/ipad

# ---- Part1: documents + diffs
cp -r design/v4-20261207/* "$P1/"
cp IMPLEMENTATION_STATUS.md CLAUDE.md ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P1/"
cp artifacts/test-logs/*20261207* "$P1/" 2>/dev/null || true
git log --oneline "$BASE"..HEAD > "$P1/diff/COMMITS.txt"
git diff --stat "$BASE"..HEAD -- . ':(exclude)public' ':(exclude)design/incoming' ':(exclude)artifacts' > "$P1/diff/DIFF_STAT.txt"
git diff "$BASE"..HEAD -- src tests scripts ':(exclude)src/data/pack' ':(exclude)src/data/art-slots.json' ':(exclude)src/data/art-slots.runtime.json' ':(exclude)src/data/available-assets.json' > "$P1/diff/source.patch"
git status --short > "$P1/diff/GIT_STATUS_AT_ZIP.txt"
git log -1 --format='HEAD %H%n%s' > "$P1/diff/HEAD.txt"
echo "push: not pushed (local commits only). origin branch: $(git rev-parse --abbrev-ref HEAD)" >> "$P1/diff/HEAD.txt"
git log --oneline "origin/$(git rev-parse --abbrev-ref HEAD)"..HEAD 2>/dev/null | sed 's/^/unpushed: /' >> "$P1/diff/HEAD.txt" || true

# ---- Part2: screens (palette PNG to keep the ZIP small) + contact sheets of adopted assets
python3 -I - "$P2" "$P2B" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
outs = {'pc': sys.argv[1], 'ipad': sys.argv[2]}
for dev in ('pc', 'ipad'):
    for f in sorted(glob.glob(f'artifacts/screenshots/v4-20261207/{dev}/*.png')):
        im = Image.open(f).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT)
        im.save(os.path.join(outs[dev], dev, os.path.basename(f)), optimize=True)
groups = {}
for f in sorted(glob.glob('public/assets/v4/**/*.webp', recursive=True)):
    groups.setdefault(os.path.relpath(os.path.dirname(f), 'public/assets/v4').replace('/', '_'), []).append(f)
for g, files in groups.items():
    cell, cols = 200, 6
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGB', (cell * cols, (cell + 22) * rows), (240, 240, 240))
    from PIL import ImageDraw
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(files):
        im = Image.open(f).convert('RGBA'); im.thumbnail((cell - 8, cell - 8))
        bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
        x, y = (i % cols) * cell, (i // cols) * (cell + 22)
        sheet.paste(bg.convert('RGB'), (x + 4, y + 4))
        d.text((x + 4, y + cell + 4), os.path.basename(f)[:28], fill=(20, 30, 80))
    sheet.save(os.path.join(out, 'adopted_assets', f'{g}.jpg'), quality=85)
PY
cat > "$P2/README.md" <<EOF
# Part2 ゲーム画面・採用素材（$D）
- pc/ … 1280x720（このZIP）、ipad/ … 1024x768（Part2b のZIP）（ブラウザでの表示。**実機 iPad では未確認**）。256色PNGに減色して容量を抑えています。
- 番号：01 タイトル、02-05 相棒診断・おすすめ・加入クイズ、s1/s2/s3_10-24 各地域（初戦・撤退・ボード5段階・鍵・仲間選び・再戦・勝利・復旧・報酬・ふりかえり）、30-31 投資、40 メニュー、41-43 図鑑、50-51 学習記録、60 研究所ミラリンク。
- adopted_assets/ … public/assets/v4/ に採用した素材の一覧シート（フォルダごと）。決定理由は Part1 の ASSET_ADOPTION.csv。
EOF
cp "$P2/README.md" "$P2B/README.md"

# ---- Part3 + Part4: the playable game (built dist/, split in two so each ZIP < 30MB; both unpack into MIRAMON_WORLD_game/)
if [ "${PLAY:-1}" = 1 ]; then
  [ -f dist/index.html ] || { echo "dist/ missing: run npm run build first"; exit 1; }
  P3="$T/${N}_Part3_play_game_$D"; P4="$T/${N}_Part4_play_images_$D"
  G3="$P3/MIRAMON_WORLD_game"; G4="$P4/MIRAMON_WORLD_game"
  mkdir -p "$G3/game" "$G4/game/assets"
  BIG="v4 cards facilities jobs roles work"
  for f in dist/*; do [ -f "$f" ] && cp "$f" "$G3/game/"; done; mkdir -p "$G3/game/assets"  # index.html, worksheet.html, worksheet_print.html
  for e in dist/assets/*; do b=$(basename "$e"); case " $BIG " in *" $b "*) cp -r "$e" "$G4/game/assets/";; *) cp -r "$e" "$G3/game/assets/";; esac; done
  cp scripts/play/start_mac.command scripts/play/start_windows.bat scripts/play/serve.ps1 scripts/play/README_PLAY.md "$G3/"
  printf '%s\n' 'MIRAMON WORLD の絵の残り（Part4）。Part3 と同じ場所に展開すると、同じ MIRAMON_WORLD_game フォルダにまとまります。遊び方は README_PLAY.md（Part3）。' > "$G4/README_Part4.txt"
  git log -1 --format='build from commit %H (%s)' > "$G3/BUILD.txt"
fi

# Part1/2/2b unpack into their own folder; Part3/Part4 both unpack straight into MIRAMON_WORLD_game/ (so they merge)
(cd "$T" && for p in */; do p=${p%/}; case "$p" in *_Part3_*|*_Part4_*) (cd "$p" && zip -qr "../$p.zip" MIRAMON_WORLD_game);; *) zip -qr "$p.zip" "$p";; esac; done)
mv "$T"/*.zip "$OUT/"
rm -rf "$T"
ls -la "$OUT"
for z in "$OUT"/*.zip; do s=$(stat -c %s "$z"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $z $s"; exit 1; }; done
echo "all ZIPs < 30MB"
