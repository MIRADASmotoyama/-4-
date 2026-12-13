# Build design/v4-20261207/ASSET_ADOPTION.csv: one row per image in the 12/07 pack with the decision.
# Usage: python3 -I scripts/asset_adoption_csv.py <packAssetsDir> <publicDir> <out.csv>
import sys, os, csv
SRC, PUB, OUT = sys.argv[1:4]
stems = {}
for root, _, files in os.walk(os.path.join(PUB, 'assets')):
    for f in files:
        stems.setdefault(os.path.splitext(f)[0], []).append(os.path.relpath(os.path.join(root, f), PUB))
ADOPT = {'bosses': 'v4/bosses', 'additions/battle_bg': 'v4/battle_bg', 'additions/effects': 'v4/fx', 'additions/board': 'v4/board',
         'additions/investment': 'v4/invest', 'additions/company': 'v4/company', 'additions/items': 'v4/items',
         'additions/restoration': 'v4/restore', 'additions/icons': 'v4/icons', 'final/miralink/tech_scene': 'v4/link/scene', 'final/miralink/fx': 'v4/link/fx'}
WHERE = {'v4/bosses': 'ボス戦', 'v4/battle_bg': 'ボス戦の背景', 'v4/fx': 'ボス戦の演出', 'v4/board': '5つの問いのボード', 'v4/invest': '投資のれんしゅう・ふりかえり',
         'v4/company': 'ふりかえり（実在企業）', 'v4/items': '登録のみ（装備画面は既存アイコン）', 'v4/restore': 'ふりかえり（解決前・後）', 'v4/icons': '登録のみ（一部を画面で使用）',
         'v4/link/scene': '研究所のミラリンク説明・図鑑の技術詳細', 'v4/link/fx': 'ボス戦のミラリンク・カットイン'}
REF = {
    'final/miralink/tech': ('不採用', '平面の図解アイコンで既存の技術絵と画風が合わない。同じパックの tech_scene を採用'),
    'final/miralink/cutin': ('参考', '05_FINAL_INTEGRATION の指示どおり、カットインは今の進化形態の正式原画2体を動的に重ねる。静止カットインは代替見本'),
    'final/miralink/card': ('参考', '第2・3ボードへのミラリンク効果が未接続のため、カード表示は今回なし'),
    'latest': ('参考', '06_LATEST_ASSET_ADDENDUM：イベントCG候補・FX候補。今回は本編に組み込まず参考扱い'),
    'candidates': ('保留', '既存候補・要確認（manifest の区分どおり）'),
    'official': ('保護', '既存の正式原画。public/assets/monsters/ の同じ原画をそのまま使用（上書きなし）'),
}
rows = []
for root, _, files in os.walk(SRC):
    for f in sorted(files):
        if not f.lower().endswith(('.png', '.webp', '.jpg', '.svg')):
            continue
        rel = os.path.relpath(os.path.join(root, f), SRC).replace(os.sep, '/')
        d = os.path.dirname(rel)
        stem = os.path.splitext(f)[0]
        dec, dest, use, why = '', '', '', ''
        if d in ADOPT:
            dest = f'public/assets/{ADOPT[d]}/{stem}.webp'
            dec, use, why = '採用', WHERE[ADOPT[d]], 'webp に変換して新しいパスに追加（既存ファイルの上書きなし）'
            if d == 'final/miralink/tech_scene' and stem in ('cure-link', 'cure-logi', 'agri-seed', 'dro-gear', 'coin-tech'):
                dest += f' ; public/assets/techs/{stem}.webp'; use += '・図鑑の技術カード（絵がなかった5種）'
        else:
            key = next((k for k in REF if d == k or d.startswith(k + '/')), None)
            if key:
                dec, why = REF[key]
            elif d.startswith('final/'):
                hit = stems.get(stem) or stems.get(stem.replace('mon_', ''))
                if hit:
                    dec, dest, why = '既存を使用', hit[0], '同じ名前の素材が既に public/assets にあり、画面はそれを使用（今回のコピーは不要）'
                else:
                    dec, why = '参考', '今回の画面に使う場所がない／既存の表示で足りている（専門能力の小型サムネ・マーカー等）。次回の UI 改修候補'
            else:
                dec, why = '参考', '用途未定'
        rows.append([rel, d, dec, dest, use, why])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', newline='', encoding='utf-8-sig') as fh:
    w = csv.writer(fh)
    w.writerow(['pack_file', 'folder', 'decision', 'destination', 'used_in', 'reason'])
    w.writerows(rows)
from collections import Counter
print(len(rows), Counter(r[2] for r in rows))
