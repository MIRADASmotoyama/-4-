#!/usr/bin/env python3
"""ChatGPT handoff ZIPs Part1–5 (開発統合・次期実装指示 2026-12-04), each < 30MB. Run from miramon-world/:
python3 -I design/integration-20261204/make_zips.py"""
import io, json, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd()
OUT = ROOT / 'artifacts/release/integration-20261204'
OUT.mkdir(parents=True, exist_ok=True)
I = Path('design/integration-20261204'); C = Path('design/core-redesign'); DATA = Path('src/data')
COMMON = ('共通のお願い：既存の正式原画を上書き・改変・改名しない。画像に文字・ロゴを入れない。実在企業の写真・ロゴはつくらない。'
          '画像内の数字や文章より、正式なゲームデータ（src/data）を優先する。前回（20261203）と同じ素材は作り直さない。\n')

def jpg(src, q=82):
    im = Image.open(src).convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True); return b.getvalue()

def font(n):
    for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc']:
        if Path(f).exists(): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

def contact_sheet(files, title, cols=8, cell=180):
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cell, rows * (cell + 26) + 40), (250, 248, 240))
    d = ImageDraw.Draw(sheet); d.text((8, 8), title, fill=(29, 43, 83), font=font(20))
    for i, (label, p) in enumerate(files):
        x, y = (i % cols) * cell, 40 + (i // cols) * (cell + 26)
        try:
            im = Image.open(ROOT / p).convert('RGBA'); im.thumbnail((cell - 12, cell - 12))
            bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
            sheet.paste(bg.convert('RGB'), (x + (cell - im.width) // 2, y + (cell - im.height) // 2))
        except Exception:
            d.text((x + 10, y + 60), '(読めない)', fill=(200, 0, 0), font=font(14))
        d.text((x + 4, y + cell + 2), label[:26], fill=(29, 43, 83), font=font(13))
    b = io.BytesIO(); sheet.save(b, 'JPEG', quality=85); return b.getvalue()

def make(name, readme, files, extra=()):
    path = OUT / name
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('00_README.txt', readme + '\n' + COMMON)
        for src, arc in files:
            if Path(src).exists(): z.write(src, arc)
            else: print('  missing (skipped):', src)
        for arc, data in extra: z.writestr(arc, data)
    mb = path.stat().st_size / 1e6
    assert mb < 30, f'{name} is {mb:.1f}MB'
    print(f'{name}: {mb:.2f} MB')

# ---- Part1: latest status and design
p1 = [(I / f, f'01_status/{f}') for f in ['STATUS_20261204.md', 'ASSET_PACK_INTAKE.md']]
p1 += [(C / f, f'02_design/{f}') for f in ['CORE_DESIGN_V2.md', 'CORE_REDESIGN_IMPLEMENTATION_STATUS.md', 'WIREFRAMES_V2.md', 'REAL_WORLD_DISCOVERY_DESIGN.md', 'TEACHER_REVIEW_DESIGN.md', 'INQUIRY_BONUS_DESIGN.md', 'MONSTER_ROLE_ACTION_MATRIX.csv', 'COMPANY_SOURCE_VERIFICATION.csv']]
p1 += [(DATA / f, f'03_game_data/{f}') for f in ['roles.json', 'actions.json', 'work-scenes.json', 'company-cases.json', 'applied-missions.json', 'inquiry-config.json', 'feature-unlocks.json', 'monsters.json']]
p1 += [(Path(f), f'04_project/{f}') for f in ['IMPLEMENTATION_STATUS.md', 'CLAUDE.md', 'README.md']]
make('MIRAMON_Integration_Part1_status_design_20261204.zip',
     'Part1：最新の実装状況と設計（2026-12-04）\n01_status：今回の状況（実装済み／一部／未実装／未検証／素材不足／設計判断が必要）と、素材パックの受け入れ手順\n02_design：設計書（前回からの継続）\n03_game_data：正式なゲームデータ（work-scenes.json が今回の新規＝ミラモンの仕事シーン 12体×3）\n04_project：開発ルール・全体の実装記録\n'
     '今回の変更点：8段階の冒険の道のり（ボード・報酬・扉）／仕事シーンと作業ポーズの差し込み枠（48枠）／A〜I の画像依頼一覧\n'
     '重要：Work Roles・Expansion・Volt Facilities・HQ Work の4パックは、開発環境に届いていません（採用ゼロ）。\n', p1)

# ---- Part2: official monster art and evolution art
p2 = [(f, f'01_official_monsters_DO_NOT_OVERWRITE/{f.name}') for f in sorted(Path('public/assets/monsters').glob('*.webp'))]
p2 += [(f, f'02_source_art_reference/{f.name}') for f in sorted(Path('design/source-art').glob('*')) if f.is_file()]
evo = json.loads((DATA / 'art-slots.json').read_text())['slots']
have = set(json.loads((DATA / 'available-assets.json').read_text()))
evo_rows = '\n'.join(f"{s['id']},{s['name']},{'あり（正式）' if s['file'] in have else 'なし（依頼中）'},public/{s['file']}" for s in evo if s['category'] == 'monster-evolution')
make('MIRAMON_Integration_Part2_official_monster_evolution_art_20261204.zip',
     'Part2：ミラモンの正式原画と進化形態\n01：正式原画（ゲームで使用中。参照専用。上書き・改変・改名しない）\n02：原画の元シート\nevolution_status.csv：進化形態ごとの有無（なしのものは Part3 の H に依頼あり）\n'
     '仕事シーン・作業ポーズは、この正式原画と顔・配色・体の比率を必ずそろえてください。\n', p2,
     [('evolution_status.csv', '﻿slot,名前,状態,保存先\n' + evo_rows + '\n')])

# ---- Part3: asset registry + request list
p3 = [(f, f'01_requests_A_to_I/{f.name}') for f in sorted(I.glob('ASSET_*_V3*')) if f.is_file()]
p3 += [(I / 'ASSET_PACK_INTAKE.md', '01_requests_A_to_I/ASSET_PACK_INTAKE.md')]
p3 += [(DATA / f, f'02_registry/{f}') for f in ['art-slots.json', 'available-assets.json', 'work-scenes.json']]
p3 += [(Path('ASSET_REQUESTS.md'), '02_registry/ASSET_REQUESTS.md'), (Path('scripts/build-art-slots.mjs'), '02_registry/build-art-slots.mjs')]
p3 += [(f, f'03_registry_details/{f.name}') for f in sorted(Path('docs/asset-requests').glob('*')) if f.is_file()]
make('MIRAMON_Integration_Part3_registry_requests_20261204.zip',
     'Part3：素材の登録（アートスロット）と依頼一覧\n01：今回の依頼 A〜I（124件。区分・素材ID・ファイル名・保存先・使用画面・解像度・背景透過・正式原画・描いてほしい場面・優先度・既存との差分）\n'
     '   ASSET_PROMPTS_V3_*.json は英語の生成指示（[STYLE] は同じファイルの STYLE に置きかえ）\n02：登録の全体（art-slots.json が正。282枠）\n03：既存の依頼の詳細（A〜I 以外：表情差分・ミニゲーム部品など）\n'
     '保存先のファイル名で納品してもらえれば、ゲームは自動で正式画像に切り替わります。\n', p3)

# ---- Part4: current game screenshots (JPEG to stay small)
shots = sorted(Path('artifacts/screenshots').glob('*.png')) + sorted(Path('artifacts/screenshots/after').glob('*.png'))
extra4 = [(f"{'02_flow_after/' if f.parent.name == 'after' else '01_current/'}{f.stem}.jpg", jpg(f)) for f in shots]
make('MIRAMON_Integration_Part4_screenshots_20261204.zip',
     'Part4：いまのゲーム画面（2026-12-04 の E2E で撮影。JPEG に変換）\n01_current：各画面。r01〜r13 が教育設計の新しい画面（r11〜r13 は今回の「冒険の道のり」8段階）\n02_flow_after：第1〜第3ステージとエンディングの流れ\n'
     '「イラスト準備中」の枠は、Part3 の依頼の画像が入る場所です。\n', [], extra4)

# ---- Part5: adopted vs missing
adopted = [s for s in evo if s['file'] in have]
groups = {}
for s in adopted: groups.setdefault(s['category'], []).append((s['id'], 'public/' + s['file']))
extra5 = []
for cat, fl in groups.items():
    for k in range(0, len(fl), 48): extra5.append((f'02_adopted_contact_sheets/{cat}_{k // 48 + 1}.jpg', contact_sheet(fl[k:k + 48], f'adopted (in game): {cat} - {len(fl)} files')))
p5 = [(I / f, f'01_lists/{f}') for f in ['ADOPTED_ASSETS_V3.csv', 'ASSET_COVERAGE_V3.json', 'ASSET_REQUESTS_V3.md']]
p5 += [(Path('docs/asset-requests/missing.csv'), '01_lists/missing_all.csv')]
make('MIRAMON_Integration_Part5_adopted_vs_missing_20261204.zip',
     'Part5：採用済みの素材と不足している素材\n01_lists：採用済み 118点（ADOPTED_ASSETS_V3.csv）／不足の全体（missing_all.csv）／A〜I の不足の要約\n02_adopted_contact_sheets：採用済みの画像の一覧（サムネイル。同じものを作り直さないための確認用）\n'
     '素材パック4つ（Work Roles 59・Expansion 61・Volt Facilities・HQ Work）は未受領のため、採用済みに含まれていません。\n', p5, extra5)
