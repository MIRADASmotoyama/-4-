#!/usr/bin/env python3
"""v7 (2026-12-13) asset intake from the three ChatGPT packs.

Usage: python3 -I scripts/intake-v7.py <Part1 dir> <Part3 dir> [--dry]
  Part1 = MIRAMON_v6_素材と教材_統合追加版 (bosses, NPC, backgrounds, maps, props, cards)
  Part3 = MIRAMON_最終追加_育成72ゲームと主人公の部屋 (hero room, bond props, backdrops)
  Part2 (原画マスター) is NOT imported: editing masters only, kept out of the build.

Rules: never overwrite an existing file under public/assets (official art stays as it is);
never enlarge (only shrink to the slot size); re-encode to WebP. Writes a ledger to
docs/v7/ASSET_ADOPTION.csv (one row per pack file: adopted / not adopted + reason).
"""
import csv, hashlib, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public', 'assets')
args = [a for a in sys.argv[1:] if not a.startswith('--')]
DRY = '--dry' in sys.argv
P1, P3 = args[0], args[1]
rows = []

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def put(src_rel, base, dst_rel, slot, use, max_wh=None, quality=86, trim=False, note=''):
    src = os.path.join(base, src_rel)
    dst = os.path.join(PUB, dst_rel)
    if not os.path.exists(src):
        rows.append([src_rel, slot, dst_rel, '不採用', 'パックにファイルがない', '', ''])
        return
    if os.path.exists(dst):
        rows.append([src_rel, slot, dst_rel, '不採用', '保存先に既存ファイルがある（上書きしない）', '', sha(src)[:16]])
        return
    im = Image.open(src)
    im.load()
    if trim and im.mode in ('RGBA', 'LA'):
        bb = im.getchannel('A').getbbox()
        if bb:
            im = im.crop(bb)
    w0, h0 = im.size
    if max_wh:
        mw, mh = max_wh
        r = min(mw / im.width, mh / im.height, 1.0)  # never enlarge
        if r < 1.0:
            im = im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS)
    if not DRY:
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im.save(dst, 'WEBP', quality=quality, method=6)
    rows.append([src_rel, slot, dst_rel, '採用', use + (f'（{note}）' if note else ''), f'{w0}x{h0}→{im.width}x{im.height}', sha(src)[:16]])

def skip(src_rel, reason):
    rows.append([src_rel, '', '', '不採用', reason, '', ''])

# ---- bosses (Part1, 1024 transparent) → existing v6 slots
for st, bid in [('s4', 'dusttide'), ('s5', 'stopgear'), ('s6', 'mistcall'), ('s7', 'stormguard'), ('s8', 'centralcore')]:
    put(f'assets/v6/bosses/{st}_boss.webp', P1, f'v6/bosses/{bid}.webp', f'v6.boss.{bid}', 'ボス戦・到着のボス立ち絵', (1024, 1024), 84)

# ---- residents (Part1, 384 bust) → existing v6.npc slots, matched by role/appearance (docs/v7/00_DESIGN_DECISIONS.md)
NPC = {
    'stage04': [('beach', 's4_03'), ('river', 's4_01'), ('harbor', 's4_04'), ('center', 's4_05'), ('plaza', 's4_02')],
    'stage05': [('orders', 's5_01'), ('assembly', 's5_02'), ('inspect', 's5_03'), ('packing', 's5_04'), ('shop', 's5_05')],
    'stage06': [('clinic', 's6_01'), ('port', 's6_03'), ('pharmacy', 's6_05'), ('homes', 's6_04'), ('school', 's6_02')],
    'stage07': [('office', 's7_01'), ('road', 's7_03'), ('homes', 's7_04'), ('shelter', 's7_05'), ('park', 's7_02')],
    'stage08': [('market', 's8_01'), ('water', 's8_02'), ('power', 's8_03'), ('tower', 's8_04'), ('street', 's8_05')],
}
for st, pairs in NPC.items():
    for spot, f in pairs:
        put(f'assets/v6/npc/{f}.webp', P1, f'v6/npc/{st}_{spot}.webp', f'v6.npc.{st}.{spot}', '調査・会話の住民の顔（上半身）', (384, 384), 88,
            note='384px（枠の 512px には拡大しない）')

# ---- backgrounds
for n, st in [(4, 'stage04'), (5, 'stage05'), (6, 'stage06')]:
    for k in ('before', 'after'):
        put(f'assets/v6/backgrounds/s{n}_{k}.webp', P1, f'v6/restore/{st}_{k}.webp', f'v6.recovery.{st}.{k}', '回復の前と後',
            (1280, 720), 84, note='元は約768×341のセルを拡大した候補。高精細版が必要（MISSING に残す）')
    put(f'assets/v6/backgrounds/s{n}_before.webp', P1, f'v6/bg/{st}.webp', f'v6.bg.{st}', '地域の画面の背景（回復前と同じ絵）',
        (1280, 720), 84, note='拡大した候補。高精細版が必要')
put('assets/v6/backgrounds/s7_disaster_preparedness_event.webp', P1, 'v6/restore/stage07_after.webp', 'v6.recovery.stage07.after', '回復後（防災の備えができた町）', (1280, 720), 84)
put('assets/v6/backgrounds/s8_innovation_city.webp', P1, 'v6/restore/stage08_after.webp', 'v6.recovery.stage08.after', '回復後（つながった町）', (1280, 720), 84)
put('assets/v6/backgrounds/ending_world.webp', P1, 'v6/bg/ending.webp', 'v6.ending.bg', 'エンディングの背景', (1280, 720), 84)
put('assets/v6/backgrounds/s4_port_rebuilt.webp', P1, 'v7/events/stage04_port.webp', 'v7.event.stage04', '第4地域のミラモンの話（よみがえった港）', (1280, 720), 84)
put('assets/v6/backgrounds/s8_green_future.webp', P1, 'v7/events/stage08_future.webp', 'v7.event.stage08', 'エンディング（100年後の町）', (1280, 720), 84)

# ---- small pieces (used at their own size)
for f in ['farm', 'water_plant', 'power_plant', 'factory_line', 'recycling_center', 'hospital', 'telecom', 'research', 'bank', 'warehouse', 'greenhouse', 'office']:
    put(f'assets/v6/facility_art/{f}.webp', P1, f'v7/facility/{f}.webp', f'v7.facility.{f}', '歩くマップの建物（原寸〜1.3倍まで）', None, 90)
for f in ['smart_farm', 'water_treatment', 'robots', 'recycle', 'medical', 'weather', 'port', 'future_transit']:
    put(f'assets/v6/technology_cards/{f}.webp', P1, f'v7/tech/{f}.webp', f'v7.tech.{f}', '日本の技術の紹介カード（小さい絵）', None, 90)
for f in ['s7_before', 's7_after', 's8_before', 's8_after']:
    put(f'assets/v6/scene_cards/{f}.webp', P1, f'v7/scene/{f}.webp', f'v7.scene.{f}', '回復のふり返りカード（小さい絵のまま）', None, 90)
for f in ['s4_arena', 's5_arena', 's6_arena', 's7_arena', 's8_arena', 'gold_arena']:
    skip(f'assets/v6/scene_cards/{f}.webp', '約250×160の小型候補。ボス戦の全画面背景には引き伸ばしになるため使わない（高精細版を依頼）')
for st in ['s4', 's5', 's6', 's7', 's8', 'gold']:
    skip(f'assets/v6/maps/{st}_ground.webp', '地面と道の図（機能用）。歩くマップは第1〜3と同じ描画で作り、配置だけ layouts を使った')
    skip(f'assets/v6/maps/{st}_objects.webp', '施設アイコンの合成レイヤー。施設は facility_art を個別に置いた')
    skip(f'assets/v6/maps/{st}_preview.webp', '確認用の画像')
skip('assets/v6/props/*.svg', '機能部品のベクター（25点）。ゲームの盤面はコードで描き、配管・地図などは育成ゲームの部品（Part3）を使ったため今回は未使用')

# ---- Part3: hero room, bond backdrops and props
put('assets/v6/home/hero_room.webp', P3, 'v7/home/hero_room.webp', 'v7.room.bg', '主人公の部屋（拠点）', (1672, 941), 88)
for f in sorted(os.listdir(os.path.join(P3, 'assets/v6/bond/backdrops'))):
    if f.endswith('.webp'):
        m = f[:-5]
        put(f'assets/v6/bond/backdrops/{f}', P3, f'v7/bond/backdrops/{m}.webp', f'v7.bond.backdrop.{m}', '専門ゲームの背景（盤面の後ろ）', (640, 480), 84)
pdir = os.path.join(P3, 'assets/v6/bond/props')
for grp in sorted(os.listdir(pdir)):
    for f in sorted(os.listdir(os.path.join(pdir, grp))):
        if f.endswith('.webp'):
            put(f'assets/v6/bond/props/{grp}/{f}', P3, f'v7/bond/props/{grp}/{f}', f'v7.bond.prop.{grp}.{f[:-5]}', '専門ゲームの部品', (256, 256), 86, trim=True)

out = os.path.join(ROOT, 'docs', 'v7', 'ASSET_ADOPTION.csv')
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w', encoding='utf-8-sig', newline='') as fh:
    w = csv.writer(fh)
    w.writerow(['パックのファイル', '枠ID', '保存先（public/assets/）', '採否', '用途・理由', 'サイズ', 'sha256（先頭16）'])
    w.writerows(rows)
ad = sum(1 for r in rows if r[3] == '採用')
print(f'{ad} adopted, {len(rows) - ad} not adopted → {out}' + (' (dry run)' if DRY else ''))
