#!/usr/bin/env bash
# Builds the two hand-off ZIPs (run after `npm run build` and the E2E screenshots):
#   artifacts/release/miramon-world-v1.0-dist.zip      — playable build (open with any static server)
#   artifacts/release/MIRAMON_for_ChatGPT_<date>.zip   — what ChatGPT needs next (< 30MB)
set -euo pipefail
cd "$(dirname "$0")/.."
D=$(date +%Y%m%d)
OUT=artifacts/release; mkdir -p "$OUT"; rm -f "$OUT"/*.zip "$OUT"/*_sheet.png
(cd dist && zip -qr "../$OUT/miramon-world-v1.0-dist.zip" .)
T=$(mktemp -d)
N="MIRAMON_for_ChatGPT_$D"
P1="$T/${N}_part1_docs"; P2="$T/${N}_part2_monsters"; P2B="$T/${N}_part2b_characters"; P2C="$T/${N}_part2c_adopted_chatgpt_assets"; P3A="$T/${N}_part3a_screens_story_boards"; P3B="$T/${N}_part3b_screens_projects_collection_ending"
mkdir -p "$P1"/{asset-requests,asset-import,game-data} "$P2/monsters" "$P2B"/{characters,walk_sprites,buildings,backgrounds,items} "$P2C"/{facilities,techs,board_cards} "$P3A" "$P3B"
# ---- part 1: documents (small text files)
cp ASSET_REQUESTS.md DESIGN_REQUESTS.md IMPLEMENTATION_STATUS.md CLAUDE.md "$P1/"
cp README.md "$P1/GAME_README.md"
cp docs/asset-requests/* "$P1/asset-requests/"
cp docs/asset-import/* "$P1/asset-import/"
cp src/data/monsters.json src/data/world.json src/data/stage01.json src/data/links.json "$P1/game-data/"
# ---- originals as PNG at their original size (WebP is not read reliably by ChatGPT)
python3 -I -c "
import sys, glob, os
from PIL import Image
p2, p2b, p2c = sys.argv[1], sys.argv[2], sys.argv[3]
plan = [('public/assets/monsters/*.webp', p2 + '/monsters')]
for f in glob.glob('public/assets/chars/*.webp'):
    plan.append((f, p2b + ('/walk_sprites' if os.path.basename(f).split('_')[0] in ('boy', 'girl') else '/characters')))
plan += [('public/assets/buildings/*.webp', p2b + '/buildings'), ('public/assets/bg/*', p2b + '/backgrounds'), ('public/assets/items/*.webp', p2b + '/items'),
         ('public/assets/facilities/*.webp', p2c + '/facilities'), ('public/assets/techs/*.webp', p2c + '/techs'), ('public/assets/cards/*.webp', p2c + '/board_cards')]
for pat, dst in plan:
    for f in sorted(glob.glob(pat)):
        im = Image.open(f); im.load()
        im.save(os.path.join(dst, os.path.splitext(os.path.basename(f))[0] + '.png'), 'PNG', optimize=True)
" "$P2" "$P2B" "$P2C"
cp design/source-art/monsters_sheet.png "$P2/"
cp design/source-art/characters_sheet.png design/source-art/places_sheet.png design/source-art/ui_icons_sheet.png "$P2B/"
cp artifacts/screenshots/handoff/06_miratown.png "$P2B/town_props_and_effects_reference.png"
# ---- part 3: every main screen, PNG as captured (scripts/capture-screens.cjs), split in two
for f in artifacts/screenshots/handoff/*.png; do n=$(basename "$f" | cut -c1-2); if [ "$n" -le 33 ]; then cp "$f" "$P3A/"; else cp "$f" "$P3B/"; fi; done
cat > "$P1/README.md" <<TXT
# MIRAMON WORLD → ChatGPT 引き継ぎ資料 part1（$D）
まずこれを読んでください。
- ASSET_REQUESTS.md …… 素材の一覧（反映済み・不足・取り込み結果の要約）
- asset-requests/production_plan.md …… 次に作る素材（グループ別、必須／追加、枚数・サイズ・保存先・画風・参考）
- asset-requests/registry.csv ・ registry.json …… 全素材枠（反映済み＋不足）：正式ファイル名・保存先・解像度・縦横比・透過・優先度・指示文
- asset-requests/missing.csv …… 不足分だけ（指示文つき）。asset-requests/<カテゴリ>.md は同じ内容の読みやすい版
- asset-requests/candidates_status.csv …… これまで ChatGPT が作った候補311枚（パック305＋進化6）の使用／未使用と割当先
- DESIGN_REQUESTS.md …… 画面デザインの依頼（寸法つき）
- IMPLEMENTATION_STATUS.md …… 現在の実装状況・テスト結果　／ CLAUDE.md …… 役割分担と開発ルール ／ GAME_README.md …… 遊び方
- asset-import/ …… 取り込み時の割当表・比較図　／ game-data/ …… 正式なゲームデータ（ミラモン名・能力・地域・ステージ数値）
画像の中には文字・数字・ロゴを入れないでください（UIはゲーム側で描画します）。
part2_monsters（ミラモン原画）、part2b_characters（主人公・NPC・歩行スプライト・建物・背景・アイテム・UIアイコン）、part2c（取り込み済みのカード・施設・技術の絵）、part3a/3b（全主要画面）も合わせて参照してください。
TXT
for P in "$P2" "$P2B" "$P2C" "$P3A" "$P3B"; do printf '# %s\npart1_docs の README.md を参照してください。\n' "$(basename "$P")" > "$P/README.md"; done
for P in "$P1" "$P2" "$P2B" "$P2C" "$P3A" "$P3B"; do (cd "$T" && zip -qr -9 "$OLDPWD/$OUT/$(basename "$P").zip" "$(basename "$P")"); done
rm -rf "$T"
ls -la "$OUT"
