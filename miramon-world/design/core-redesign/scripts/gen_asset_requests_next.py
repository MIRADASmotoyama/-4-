#!/usr/bin/env python3
"""ASSET_REQUESTS_NEXT (2026-12-03): image requests for ChatGPT. Run from miramon-world/."""
import csv, json
from pathlib import Path
OUT = Path('design/core-redesign')
acts = json.load(open('src/data/actions.json'))['actions']
roles = {r['monsterId']: r for r in json.load(open('src/data/roles.json'))['roles']}
mons = {m['id']: m['name'] for m in json.load(open('src/data/monsters.json'))['monsters']}
F = ['id','category','filename','path','resolution','format','transparent','monster','referenceArt','screen','timing','workDepicted','variants','animation','existingReuse','priority','notes']
rows = []
def add(**k): rows.append({f: k.get(f, '') for f in F})
# A: monster working poses (one per monster, its fixed role)
for m, r in roles.items():
    work = sorted({a['work'] for a in acts if a['monsterId'] == m and not a['trap']})
    add(id=f'A-{m}', category='A ミラモンの作業ポーズ', filename=f'{m}_work.webp', path=f'public/assets/monsters/work/{m}_work.webp', resolution='768x768', format='webp', transparent='yes', monster=f'{m}（{mons[m]}・第1形態）',
        referenceArt=f'public/assets/monsters/{m}.webp（正式原画・上書き禁止）', screen='結果「ミラモンのはたらき」・現実世界への扉・図鑑の社会の攻略本', timing='実行結果／クリア後',
        workDepicted=f'{r["role"]}：' + ' / '.join(work[:3]), variants='第1形態のみ（第2・3形態は正式進化原画ができてから）', animation='上下ゆれ（CSS）で使用。1枚絵でOK', existingReuse='今は通常の立ち絵 MonImg で代用中', priority='P1', notes='名前・正式デザイン・配色を変えない。文字・ロゴなし')
# B: work effects
for i, (eid, desc) in enumerate([('water_flow', '水が水路を流れるエフェクト'), ('cold_sparkle', '冷気・雪の結晶'), ('crop_grow', '作物が伸びる芽'), ('truck_move', '配送トラックの移動'), ('power_spark', '電気の流れ・電球が点く'), ('repair_spark', '修理の火花・歯車'), ('signal_wave', '通信の電波'), ('scan_beam', 'ドローンの調査ビーム'), ('heal_glow', '衛生チェックの光')]):
    add(id=f'B-{eid}', category='B 作業エフェクト', filename=f'fx_{eid}.webp', path=f'public/assets/effects/fx_{eid}.webp', resolution='512x256', format='webp（またはPNGスプライト4コマ）', transparent='yes', referenceArt='docs/design/2026-11-30/02_delivery_center_sequence.png', screen='実行画面・結果', timing='実行中', workDepicted=desc, variants='1種', animation='4コマ横並びスプライト可（任意）', existingReuse='今は CSS とアイコンで代用', priority='P2')
# C: facilities for actions without own art
for fid, desc, scr in [('monitor', 'センサーで水道管を見張る監視所', '第2ステージ 見回り・センサー'), ('grid', 'スマートグリッドの制御室', '第3ステージ 省エネ・配分'), ('datahub', '農家・倉庫・市場の情報共有ハブ', '第1ステージ データで予測'), ('clinic', '水の衛生チェックをする検査室', '第2ステージ 浄水（キュアモン）')]:
    add(id=f'C-{fid}', category='C 施設', filename=f'{fid}.webp', path=f'public/assets/facilities/{fid}.webp', resolution='768x768', format='webp', transparent='yes', referenceArt='public/assets/facilities/purifier.webp ほか既存施設（同じ視点・画風）', screen=scr, timing='計画・実行・結果', workDepicted=desc, variants='通常／稼働中（明かり）2種', animation='なし', existingReuse='今は fac.pipe / fac.powerplant などで代用', priority='P2')
# D: board
add(id='D-guided-frame', category='D 課題解決ボード', filename='guided_question.webp', path='public/assets/ui/board/guided_question.webp', resolution='1200x160', format='webp', transparent='yes', screen='ボード フェーズ2「1問ずつ」', timing='第1ステージ', workDepicted='「A → ？ → C」の問題帯の背景（クリーム色パネル・黄色の空欄）', variants='1', animation='なし', existingReuse='今は CSS', priority='P3', notes='文字は画像に入れない（UI で表示）')
add(id='D-area-icons', category='D 課題解決ボード', filename='area_1-4.webp', path='public/assets/ui/board/area_{1..4}.webp', resolution='128x128 ×4', format='webp', transparent='yes', screen='ボード左のステップ', workDepicted='4エリア（状況／課題／必要な仕事と役割／実行）のアイコン', variants='4', priority='P3')
# E: results
add(id='E-ifnot', category='E 結果画面', filename='ifnot_empty_slot.webp', path='public/assets/ui/result/ifnot_empty_slot.webp', resolution='256x256', format='webp', transparent='yes', screen='結果「いなかったら？」', workDepicted='ミラモンがいない空の持ち場（点線の影・？マーク）', variants='1', existingReuse='今は立ち絵を半透明グレーで代用', priority='P2')
# F: real world discovery
add(id='F-door', category='F 現実世界への扉', filename='real_world_door.webp', path='public/assets/ui/discovery/real_world_door.webp', resolution='1280x400', format='webp', transparent='no', screen='現実世界への扉 1ページ目・クリア報酬画面', timing='ステージクリア後', workDepicted='ゲームの世界から現実の街へつながる扉（ミラモンたちがのぞきこむ）', variants='1', priority='P1', notes='実在の企業・ロゴ・看板は描かない')
for pid, desc in [('water', '水道の仕事（浄水場で働く人・水道管を直す人）'), ('health', '保健所・医療の仕事（水質検査・看護師）'), ('disaster', '防災・消防の仕事（防災無線・見回り）'), ('power', '電気をつくる・送る仕事（発電所・送電線の点検）'), ('farming', '農家の仕事（畑で収穫）'), ('irrigation', '用水路・ため池を管理する仕事')]:
    add(id=f'F-job-{pid}', category='F 現実世界への扉（仕事の種類）', filename=f'job_{pid}.webp', path=f'public/assets/ui/discovery/job_{pid}.webp', resolution='640x400', format='webp', transparent='no', screen='現実世界への扉「会社・公共の仕事」「現実の仕事」・図鑑の企業タブ', timing='クリア後', workDepicted=desc, variants='1', priority='P2', notes='特定の団体名・制服のロゴを入れない。人物は架空。写真風にしない（セル塗り）')
add(id='F-company-cards', category='F 現実世界への扉（実在企業）', filename='（作成しない）', path='—', resolution='—', format='—', transparent='—', screen='会社カード', workDepicted='実在企業の写真・ロゴは使用許諾がないため作らない。関連ミラモンの正式原画で表す', priority='—', notes='偽の企業写真・ロゴの作成は禁止')
# G: applied mission
add(id='G-village', category='G 応用ミッション', filename='mission_mountain_village.webp', path='public/assets/bg/mission_mountain_village.webp', resolution='1280x720', format='webp', transparent='no', screen='応用ミッション「山の村へ、くすりを届けよう」', timing='第1ステージのクリア後', workDepicted='山おくの小さな村とせまい山道、暑い日差し', variants='通常／届いたあと（明るい）2種', priority='P2', existingReuse='今は fac.village で代用')
add(id='G-coolbox', category='G 応用ミッション', filename='item_cool_medicine_box.webp', path='public/assets/items/cool_medicine_box.webp', resolution='256x256', format='webp', transparent='yes', monster='friz・logi', screen='応用ミッション結果', workDepicted='冷やしたまま運ぶくすりの箱（雪の結晶マーク）', variants='1', priority='P3')
# H: inquiry & teacher
add(id='H-notebook', category='H じぶんの解決策', filename='inquiry_notebook.webp', path='public/assets/ui/inquiry/inquiry_notebook.webp', resolution='640x400', format='webp', transparent='yes', screen='じぶんの解決策', timing='第3ステージのクリア後', workDepicted='主人公とミラモンがノートにアイデアを書く', variants='1', priority='P3')
for i, label in enumerate(['みならい研究員', '研究員', '主任研究員', 'ミラモン博士の助手']):
    add(id=f'H-rank{i}', category='H 研究ポイントの称号', filename=f'rp_rank_{i}.webp', path=f'public/assets/ui/inquiry/rp_rank_{i}.webp', resolution='256x256', format='webp', transparent='yes', screen='じぶんの解決策・冒険ノート', workDepicted=f'称号バッジ「{label}」（文字なし、星やリボンの数で段階を表す）', variants='1', priority='P3')
# I: zukan
add(id='I-guidebook', category='I 図鑑「社会の攻略本」', filename='society_guidebook.webp', path='public/assets/ui/zukan/society_guidebook.webp', resolution='512x384', format='webp', transparent='yes', screen='図鑑 社会の攻略本', workDepicted='ミラモンの仕事が描かれた本（表紙）', variants='1', priority='P3')
add(id='I-role-icons', category='I 図鑑「社会の攻略本」', filename='role_<monsterId>.webp ×12', path='public/assets/ui/roles/role_<monsterId>.webp', resolution='128x128 ×12', format='webp', transparent='yes', monster='12体', screen='図鑑・ボードの候補ミラモン・結果', workDepicted='12の専門の役割アイコン（' + '、'.join(r['role'] for r in roles.values()) + '）', variants='12', priority='P2')
with open(OUT/'ASSET_REQUESTS_NEXT.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=F); w.writeheader(); w.writerows(rows)
md = ['# ASSET_REQUESTS_NEXT（2026-12-03）— ChatGPT への画像依頼', '', '- 全件の詳細（ID・ファイル名・保存先・解像度・形式・透過・ミラモン・参考原画・画面・タイミング・描く仕事・バリエーション・アニメーション・既存素材の再利用・優先度）は `ASSET_REQUESTS_NEXT.csv` を見てください。',
      '- 共通：MIRAMON WORLD の画風（紺 #1d2b53 の輪郭・セル塗り・明るい色）。**画像に文字・ロゴを入れない**。正式原画（`public/assets/monsters/*.webp`）は上書きしない。',
      '- **実在企業の写真・ロゴ・偽の企業写真はつくらない**（使用許諾がないため）。人物は架空で、特定の団体名・制服ロゴは入れない。',
      '- 新しい UI は今、既存のアートスロット（施設・ミラモン立ち絵）とアイコンで動いています。画像が届いたら `scripts/build-art-slots.mjs` に枠を登録して差し替えます。', '',
      '| ID | 区分 | 保存先 | 解像度 | 透過 | 描くもの | 優先度 |', '|---|---|---|---|---|---|---|']
for r in rows: md.append(f"| {r['id']} | {r['category']} | `{r['path']}` | {r['resolution']} | {r['transparent']} | {r['workDepicted'][:60]} | {r['priority']} |")
md += ['', '## ワイヤーフレーム（文字版）', '`design/core-redesign/WIREFRAMES_V2.md` を参照（現実世界への扉・じぶんの解決策・講師ツール）。実際の画面のスクリーンショットは `artifacts/screenshots/r01〜r10_*.png`。']
(OUT/'ASSET_REQUESTS_NEXT.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
print(len(rows), 'requests')
