# ASSET_REQUESTS_V3 — 次に必要な画像（A〜I）

生成：`node scripts/gen-asset-requests-v3.mjs`（アートスロット登録から自動生成）。全項目は `ASSET_REQUESTS_V3_{A,BC,DEFGHI}.csv`、英語の生成指示は `ASSET_PROMPTS_V3_*.json`（[STYLE] は同じファイルの STYLE に置きかえる）。

- 正式原画（public/assets/monsters/*.webp など）は**上書きしない**。新しい画像は「保存先」の新しいファイル名で置く。
- 画像に文字・ロゴを入れない。実在企業のロゴ・写真はつくらない。
- 置いたら `npm run assets:scan` で自動的に正式画像へ切り替わる（「状態」がスロット登録済みのもの）。

| 区分 | 件数 | P1 | P2 | P3 |
|---|---|---|---|---|
| A ミラモン12体の仕事・活躍シーン | 36 | 9 | 13 | 14 |
| B 作業用スプライト | 26 | 1 | 13 | 12 |
| C 施設・設備 | 8 | 6 | 0 | 2 |
| D 課題解決前後の比較 | 6 | 2 | 4 | 0 |
| E ミラリンク・技術 | 3 | 3 | 0 | 0 |
| F 室内背景 | 4 | 3 | 1 | 0 |
| G ステージ背景 | 13 | 7 | 0 | 6 |
| H 進化形態 | 13 | 0 | 13 | 0 |
| I ゲーム演出 | 15 | 1 | 14 | 0 |
| 合計 | 124 | 32 | 58 | 34 |

## A の考え方（12体×3場面）
- 「stageXX」＝ゲームで実際に行う行動（actions.json の行動と1対1）。結果「ミラモンのはたらき」・現実世界への扉 p2・図鑑に出る。
- 「mission」＝応用ミッションの結果、「zukan」＝図鑑の代表シーン。ゲームに出る場面が少ないミラモンは、図鑑用で3場面にそろえた。
- アグリモン（グリーンランド）は HQ Work Pack の高品質な収穫シーンが届けば、それを第一候補にする（未受領）。

## P1（先に必要）
| 素材ID | 保存先 | 解像度 | 透過 | 場面 |
|---|---|---|---|---|
| work.aqua.stage01 | public/assets/work/aqua_stage01.webp | 1200x900 | no | 水源から水路へ水を送り、畑まで届けている（水しぶき・流れる水路・遠くに畑） |
| work.agri.stage01 | public/assets/work/agri_stage01.webp | 1200x900 | no | 畑で作物の世話をして、たくさん収穫している（HQ Work Pack の高品質収穫シーンの採用候補） |
| work.seed.stage01 | public/assets/work/seed_stage01.webp | 1200x900 | no | 少ない水でも育つ苗を、畑に植えて育てている |
| work.tech.stage01 | public/assets/work/tech_stage01.webp | 1200x900 | no | タブレットで畑のデータを見て、自動の農業機械を動かしている |
| work.dro.stage01 | public/assets/work/dro_stage01.webp | 1200x900 | no | 空から畑を見回り、水やりが必要な場所を見つけている |
| work.friz.stage01 | public/assets/work/friz_stage01.webp | 1200x900 | no | 倉庫を冷やして、野菜を新鮮なまま守っている（冷気・霜） |
| work.ener.stage01 | public/assets/work/ener_stage01.webp | 1200x900 | no | 倉庫の冷蔵庫に電気を送っている（サポート役） |
| work.logi.stage01 | public/assets/work/logi_stage01.webp | 1200x900 | no | 配送ルートの地図を見ながら、トラックで市場へ野菜を運んでいる |
| work.link.stage01 | public/assets/work/link_stage01.webp | 1200x900 | no | 農家・倉庫・市場を通信でつなぎ、情報を共有している（サポート役） |
| sprite.npc.chibi | public/assets/sprites/npc_<id>_chibi.webp | 各 360px高 | yes | 現在は全身画像を縮小しており主人公（2.5頭身）と頭身が合わない／正面立ち・2.5頭身・主人公スプライトと同じ縮尺 |
| fac.powerplant | public/assets/facilities/powerplant.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.solar | public/assets/facilities/solar.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.hydro | public/assets/facilities/hydro.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.wind | public/assets/facilities/wind.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.battery | public/assets/facilities/battery.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.town | public/assets/facilities/town.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| bg.greenland.before | public/assets/bg/greenland_before.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.greenland.after | public/assets/bg/greenland_after.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.miralink | public/assets/bg/miralink.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| tech.cure-link | public/assets/techs/cure-link.webp | 512x384 | no | 技術カードと発見演出の絵 |
| tech.cure-logi | public/assets/techs/cure-logi.webp | 512x384 | no | 技術カードと発見演出の絵 |
| bg.home | public/assets/bg/home.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.lab | public/assets/bg/lab.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.delivery.inside | public/assets/bg/delivery_inside.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.worldmap | public/assets/bg/worldmap.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| region.prologue | public/assets/regions/prologue.webp | 768x432 | no | 地域を選んだときの紹介イラスト |
| region.stage01 | public/assets/regions/stage01.webp | 768x432 | no | 地域を選んだときの紹介イラスト |
| region.stage02 | public/assets/regions/stage02.webp | 768x432 | no | 地域を選んだときの紹介イラスト |
| region.stage03 | public/assets/regions/stage03.webp | 768x432 | no | 地域を選んだときの紹介イラスト |
| diorama.stage02 | public/assets/bg/diorama_stage02.jpg | 2400x420 | no | 施設を並べる横長の背景（施設・ミラモンは別画像で上に重ねる） |
| diorama.stage03 | public/assets/bg/diorama_stage03.jpg | 2400x420 | no | 施設を並べる横長の背景（施設・ミラモンは別画像で上に重ねる） |
| ending.illust | public/assets/ending/ending_main.jpg | 1920x1080 | no | 体験版クリア時のメインビジュアル／主人公（男女どちらでも使えるよう後ろ姿か、男女2人）とミラモン6体が夕日の丘から街を見下ろす |
