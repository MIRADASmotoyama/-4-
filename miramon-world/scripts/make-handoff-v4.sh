#!/usr/bin/env bash
# 2026-12-07 hand-off ZIPs for the ChatGPT review (each < 30MB):
#   Part1 仕様・実装報告・テスト結果・素材採用・内容確認・差分（テキスト）
#   Part2 ゲーム画面（PC 1280x720 / iPad 1024x768）＋採用素材の一覧シート
# Usage: bash scripts/make-handoff-v4.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
BASE=${BASE:-88b13c6}
OUT=artifacts/release/v4-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_v4"
P1="$T/${N}_Part1_spec_report_tests_$D"; P2="$T/${N}_Part2_screens_assets_$D"
mkdir -p "$P1"/diff "$P2"/{pc,ipad,adopted_assets}

# ---- Part1: documents + diffs
cp design/v4-20261207/* "$P1/"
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
python3 -I - "$P2" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
for dev in ('pc', 'ipad'):
    for f in sorted(glob.glob(f'artifacts/screenshots/v4-20261207/{dev}/*.png')):
        im = Image.open(f).convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT)
        im.save(os.path.join(out, dev, os.path.basename(f)), optimize=True)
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
- pc/ … 1280x720、ipad/ … 1024x768（ブラウザでの表示。**実機 iPad では未確認**）。256色PNGに減色して容量を抑えています。
- 番号：01 タイトル、02-05 相棒診断・おすすめ・加入クイズ、s1/s2/s3_10-24 各地域（初戦・撤退・ボード5段階・鍵・仲間選び・再戦・勝利・復旧・報酬・ふりかえり）、30-31 投資、40 メニュー、41-43 図鑑、50-51 学習記録、60 研究所ミラリンク。
- adopted_assets/ … public/assets/v4/ に採用した素材の一覧シート（フォルダごと）。決定理由は Part1 の ASSET_ADOPTION.csv。
EOF

(cd "$T" && for p in */; do zip -qr "${p%/}.zip" "$p"; done)
mv "$T"/*.zip "$OUT/"
rm -rf "$T"
ls -la "$OUT"
for z in "$OUT"/*.zip; do s=$(stat -c %s "$z"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $z $s"; exit 1; }; done
echo "all ZIPs < 30MB"
