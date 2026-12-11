# DESIGN_REQUESTS — ChatGPT に依頼する画面デザイン・不足イラスト

> 役割分担（CLAUDE.md）：画面デザイン・イラストは ChatGPT、実装は Claude Code。Canva による生成は停止中。
> 最終更新：2026-12-11（`npm run assets:docs` で再生成）。個別のイラスト素材の詳細指示は **ASSET_REQUESTS.md**（211件）を参照。

## 1. 画面デザインの依頼

| 優先度 | 画面 | 現状 | 参考デザイン | 依頼内容 |
|---|---|---|---|---|
| A | 第2・3ステージの探索マップ | 第1ステージと同じ建物素材（本部テント・お店・ゲート）を流用しており見た目が似ている | （未提供） | 地域らしさが出る建物・小物（アクアバレー：水車小屋・井戸・橋／ボルトマウンテン：鉱山小屋・送電鉄塔・山小屋）。各768×768 透過、3/4見下ろし。part3a の 13・14 を参照。 |
| A | 室内背景（自宅・研究所・ミラリンク室・ミラマート） | CSS描画で代用中 | （未提供） | bg/home.jpg・bg/lab.jpg・bg/miralink.jpg・bg/shop.jpg（各1920×1080、中央〜右に UI パネルを置ける余白）。置けば自動で切り替わる。 |
| A | 進化形（残り） | 第2形態はテックギアのみ、第3形態4体採用 | — | エネルモン第2・第3（他作品に似ないデザイン）、シードモン第3、各ミラモンの第2形態（第1形態と第3形態の中間）。1024×1024 透過、第1形態と同じ向き。 |
| A | 課題解決ボード（6フェーズ） | 実装済み（デザイン01準拠） | `docs/design/2026-11-30/01_problem_board.png` | フェーズ1（情報の仕分け）・フェーズ3（関係者）・フェーズ5（仲間集め）・フェーズ6（6観点のふり返り）の画面デザイン案。現在は01の部品を流用して実装。 |
| A | 配送センター修理（9ステップ） | 一部実装（調査→修理→お礼） | `docs/design/2026-11-30/02_delivery_center_sequence.png` | 「行く・調べる・手がかり・原因・ミラモン選択・部品で修理・配送・お礼・報酬」の各ステップの画面と、機械・部品の単体素材（mg.*）。 |
| A | 図鑑・研究所・ミラリンク | 実装済み（フィルター・お気に入り・企業の架空/実在・装置と発見演出） | `docs/design/2026-11-30/03_zukan_lab_system.png` | 属性フィルター・お気に入り・進化段階・技術カード・企業カード（実在／架空の表示）を含む図鑑、研究所の装置画面、ミラリンク発見演出。 |
| A | グリーンランド食料プロジェクト（配置・実行・結果） | 実装済み（施設5種は素材パック採用） | `docs/design/2026-11-30/04_greenland_food_project.png` | 背景（解決前 bg/greenland_before.jpg・解決後 bg/greenland_after.jpg：1920×1080、中央下に施設を並べる余白）。アニメ用の水・作物・トラック単体素材（各256×256 透過）。 |
| A | 共通UI（メニュー・もちもの・ノート・ショップ・設定・ワールドマップ・ステージ紹介・報酬） | 実装済み（ワールドマップの地図・地域イラストは素材待ち） | `docs/design/2026-11-30/05_common_ui.png` | 各画面の完成見本。ワールドマップはイラスト地図＋地域パネル（地域イラスト・課題・特徴・出会えるミラモン）。 |
| A | アクアバレー（第2ステージ）のプロジェクト画面 | 2026-12-02：施設4点（わき水・水道管・貯水タンク・村）採用、水の流れジオラマを実装 | （未提供） | 残り：ジオラマ背景 bg/diorama_stage02.jpg（2400×420、下部に施設を並べる平地、施設は焼き込まない）、解決前後の背景 bg/aquavalley_before.jpg・after.jpg（1920×1080、同じ構図）。 |
| A | ボルトマウンテン（第3ステージ）のプロジェクト画面 | 施設の帯ジオラマ＋時間帯グラフ＋比較表を実装 | （未提供） | 背景 bg/voltmountain_before.jpg・after.jpg（1920×1080、夜景）、施設単体（太陽光・水力・風力・蓄電・町：各768×768 透過）。 |
| B | 報酬画面・エンディング | 実装済み（修了証つき） | `docs/design/2026-11-30/02_delivery_center_sequence.png` | クエストクリア時の経験値・ミラ・アイテム・新しい技術の表示（リボン・メダル・宝箱）。 |

## 2. 画面に「イラスト準備中」と表示している主な場所

| 画面 | 差し込み枠（アートスロット） | 件数 |
|---|---|---|
| 会話 | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 25 |
| 結果「ミラモンのはたらき」 | `work.aqua.stage01` `work.seed.stage01` `work.tech.stage01` `work.dro.stage01` `work.friz.stage01` `work.ener.stage01` ほか | 21 |
| 現実世界への扉 p2 | `work.aqua.stage01` `work.seed.stage01` `work.tech.stage01` `work.dro.stage01` `work.friz.stage01` `work.ener.stage01` ほか | 21 |
| 図鑑「社会の攻略本」 | `work.aqua.stage01` `work.seed.stage01` `work.tech.stage01` `work.dro.stage01` `work.friz.stage01` `work.ener.stage01` ほか | 21 |
| 図鑑 | `mon.ener.3` `mon.seed.3` `mon.dro.2` `mon.dro.3` `mon.friz.3` `mon.gear.2` ほか | 14 |
| 育成・進化 | `mon.ener.3` `mon.seed.3` `mon.dro.2` `mon.dro.3` `mon.friz.3` `mon.gear.2` ほか | 14 |
| ミラリンク | `mon.ener.3` `mon.seed.3` `mon.dro.2` `mon.dro.3` `mon.friz.3` `mon.gear.2` ほか | 14 |
| 探索の同行 | `mon.ener.3` `mon.seed.3` `mon.dro.2` `mon.dro.3` `mon.friz.3` `mon.gear.2` ほか | 13 |
| 結果「ミラモンのはたらき」（施設の上に重ねる） | `sprite.work.tech` `sprite.work.agri` `sprite.work.ener` `sprite.work.logi` `sprite.work.aqua` `sprite.work.seed` ほか | 12 |
| 計画画面のジオラマ | `sprite.work.tech` `sprite.work.agri` `sprite.work.ener` `sprite.work.logi` `sprite.work.aqua` `sprite.work.seed` ほか | 12 |
| 探索マップ（同行） | `sprite.mon.tech` `sprite.mon.agri` `sprite.mon.ener` `sprite.mon.logi` `sprite.mon.aqua` `sprite.mon.seed` ほか | 12 |
| 出会い | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 12 |
| ミニゲーム | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 12 |
| 修理・水路・回路・氷・組立ミニゲーム | `mg.machine` `mg.gear_l` `mg.gear_m` `mg.gear_s` `mg.bolt` `mg.cable` ほか | 10 |
| ボス戦 | `v6.boss.dusttide` `v6.boss.stopgear` `v6.boss.mistcall` `v6.boss.stormguard` `v6.boss.centralcore` `v6.battlebg.stage04` ほか | 10 |
| 回復（前と後） | `v6.recovery.stage04.before` `v6.recovery.stage04.after` `v6.recovery.stage05.before` `v6.recovery.stage05.after` `v6.recovery.stage06.before` `v6.recovery.stage06.after` ほか | 10 |
| ステージ出発 | `bg.greenland.before` `bg.aquavalley.before` `bg.voltmountain.before` `region.stage04` `region.stage05` `region.stage06` ほか | 9 |
| 事前学習（タイムトラベル） | `tt.navigator` `tt.era1` `tt.era2` `tt.era3` `tt.era4` `tt.company` | 6 |
| 投資のれんしゅう | `tt.navigator` `tt.era1` `tt.era2` `tt.era3` `tt.era4` `tt.company` | 6 |
| ふりかえり：現実の会社 | `tt.navigator` `tt.era1` `tt.era2` `tt.era3` `tt.era4` `tt.company` | 6 |
| ワールドマップ（地域パネル） | `region.stage04` `region.stage05` `region.stage06` `region.stage07` `region.stage08` `region.bonus` | 6 |
| 企業図鑑 | `company.kubota` `company.sakata` `company.nichirei_logi` `company.mira_energy` `company.mira_logitech` | 5 |
| トレードポート（調査） | `v6.npc.stage04.beach` `v6.npc.stage04.river` `v6.npc.stage04.harbor` `v6.npc.stage04.center` `v6.npc.stage04.plaza` | 5 |
| テックシティ・クラフトシティ（調査） | `v6.npc.stage05.orders` `v6.npc.stage05.assembly` `v6.npc.stage05.inspect` `v6.npc.stage05.packing` `v6.npc.stage05.shop` | 5 |
| ライフアイランド（調査） | `v6.npc.stage06.clinic` `v6.npc.stage06.port` `v6.npc.stage06.pharmacy` `v6.npc.stage06.homes` `v6.npc.stage06.school` | 5 |

## 3. 優先度Aのイラスト（まず作ってほしいもの）

- **証拠カード：夜の停電** → `public/assets/cards/ev_night.webp`（512x384）
- **解決カード：森を畑にする（よくない案）** → `public/assets/cards/sol_forest.webp`（512x384）
- **解決カード：森をぬける近道（よくない案）** → `public/assets/cards/sol_routeA.webp`（512x384）
- **NPC 探索用ちびキャラ（12人・正面）** → `public/assets/sprites/npc_<id>_chibi.webp`（各 360px高・透過）
- **ミラモン研究所（室内）** → `public/assets/bg/lab.jpg`（1920x1080）
- **ワールドマップ（イラスト地図）** → `public/assets/bg/worldmap.jpg`（1920x1080）
- **グリーンランド（解決前）** → `public/assets/bg/greenland_before.jpg`（1920x1080）
- **グリーンランド（解決後）** → `public/assets/bg/greenland_after.jpg`（1920x1080）
- **アクアバレー（解決前）** → `public/assets/bg/aquavalley_before.jpg`（1920x1080）
- **アクアバレー（解決後）** → `public/assets/bg/aquavalley_after.jpg`（1920x1080）
- **ボルトマウンテン（解決前）** → `public/assets/bg/voltmountain_before.jpg`（1920x1080）
- **ボルトマウンテン（解決後）** → `public/assets/bg/voltmountain_after.jpg`（1920x1080）
- **施設：発電所** → `public/assets/facilities/powerplant.webp`（768x768・透過）
- **施設：水力発電所** → `public/assets/facilities/hydro.webp`（768x768・透過）
- **施設：ボルトマウンテンの町（夜）** → `public/assets/facilities/town.webp`（768x768・透過）
- **ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚）** → `public/assets/minigame/machine.webp`（512x512・透過）
- **エンディングの一枚絵（主人公と仲間たち）** → `public/assets/ending/ending_main.jpg`（1920x1080）
- **ジオラマ背景：アクアバレー** → `public/assets/bg/diorama_stage02.jpg`（2400x420）
- **ジオラマ背景：ボルトマウンテン** → `public/assets/bg/diorama_stage03.jpg`（2400x420）
- **仕事シーン：aqua（グリーンランド）** → `public/assets/work/aqua_stage01.webp`（1600x900）
- **仕事シーン：seed（グリーンランド）** → `public/assets/work/seed_stage01.webp`（1600x900）
- **仕事シーン：tech（グリーンランド）** → `public/assets/work/tech_stage01.webp`（1600x900）
- **仕事シーン：dro（グリーンランド）** → `public/assets/work/dro_stage01.webp`（1600x900）
- **仕事シーン：friz（グリーンランド）** → `public/assets/work/friz_stage01.webp`（1600x900）
- **仕事シーン：ener（グリーンランド）** → `public/assets/work/ener_stage01.webp`（1600x900）
- **仕事シーン：logi（グリーンランド）** → `public/assets/work/logi_stage01.webp`（1600x900）
- **仕事シーン：link（グリーンランド）** → `public/assets/work/link_stage01.webp`（1600x900）
- **プロローグ：配送機械を直すテックモン** → `public/assets/scenes/prologue_tech.webp`（800x600）
- **プロローグ：電動カートを充電するエネモン** → `public/assets/scenes/prologue_ener.webp`（800x600）
- **プロローグ：箱を運んで直接届けるロジモン** → `public/assets/scenes/prologue_logi.webp`（800x600）
- **プロローグ：朝どれ野菜を届けるアグリモン** → `public/assets/scenes/prologue_agri.webp`（800x600）
- **村の人の協力：村の古いポンプを住民と直す** → `public/assets/cards/local_water.webp`（512x512）
- **村の人の協力：農家さんの手作業を増やす** → `public/assets/cards/local_farm.webp`（512x512）
- **村の人の協力：日かげの倉庫に入れかえる** → `public/assets/cards/local_storage.webp`（512x512）
- **村の人の協力：農家の軽トラックを借りる** → `public/assets/cards/local_delivery.webp`（512x512）
- **事前学習・企業紹介：タイムトラベル案内役（タイムトラベラー投資家の案内役、またはタイムマシンに乗ったコインモン）** → `public/assets/tt/navigator.webp`（512x512・透過）
- **事前学習・企業紹介：時代1：ミラタウンができたころ（家や店がどんどん建つ）** → `public/assets/tt/era1.webp`（1280x720）
- **事前学習・企業紹介：時代2：大かんばつの年（川の水が半分・ひび割れた畑）** → `public/assets/tt/era2.webp`（1280x720）
- **事前学習・企業紹介：時代3：ロボットブーム（ロボットが売り切れ・行列）** → `public/assets/tt/era3.webp`（1280x720）
- **事前学習・企業紹介：時代4：つながる時代（通信で町と町がつながる）** → `public/assets/tt/era4.webp`（1280x720）
- **事前学習・企業紹介：企業紹介：タイムトラベラーが「昔と今」をくらべる場面（企業ロゴ・人物写真なし）** → `public/assets/tt/company.webp`（1280x720）
- **v6 背景：トレードポート** → `public/assets/v6/bg/stage04.webp`（1280x720）
- **v6 背景：テックシティ・クラフトシティ** → `public/assets/v6/bg/stage05.webp`（1280x720）
- **v6 背景：ライフアイランド** → `public/assets/v6/bg/stage06.webp`（1280x720）
- **v6 背景：リカバリータウン** → `public/assets/v6/bg/stage07.webp`（1280x720）
- **v6 背景：ミラセントラル** → `public/assets/v6/bg/stage08.webp`（1280x720）
- **v6 ボス：ダストタイド** → `public/assets/v6/bosses/dusttide.webp`（1024x1024・透過）
- **v6 ボス：ストップギア** → `public/assets/v6/bosses/stopgear.webp`（1024x1024・透過）
- **v6 ボス：ミストコール** → `public/assets/v6/bosses/mistcall.webp`（1024x1024・透過）
- **v6 ボス：ストームガード** → `public/assets/v6/bosses/stormguard.webp`（1024x1024・透過）
- **v6 ボス：セントラル・コア** → `public/assets/v6/bosses/centralcore.webp`（1024x1024・透過）

## 4. 守ってほしいこと
- 既存キャラクター（主人公・ミラ博士・NPC・ミラモン12体）の顔・配色・特徴を変えない。参考：`design/source-art/`
- 画像の中に文字・数字・ロゴを入れない（UI はゲーム側で描画）。
- 実在企業はロゴ・人物・商品を描かず、一般的な技術のイメージにする。
- 戦闘・課金・ガチャを連想させる表現にしない。
