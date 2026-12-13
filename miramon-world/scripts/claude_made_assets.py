# 2026-12-07: list every in-game image Claude made (Canva AI in the 11/29-30 sessions, or drawn in code), so ChatGPT can
# remake them in the official MIRAMON style. Writes design/v4-20261207/CLAUDE_MADE_ASSETS.md and .csv.
# Usage: python3 -I scripts/claude_made_assets.py   (run from miramon-world/)
import csv, os
from PIL import Image

OUT = 'design/v4-20261207'
STYLE = 'MIRAMON WORLD の正式画風（紺 #1d2b53 の太い輪郭・セル塗り・青空/クリーム/黄色基調・明るい子ども向け冒険RPG）。文字・ロゴなし。'

def size(p):
    f = os.path.join('public', p)
    if not os.path.exists(f):
        return '-'
    w, h = Image.open(f).size
    return f'{w}x{h}'

rows = []
def add(group, path, made_by, use, request, prompt, transparent='', note=''):
    rows.append({'group': group, 'path': path, 'current_size': size(path) if path.startswith('assets/') else '-', 'made_by': made_by,
                 'used_in': use, 'request': request, 'transparent': transparent, 'chatgpt_prompt': prompt, 'note': note})

CANVA = 'Claude（Canva AI 生成＋背景除去 rembg）2026-11-29/30'
# ---------------------------------------------------------------- A. Claude が Canva で作った画像（いまも使用中）
add('A 画像', 'assets/bg/title.jpg', CANVA, 'タイトル画面の背景', '作り直し推奨（優先A）',
    f'タイトル背景 1920x1080：青空と山、ミラタウンの町並み、手前に草原と小道。中央左にロゴを置く余白、右下にボタンの余白。キャラクターなし。{STYLE}')
for b, d in [('lab', 'ミラ博士の研究所（白いドームとアンテナ）'), ('shop', 'ミラマート（青い屋根の小さなお店）'), ('house', '主人公の家（赤い屋根の2階建て）'),
             ('delivery', '配送センター（トラックの搬入口がある倉庫）'), ('farm', '畑と納屋（グリーンランドの農場）'), ('gate', 'ワールドゲート（石のアーチと光る渦）')]:
    add('A 画像', f'assets/buildings/{b}.webp', CANVA, 'マップの建物（町・グリーンランド）', '作り直し推奨（優先A）',
        f'{d}。斜め上から見た 3/4 見下ろし（RPG マップ用）、背景透過 PNG、正面に入口。{STYLE}', '透過')
for c, d in [('hero_boy', '主人公（男の子）：茶色の髪、赤いジャケット、リュック'), ('hero_girl', '主人公（女の子）：同じ服装の女の子版')]:
    add('A 画像', f'assets/chars/{c}.webp', CANVA, 'アバター選択・会話・ボス戦', '作り直し推奨（優先A）',
        f'{d}。全身立ち絵・正面やや斜め、背景透過。髪色・ジャケット色の差し替え用に、色ちがい（茶/黒/金の髪 × 赤/青/緑のジャケット）も同じポーズで。{STYLE}', '透過')
for c in ['boy', 'girl']:
    for v, d in [('front', '正面'), ('back', '後ろ向き'), ('side', '横向き（右）')]:
        add('A 画像', f'assets/chars/{c}_{v}.webp', CANVA, 'マップ上を歩く主人公', '作り直し推奨（優先A）',
            f'主人公（{"男の子" if c == "boy" else "女の子"}）のマップ用ちびキャラ {d}、2頭身、背景透過。可能なら歩きアニメ4コマ（左足・立ち・右足・立ち）×4方向のシート。{STYLE}', '透過')
add('A 画像', 'assets/chars/dr_mira.webp', CANVA, 'ミラ博士（案内・解説・投資の説明）', '作り直し推奨（優先A）',
    f'ミラ博士：白衣・丸メガネ・白髪まじりのやさしい科学者。全身立ち絵、背景透過。表情差分（ふつう・笑顔・考え中・おどろき）。{STYLE}', '透過')
NPC = {'assistant': '研究所の助手（若い女性・白衣）', 'clerk': '配送センターの係員（帽子・制服）', 'courier': '配達員（自転車便の制服）', 'driver': 'トラック運転手（キャップ）',
       'farmer': '農家のおじさん（麦わら帽子）', 'farmerw': '農家のおばさん（ほおかむり）', 'grandma': 'おばあちゃん（買い物かご）', 'manager': '農場の管理者（ベスト・クリップボード）',
       'mother': 'お母さん（エプロン）', 'researcher': '研究者（双眼鏡・リュック）', 'seller': '市場の売り手（緑のエプロン）'}
for k, d in NPC.items():
    add('A 画像', f'assets/chars/npc_{k}.webp', CANVA, '会話・聞き込み・ボードの関係者', '作り直し推奨（優先B）',
        f'{d}。全身立ち絵、背景透過。住民らしい親しみやすい表情。{STYLE}', '透過')
for m, n in [('tech', 'テックモン'), ('agri', 'アグリモン'), ('ener', 'エネルモン'), ('logi', 'ロジモン'), ('aqua', 'アクアモン'), ('seed', 'シードモン'), ('dro', 'ドロモン'),
             ('friz', 'フリズモン'), ('gear', 'ギアモン'), ('coin', 'コインモン'), ('cure', 'キュアモン'), ('link', 'リンクモン')]:
    add('B 正式原画（作り直さない）', f'assets/monsters/{m}.webp', CANVA + '／その後ユーザーが正式原画として承認', f'{n}（第1形態）すべての画面', '作り直さない（正式原画を維持）',
        '（作り直し不要。新しい絵を作るときの「参考の原画」として使う）', '透過', '12/07 指示「既存の正式なミラモン原画と基本デザインを維持」。差しかえはユーザーが決めた場合のみ')

# ---------------------------------------------------------------- C. コードで描いている絵（画像ファイルなし）
PROC = [
    ('木（丸い木・松・実のなる木・花の木）', 'src/game/paint.ts paintTree', 'マップの飾り', '4種の木、背景透過、真上ではなく斜め見下ろし'),
    ('しげみ・花畑・岩・柵・街灯・看板', 'src/game/paint.ts paintBush/paintFlowerPatch/paintRock/paintFence/paintLamp/paintSign', 'マップの飾り', '各1枚ずつ、背景透過'),
    ('木箱・野菜の箱（トマト/キャベツ/にんじん/空）・宝箱', 'src/game/paint.ts paintCrate/paintVegCrate/paintChest', 'マップ・配送ミニゲーム', '各1枚、背景透過'),
    ('噴水・テント・トラック・小屋・工事現場・ベンチ・風車・太陽光パネル', 'src/game/paint.ts', 'マップの建物・乗り物', '各1枚、背景透過'),
    ('洞くつ（水晶・氷）・水晶', 'src/game/paint.ts paintCave/paintCrystal', 'グリーンランドの仲間集めの場所', '入口2種＋水晶、背景透過'),
    ('地面（草・砂漠・雪・道・広場・畑・水路）', 'src/game/paint.ts paintGrass/paintDesert/paintSnow/paintPath/paintPlaza/paintRect/paintChannel', 'マップの地面', '256x256 のつながるタイル（シームレス）'),
    ('研究所の部屋（ドーム・モニター・机）', 'src/styles/screens.css .lab-room', '相棒選び・加入クイズ・研究所の背景', '1920x1080 の室内背景（中央にカプセル4つを置く余白）'),
    ('自分の家の部屋', 'src/styles/screens.css', '手紙・家の場面', '1920x1080 の子ども部屋の背景'),
    ('ワールドマップの島と海', 'src/ui/screens/WorldMapScreen.tsx（SVG）', 'ワールドマップ', '1600x1000 の島の地図（地域の位置に目印を置く余白、文字なし）'),
    ('UI アイコン約50種', 'src/ui/components/Icon.tsx（SVG）', 'ボタン・メニュー全体', '同じ線の太さのアイコンセット（必要なら。今の SVG でも使える）'),
    ('タイトルロゴ', 'src/ui/components/common.tsx Logo（SVG）', 'タイトル画面', 'ロゴ「MIRAMON WORLD／ミラモンワールド」透過 PNG（文字を含むのでロゴのみ例外）'),
]
for name, src, use, req in PROC:
    add('C コードで描いた絵', src, 'Claude（コードで描画）', use, '作り直し推奨（優先B）', f'{name}：{req}。{STYLE}', '透過' if 'タイル' not in req and '背景' not in req else '')

# ---------------------------------------------------------------- D. 今回の差し込み枠（元素材の取得待ち）
for sid, d in [('tt.navigator', 'タイムトラベル案内役'), ('tt.era1', '時代1 ミラタウンができたころ'), ('tt.era2', '時代2 大かんばつの年'), ('tt.era3', '時代3 ロボットブーム'), ('tt.era4', '時代4 つながる時代'), ('tt.company', '企業紹介：昔と今をくらべる場面')]:
    add('D 今回の新しい枠', f'assets/tt/{sid.split(".")[1]}.webp', '（未作成：今は既存素材を代わりに表示）', '事前学習（タイムトラベル）・企業紹介', 'タイムトラベラー投資家の元の絵を優先。無ければ ChatGPT で作成',
        f'{d}（詳細は ASSET_REQUESTS.md の {sid}）。{STYLE}', '透過' if sid == 'tt.navigator' else '')

with open(f'{OUT}/CLAUDE_MADE_ASSETS.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)

g = {}
for r in rows:
    g.setdefault(r['group'], []).append(r)
md = ['# Claude が作った素材の一覧（ChatGPT で作り直す用）2026-12-07', '',
      'ゲームの中で **Claude が作った絵**（11/29〜30 に Canva AI で生成したもの、またはコードで描いているもの）の一覧です。',
      'ChatGPT で正式な画風に作り直してもらい、同じパスのファイル名で戻してもらえば差しかえます（`public/assets/` の上書きは、ユーザーの許可を得てから行います）。',
      '', '- 全件の表（プロンプトつき）：`CLAUDE_MADE_ASSETS.csv`',
      '- **B（ミラモン第1形態12体）は正式原画として承認済みなので作り直しません。** 新しい絵を作るときの参考原画として使ってください。',
      '- 12/04・12/07 の ChatGPT パックの素材（`public/assets/v4/`、`regions/`、`cards/`、`facilities/`、`techs/`、第2・第3形態など）は対象外です。', '']
for grp, rs in g.items():
    md.append(f'## {grp}（{len(rs)}件）')
    md.append('')
    md.append('| ファイル（または描画場所） | 今のサイズ | 使う画面 | 依頼 | ChatGPT へのお願い |')
    md.append('|---|---|---|---|---|')
    for r in rs:
        md.append(f"| `{r['path']}` | {r['current_size']} | {r['used_in']} | {r['request']} | {r['chatgpt_prompt'].replace('|', '／')} |")
    md.append('')
md += ['## ChatGPT へのお願い（共通）', '',
       '- 画風は今のミラモン正式原画（`public/assets/monsters/*.webp`）とタイトル見本 `docs/references/01_title_preferred.jpg` に合わせる。',
       '- 1枚に1つの絵（複数の絵を1枚にまとめない）。キャラクター・建物は背景透過 PNG。文字・ロゴ・実在企業のマークは入れない。',
       '- ファイル名は表の「ファイル」と同じ名前で返す（例：`assets/buildings/lab.webp` → `lab.png` でも可。こちらで webp に変換）。',
       '- 主人公の歩きアニメや方向別のちびキャラは、可能なら4方向×4コマのシートで。']
open(f'{OUT}/CLAUDE_MADE_ASSETS.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print(len(rows), 'rows', {k: len(v) for k, v in g.items()})
