#!/usr/bin/env bash
# Builds the ChatGPT hand-off ZIPs for the next-gen redesign (each < 30MB):
#   Part1 最新設計・実装状況 / Part2 正式ミラモン原画・進化原画 / Part3 素材依頼V5・素材台帳
#   Part4 最新画面・UI改善対象 / Part5 テスト・ゲームバランス・残課題
# Usage: bash scripts/make-handoff-nextgen.sh [YYYYMMDD]
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1:-$(date +%Y%m%d)}
OUT=artifacts/release/nextgen-$D; mkdir -p "$OUT"; rm -f "$OUT"/*.zip
T=$(mktemp -d)
N="MIRAMON_NextGen"
P1="$T/${N}_Part1_design_status_$D"; P2="$T/${N}_Part2_official_monster_art_$D"; P3="$T/${N}_Part3_asset_requests_V5_ledger_$D"
P4="$T/${N}_Part4_screens_UI_targets_$D"; P5="$T/${N}_Part5_tests_balance_issues_$D"
mkdir -p "$P1" "$P2"/{base_forms,evolution_forms,sheets} "$P3"/ledger "$P4"/{latest_pc,latest_ipad,ui_targets} "$P5"/{tests,balance}

# ---- Part1: design + status (text)
cp design/next-gen/*.md "$P1/"; rm -f "$P1"/ASSET_REQUESTS_V5.md
cp IMPLEMENTATION_STATUS.md CLAUDE.md "$P1/"
cp design/next-gen/*.csv "$P1/" 2>/dev/null || true; rm -f "$P1"/ASSET_REQUESTS_V5_*.csv

# ---- Part2: official monster art (PNG, original size; never edit these — references only)
python3 -I -c "
import sys, glob, os
from PIL import Image
p2 = sys.argv[1]
for f in sorted(glob.glob('public/assets/monsters/*.webp')):
    b = os.path.splitext(os.path.basename(f))[0]
    dst = p2 + ('/evolution_forms' if '_' in b else '/base_forms')
    im = Image.open(f); im.load(); im.save(os.path.join(dst, b + '.png'), 'PNG', optimize=True)
" "$P2"
cp design/source-art/monsters_sheet.png "$P2/sheets/"
cp docs/asset-import/2026-12-02_evolution01_comparison.jpg "$P2/sheets/" 2>/dev/null || true
cp src/data/monsters.json "$P2/"
node -e "
const m=require('./src/data/monsters.json').monsters, fs=require('fs');
const has=(f)=>fs.existsSync('public/assets/monsters/'+f+'.webp');
let s='# Part2 正式ミラモン原画・進化原画（$D）\n\n**正式原画です。上書き・描き直し禁止。** 新しい絵（仕事の場面・表情など）は、この原画の形・色・模様に合わせて描いてください。\n\n| ID | 名前 | 基本形 | 第2形態 | 第3形態 |\n|---|---|---|---|---|\n';
for (const x of m) { const f=(x.evolutions||[]).map(e=>e); s+='| '+x.id+' | '+x.name+' | '+(has(x.id)?'base_forms/'+x.id+'.png':'なし')+' | '+(has(x.id+'_2')?'evolution_forms/'+x.id+'_2.png'+(f[1]?'（'+f[1].name+'）':''):'未作成')+' | '+(has(x.id+'_3')?'evolution_forms/'+x.id+'_3.png'+(f[2]?'（'+f[2].name+'）':''):'未作成')+' |\n'; }
s+='\n- ロジモンの旧 HQ Work 02 は正式原画と一致しないため **採用保留**（このZIPには入れていません）。\n- sheets/monsters_sheet.png は一覧表、evolution01_comparison.jpg は進化の比較図です。\n- monsters.json はゲーム内の正式データ（名前・役割）です。\n';
fs.writeFileSync('$P2/README.md', s);"

# ---- Part3: V5 requests + ledger
cp design/next-gen/ASSET_REQUESTS_V5*.md design/next-gen/ASSET_REQUESTS_V5_*.csv design/next-gen/ASSET_PROMPTS_V5_K.json "$P3/"
cp design/next-gen/ASSET_CHANGES_*.md "$P3/" 2>/dev/null || true
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md "$P3/ledger/"
cp docs/asset-requests/registry.csv docs/asset-requests/missing.csv "$P3/ledger/" 2>/dev/null || true
cp src/data/art-slots.json src/data/available-assets.json "$P3/ledger/"
cat > "$P3/README.md" <<TXT
# Part3 素材依頼 V5・素材台帳（$D）
1. **ASSET_REQUESTS_V5_P1_ONLY.csv** …… 先に作ってほしい P1 の40件（No.1〜40 の順に）
2. ASSET_REQUESTS_V5.md …… 全126件の要約（区分別の件数・P1一覧）
3. ASSET_REQUESTS_V5_{A,BC,DEFGHIJ,K}.csv …… 全126件の詳細（保存先・解像度・透過・正式原画・場面）
4. ASSET_CHANGES_*.md …… 改修で必要素材が変わった差分
5. ledger/ …… 素材台帳（art-slots.json＝全枠、available-assets.json＝置いてあるファイル、registry.csv / missing.csv）
画像の中に文字・数字・ロゴを入れないでください。正式原画（Part2）は上書きしないでください。
TXT

# ---- Part4: latest screens + UI improvement targets
cp artifacts/screenshots/nextgen/pc_*.png "$P4/latest_pc/"; cp artifacts/screenshots/nextgen/ipad_*.png "$P4/latest_ipad/"
# keep Part4 under 30MB: store the screens as 256-color PNGs (same size in pixels, smaller files)
python3 - "$P4/latest_pc" "$P4/latest_ipad" <<'PY'
import sys, os
from PIL import Image
for d in sys.argv[1:]:
    for f in os.listdir(d):
        if f.endswith('.png'):
            p = os.path.join(d, f); im = Image.open(p).convert('RGB')
            im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
PY
for f in 03_home_interior_letter 59_worldmap 56_shop 34_project_stage1_plan 37_project_stage2_plan 39_project_stage3_plan 13_stage2_aquavalley_explore 14_stage3_voltmountain_explore 43_stage2_aquavalley_after 44_stage3_voltmountain_after; do
  [ -f "artifacts/screenshots/handoff/$f.png" ] && cp "artifacts/screenshots/handoff/$f.png" "$P4/ui_targets/" || true
done
for f in 07_repair 12_encounter; do [ -f "artifacts/screenshots/$f.png" ] && cp "artifacts/screenshots/$f.png" "$P4/ui_targets/minigame_$f.png" || true; done
cp design/next-gen/UI_QUALITY_REVIEW.md "$P4/"
cp design/next-gen/UI_IMPROVEMENT_TARGETS.md "$P4/" 2>/dev/null || true
printf '# Part4 最新画面・UI改善対象（%s）\n- latest_pc/ latest_ipad/ …… 最新ビルドの画面（PC 1280×720／iPad相当 1024×768。iPad実機ではない）\n- ui_targets/ …… AI感が強く、デザイン改善を依頼したい画面（主人公の家・ワールドマップ・ミニゲーム・作戦ボード・ショップ）\n- UI_IMPROVEMENT_TARGETS.md …… 画面ごとの問題と、ほしいデザイン\n- UI_QUALITY_REVIEW.md …… 画面点検の結果\n' "$D" > "$P4/README.md"

# ---- Part5: tests, balance, remaining issues
cp design/next-gen/GAME_REDESIGN_STATUS.md design/next-gen/SOL_DATA_OPTIONS.md "$P5/"
cp IMPLEMENTATION_STATUS.md "$P5/"
cp artifacts/test-logs/* "$P5/tests/" 2>/dev/null || true
cp design/next-gen/BALANCE_*.csv design/next-gen/BALANCE_*.md "$P5/balance/" 2>/dev/null || true
cp tests/unit/*.test.ts "$P5/tests/" 2>/dev/null || true
printf '# Part5 テスト・ゲームバランス・残課題（%s）\n- tests/ …… テスト結果ログと単体テストのソース\n- balance/ …… 相棒別の攻略可能性・成功プランの数\n- GAME_REDESIGN_STATUS.md …… 実装済み／未実装／未検証\n- SOL_DATA_OPTIONS.md …… 保留中の判断（データで予測する）\n' "$D" > "$P5/README.md"

for P in "$P1" "$P2" "$P3" "$P4" "$P5"; do (cd "$T" && zip -qr -9 "$OLDPWD/$OUT/$(basename "$P").zip" "$(basename "$P")"); done
rm -rf "$T"
ls -la "$OUT"
for f in "$OUT"/*.zip; do s=$(stat -c %s "$f"); [ "$s" -lt 31457280 ] || { echo "TOO BIG: $f"; exit 1; }; done
