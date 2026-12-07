#!/usr/bin/env python3
"""ChatGPT handoff ZIP for the 2026-12-03 education redesign (<30MB). Run from miramon-world/."""
import zipfile, json
from pathlib import Path
OUT = Path('artifacts/release/core-redesign/MIRAMON_EduRedesign_for_ChatGPT_20261203.zip')
OUT.parent.mkdir(parents=True, exist_ok=True)
D = Path('design/core-redesign')
items = []
def add(src, arc): items.append((Path(src), arc))
for f in ['CORE_DESIGN_V2.md','CORE_REDESIGN_IMPLEMENTATION_STATUS.md','MONSTER_ROLE_ACTION_MATRIX.csv','REAL_WORLD_DISCOVERY_DESIGN.md','COMPANY_CASES.json','COMPANY_SOURCE_VERIFICATION.csv','INQUIRY_BONUS_DESIGN.md','TEACHER_REVIEW_DESIGN.md','PROGRESSIVE_FEATURE_UNLOCKS.json','ASSET_REQUESTS_NEXT.md','ASSET_REQUESTS_NEXT.csv','WIREFRAMES_V2.md']:
    add(D/f, f'01_docs/{f}')
for f in ['roles.json','actions.json','applied-missions.json','inquiry-config.json','monsters.json','art-slots.json','available-assets.json']:
    add(Path('src/data')/f, f'02_game_data/{f}')
for f in sorted(Path('docs/asset-requests').glob('*.csv')): add(f, f'03_registry/{f.name}')
if Path('ASSET_REQUESTS.md').exists(): add('ASSET_REQUESTS.md', '03_registry/ASSET_REQUESTS.md')
for f in sorted(Path('public/assets/monsters').glob('*.webp')): add(f, f'04_official_monster_art_DO_NOT_OVERWRITE/{f.name}')
for f in sorted(Path('public/assets/facilities').glob('*.webp')): add(f, f'05_facilities_existing/{f.name}')
for f in sorted(Path('public/assets/bg').glob('*.webp')): add(f, f'06_backgrounds_existing/{f.name}')
for f in sorted(Path('artifacts/screenshots').glob('r[0-9][0-9]_*.png')): add(f, f'07_wireframe_screens_current/{f.name}')
readme = """MIRAMON WORLD 教育設計・企業連携・探究評価 — ChatGPT 向け引き継ぎ（2026-12-03）

01_docs   : 設計（CORE_DESIGN_V2）・実装状況・画像依頼（ASSET_REQUESTS_NEXT.md/.csv 45件）・文字のワイヤーフレーム
02_game_data : 正式なゲームデータ（役割・つなぐルール・応用ミッション・評価の設定・アートスロット）。画像内の文字より、こちらを優先
03_registry  : 既存の素材登録と不足一覧（missing.csv）
04_official_monster_art_DO_NOT_OVERWRITE : 正式原画（参考用。上書き・改変・名前の変更をしない）
05/06     : 再利用できる既存の施設・背景
07        : いまの試作画面（r01〜r10）。これを基準に清書してください

共通のお願い：画像に文字・ロゴを入れない。実在企業の写真・ロゴ・偽の企業写真はつくらない（使用許諾がないため）。人物は架空。
"""
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('00_README.txt', readme)
    for src, arc in items:
        if src.exists(): z.write(src, arc)
print(OUT, round(OUT.stat().st_size/1e6, 2), 'MB', len(items), 'files')
