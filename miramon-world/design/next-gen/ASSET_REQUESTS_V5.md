# ASSET_REQUESTS_V5 — 次に ChatGPT が制作する画像

生成：`node scripts/gen-asset-requests-v5.mjs`（V4 の一覧 + アートスロット登録から自動生成）。
全項目：`ASSET_REQUESTS_V5_{A,BC,DEFGHIJ,K}.csv`。K の英語の生成指示は `ASSET_PROMPTS_V5_K.json`、A〜J の生成指示は V4 の `ASSET_PROMPTS_V4_*.json` をそのまま使う（[STYLE] は同じファイルの STYLE に置きかえる）。

## 守ること
- 正式原画（public/assets/monsters/*.webp など）は**上書きしない**。新しい画像は「保存先」の新しいファイル名で置く。
- 画像に文字・ロゴを入れない。実在企業のロゴ・写真はつくらない。
- 正式原画どおりの姿（顔・配色・体の比率・足の数・小物）で描く。
- **ロジモンの旧 HQ Work 02 は、正式原画との不一致のため引き続き採用保留**（work.logi.stage01 は作り直しを依頼）。
- 置いたら `npm run assets:scan` で自動的に正式画像へ切り替わる（状態が「スロット登録済み」のもの）。

## 件数（V4 の 114 件から）
| 区分 | 件数 | P1 | P2 | P3 |
|---|---|---|---|---|
| A ミラモン12体の仕事・活躍シーン | 25 | 8 | 13 | 4 |
| B 作業用スプライト | 26 | 1 | 13 | 12 |
| C 施設・設備 | 5 | 3 | 0 | 2 |
| D 課題解決前後の比較 | 6 | 6 | 0 | 0 |
| E ミラリンク・技術 | 3 | 3 | 0 | 0 |
| F 室内背景 | 4 | 3 | 1 | 0 |
| G ステージ背景 | 9 | 3 | 0 | 6 |
| H 進化形態 | 13 | 0 | 13 | 0 |
| I ゲーム演出 | 15 | 1 | 14 | 0 |
| J 課題解決ボード | 8 | 3 | 5 | 0 |
| K 次世代RPG改修の新規 | 12 | 9 | 3 | 0 |
| 合計 | 126 | 40 | 62 | 24 |

## V5 で変えたこと
| 素材ID | V4 | V5 | 理由 |
|---|---|---|---|
| work.aqua.stage01 | P1 | P1 | 第1ステージの最小構成（相棒＋1体）で最も多く使われる水の仕事 |
| work.friz.stage01 | P1 | P1 | ロジモン相棒の最小構成で必須。課題解決バトルの加入後すぐに見る |
| work.ener.stage01 | P1 | P1 | 改修でエネモンの第1ステージの仕事を「電動ポンプで水をくみ上げる」に変更。場面を差しかえて依頼（冷蔵の補助ではなく、ポンプ） |
| work.logi.stage01 | P1 | P1 | 物流重視の作戦で表示。旧HQ Work 02 は正式原画との不一致のため引き続き保留（作り直しを依頼） |
| bg.aquavalley.before | P2 | P1 | 改修でアクアバレーを「砂漠の谷」に変更（地図の地面は実装済み）。背景も砂漠で依頼 |
| bg.aquavalley.after | P2 | P1 | 【12/06変更】解決後も砂漠のまま。水路・貯水池・水路ぞいの小さな畑・村の井戸が整う（地域全体を緑にしない） |
| bg.voltmountain.before | P2 | P1 | 改修でボルトマウンテンを「雪山」に変更（地図の地面は実装済み） |
| bg.voltmountain.after | P2 | P1 | 【12/06変更】電力不足（暗い窓・消えた街灯・止まった設備）→ 復旧（明かり・稼働する発電設備）で表す |

## P1（先に必要）
| 素材ID | 保存先 | 解像度 | 透過 | 場面 |
|---|---|---|---|---|
| work.aqua.stage01 | public/assets/work/aqua_stage01.webp | 1600x900 | no | 水源から水路へ水を送り、畑まで届けている（水しぶき・流れる水路・遠くに畑） |
| work.seed.stage01 | public/assets/work/seed_stage01.webp | 1600x900 | no | 少ない水でも育つ苗を、畑に植えて育てている |
| work.tech.stage01 | public/assets/work/tech_stage01.webp | 1600x900 | no | タブレットで畑のデータを見て、自動の農業機械を動かしている |
| work.dro.stage01 | public/assets/work/dro_stage01.webp | 1600x900 | no | 空から畑を見回り、水やりが必要な場所を見つけている |
| work.friz.stage01 | public/assets/work/friz_stage01.webp | 1600x900 | no | 倉庫を冷やして、野菜を新鮮なまま守っている（冷気・霜） |
| work.ener.stage01 | public/assets/work/ener_stage01.webp | 1600x900 | no | 電動ポンプに電気を送り、井戸から畑へ水をくみ上げている（水があふれ出るパイプ・畑へ流れる水） |
| work.logi.stage01 | public/assets/work/logi_stage01.webp | 1600x900 | no | 配送ルートの地図を見ながら、トラックで市場へ野菜を運んでいる |
| work.link.stage01 | public/assets/work/link_stage01.webp | 1600x900 | no | 農家・倉庫・市場を通信でつなぎ、情報を共有している（サポート役） |
| sprite.npc.chibi | public/assets/sprites/npc_<id>_chibi.webp | 各 360px高 | yes | 現在は全身画像を縮小しており主人公（2.5頭身）と頭身が合わない／正面立ち・2.5頭身・主人公スプライトと同じ縮尺 |
| fac.powerplant | public/assets/facilities/powerplant.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.hydro | public/assets/facilities/hydro.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| fac.town | public/assets/facilities/town.webp | 768x768 | yes | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）／3/4見下ろし・建物の入口が手前 |
| bg.greenland.before | public/assets/bg/greenland_before.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.greenland.after | public/assets/bg/greenland_after.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.aquavalley.before | public/assets/bg/aquavalley_before.jpg | 1920x1080 | no | 砂漠の谷：砂色の地面・ひび割れ・細くにごった川・もれる水道管・水がめを持つ村人 |
| bg.aquavalley.after | public/assets/bg/aquavalley_after.jpg | 1920x1080 | no | 同じ砂漠の谷（緑にしない）：動いている浄水場・石の水路を流れるすんだ水・満水の貯水池・水路ぞいだけの小さな畑・井戸で水をくむ村人 |
| bg.voltmountain.before | public/assets/bg/voltmountain_before.jpg | 1920x1080 | no | 雪山の町の夜・電力不足：屋根と針葉樹に雪・暗い窓・消えた街灯・止まった古い発電所 |
| bg.voltmountain.after | public/assets/bg/voltmountain_after.jpg | 1920x1080 | no | 同じ雪山の町の夜・復旧後：窓と街灯に明かり・動く発電所・回る風車・雪の斜面の太陽光パネルと蓄電小屋 |
| bg.miralink | public/assets/bg/miralink.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| tech.cure-link | public/assets/techs/cure-link.webp | 512x384 | no | 技術カードと発見演出の絵 |
| tech.cure-logi | public/assets/techs/cure-logi.webp | 512x384 | no | 技術カードと発見演出の絵 |
| bg.home | public/assets/bg/home.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.lab | public/assets/bg/lab.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.delivery.inside | public/assets/bg/delivery_inside.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| bg.worldmap | public/assets/bg/worldmap.jpg | 1920x1080 | no | 画面背景（UIはこの上に重ねる） |
| diorama.stage02 | public/assets/bg/diorama_stage02.jpg | 2400x420 | no | 施設を並べる横長の背景（施設・ミラモンは別画像で上に重ねる） |
| diorama.stage03 | public/assets/bg/diorama_stage03.jpg | 2400x420 | no | 施設を並べる横長の背景（施設・ミラモンは別画像で上に重ねる） |
| ending.illust | public/assets/ending/ending_main.jpg | 1920x1080 | no | 体験版クリア時のメインビジュアル／主人公（男女どちらでも使えるよう後ろ姿か、男女2人）とミラモン6体が夕日の丘から街を見下ろす |
| card.ev.night | public/assets/cards/ev_night.webp | 512x384 | no | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| card.sol.forest | public/assets/cards/sol_forest.webp | 512x384 | no | 解決のアイデア（技術）カードの絵 |
| card.sol.routeA | public/assets/cards/sol_routeA.webp | 512x384 | no | 解決のアイデア（技術）カードの絵 |
| scene.prologue.tech | public/assets/scenes/prologue_tech.webp | 800x600 | no | プロローグ：配送機械を直すテックモン |
| scene.prologue.ener | public/assets/scenes/prologue_ener.webp | 800x600 | no | プロローグ：電動カートを充電するエネモン |
| scene.prologue.logi | public/assets/scenes/prologue_logi.webp | 800x600 | no | プロローグ：箱を運んで直接届けるロジモン |
| scene.prologue.agri | public/assets/scenes/prologue_agri.webp | 800x600 | no | プロローグ：朝どれ野菜を届けるアグリモン |
| icon.local.water | public/assets/cards/local_water.webp | 512x512 | no | 村の人の協力：村の古いポンプを住民と直す |
| icon.local.farm | public/assets/cards/local_farm.webp | 512x512 | no | 村の人の協力：農家さんの手作業を増やす |
| icon.local.storage | public/assets/cards/local_storage.webp | 512x512 | no | 村の人の協力：日かげの倉庫に入れかえる |
| icon.local.delivery | public/assets/cards/local_delivery.webp | 512x512 | no | 村の人の協力：農家の軽トラックを借りる |
| bg.recruit.ice_storage | public/assets/bg/recruit_ice_storage.jpg | 1920x1080 | no | 課題解決バトル：氷の洞窟の食料庫 |

## K 次世代RPG改修の新規（全件）
| 素材ID | 保存先 | 解像度 | 使う画面 | 内容 | 状態 |
|---|---|---|---|---|---|
| scene.prologue.tech | public/assets/scenes/prologue_tech.webp | 800x600 | 配送センターの解決（相棒ごとの解き方カード） | プロローグ：配送機械を直すテックモン | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| scene.prologue.ener | public/assets/scenes/prologue_ener.webp | 800x600 | 配送センターの解決（相棒ごとの解き方カード） | プロローグ：電動カートを充電するエネモン | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| scene.prologue.logi | public/assets/scenes/prologue_logi.webp | 800x600 | 配送センターの解決（相棒ごとの解き方カード） | プロローグ：箱を運んで直接届けるロジモン | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| scene.prologue.agri | public/assets/scenes/prologue_agri.webp | 800x600 | 配送センターの解決（相棒ごとの解き方カード） | プロローグ：朝どれ野菜を届けるアグリモン | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| icon.local.water | public/assets/cards/local_water.webp | 512x512 | 作戦ボード（第1ステージ） | 村の人の協力：村の古いポンプを住民と直す | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| icon.local.farm | public/assets/cards/local_farm.webp | 512x512 | 作戦ボード（第1ステージ） | 村の人の協力：農家さんの手作業を増やす | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| icon.local.storage | public/assets/cards/local_storage.webp | 512x512 | 作戦ボード（第1ステージ） | 村の人の協力：日かげの倉庫に入れかえる | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| icon.local.delivery | public/assets/cards/local_delivery.webp | 512x512 | 作戦ボード（第1ステージ） | 村の人の協力：農家の軽トラックを借りる | スロット登録済み・画面に接続済み（置けば自動で切り替わる） |
| bg.recruit.ice_storage | public/assets/bg/recruit_ice_storage.jpg | 1920x1080 | フリズモン加入（課題解決バトル） | 課題解決バトル：氷の洞窟の食料庫 | スロット登録済み・画面への接続は素材が届いてから |
| bg.recruit.seed_quiz | public/assets/bg/recruit_seed_quiz.jpg | 1920x1080 | シードモン加入（クイズ） | クイズ：秘密の森の苗畑 | スロット登録済み・画面への接続は素材が届いてから |
| ui.knowledge.book | public/assets/ui/knowledge_book.webp | 1600x1000 | 図鑑：社会の攻略本 | 図鑑「社会の攻略本」の本の枠 | スロット登録済み・画面への接続は素材が届いてから |
| ui.evo.challenge | public/assets/ui/evo_challenge.webp | 1200x800 | 研究所：進化チャレンジ | 進化チャレンジの枠（光る問題パネル） | スロット登録済み・画面への接続は素材が届いてから |
