# DESIGN_REQUESTS — ChatGPT に依頼する画面デザイン・不足イラスト

> 役割分担（CLAUDE.md）：画面デザイン・イラストは ChatGPT、実装は Claude Code。Canva による生成は停止中。
> 最終更新：2026-11-30（`npm run assets:docs` で再生成）。個別のイラスト素材の詳細指示は **ASSET_REQUESTS.md**（218件）を参照。

## 1. 画面デザインの依頼

| 優先度 | 画面 | 現状 | 参考デザイン | 依頼内容 |
|---|---|---|---|---|
| A | 課題解決ボード（6フェーズ） | 実装済み（デザイン01準拠） | `docs/design/2026-11-30/01_problem_board.png` | フェーズ1（情報の仕分け）・フェーズ3（関係者）・フェーズ5（仲間集め）・フェーズ6（6観点のふり返り）の画面デザイン案。現在は01の部品を流用して実装。 |
| A | 配送センター修理（9ステップ） | 一部実装（調査→修理→お礼） | `docs/design/2026-11-30/02_delivery_center_sequence.png` | 「行く・調べる・手がかり・原因・ミラモン選択・部品で修理・配送・お礼・報酬」の各ステップの画面と、機械・部品の単体素材（mg.*）。 |
| A | 図鑑・研究所・ミラリンク | 旧UI（R3で改修予定） | `docs/design/2026-11-30/03_zukan_lab_system.png` | 属性フィルター・お気に入り・進化段階・技術カード・企業カード（実在／架空の表示）を含む図鑑、研究所の装置画面、ミラリンク発見演出。 |
| A | グリーンランド食料プロジェクト（配置・実行・結果） | 旧UI（R2で改修予定） | `docs/design/2026-11-30/04_greenland_food_project.png` | 施設ジオラマ（水源・農場・倉庫・配送・市場）、水が流れる・作物が育つ・冷蔵・トラックのアニメ用素材、結果比較（費用・供給量・環境・暮らし・改善した課題・残った課題・理由）の画面。 |
| A | 共通UI（メニュー・もちもの・ノート・ショップ・設定・ワールドマップ・ステージ紹介・報酬） | 旧UI（R3で改修予定） | `docs/design/2026-11-30/05_common_ui.png` | 各画面の完成見本。ワールドマップはイラスト地図＋地域パネル（地域イラスト・課題・特徴・出会えるミラモン）。 |
| B | アクアバレー（第2ステージ）のプロジェクト画面 | 旧UI | （未提供） | 浄水場・水道管・センサー・ルートA/Bのジオラマと結果比較。 |
| B | ボルトマウンテン（第3ステージ）のプロジェクト画面 | 旧UI | （未提供） | 発電所×2・蓄電・省エネの配置、昼・夕方・夜の電気グラフ、夜景のビフォーアフター。 |
| B | 報酬画面 | 簡易表示 | `docs/design/2026-11-30/02_delivery_center_sequence.png` | クエストクリア時の経験値・ミラ・アイテム・新しい技術の表示（リボン・メダル・宝箱）。 |

## 2. 画面に「イラスト準備中」と表示している主な場所

| 画面 | 差し込み枠（アートスロット） | 件数 |
|---|---|---|
| 技術図鑑 | `card.sol.water` `card.sol.grow` `card.sol.auto` `card.sol.breed` `card.sol.cold` `card.sol.logi` ほか | 33 |
| 課題解決ボード（フェーズ2〜4） | `card.map.shortage` `card.map.safewater` `card.map.blackout` `card.map.rain` `card.map.labor` `card.map.cold` ほか | 30 |
| ミラリンク | `mon.agri.2` `mon.ener.2` `mon.logi.2` `bg.miralink` `mon.tech.3` `mon.agri.3` ほか | 25 |
| 会話 | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 25 |
| 課題解決ボード（フェーズ4） | `card.sol.water` `card.sol.grow` `card.sol.auto` `card.sol.breed` `card.sol.cold` `card.sol.logi` ほか | 23 |
| 図鑑 | `mon.agri.2` `mon.ener.2` `mon.logi.2` `mon.tech.3` `mon.agri.3` `mon.ener.3` ほか | 23 |
| 育成・進化 | `mon.agri.2` `mon.ener.2` `mon.logi.2` `mon.tech.3` `mon.agri.3` `mon.ener.3` ほか | 23 |
| 探索の同行 | `mon.agri.2` `mon.ener.2` `mon.logi.2` `mon.tech.3` `mon.agri.3` `mon.ener.3` ほか | 23 |
| 課題解決ボード（フェーズ1） | `card.ev.rain` `card.ev.water60` `card.ev.channel` `card.ev.labor` `card.ev.farm60` `card.ev.loss` ほか | 21 |
| 冒険ノート | `card.ev.rain` `card.ev.water60` `card.ev.channel` `card.ev.labor` `card.ev.farm60` `card.ev.loss` ほか | 21 |
| もちもの | `char.tech.guide` `item.ration` `item.snack` `item.berry` `item.herb` `item.pebble` ほか | 15 |
| ミラマート | `bg.shop` `item.ration` `item.snack` `item.berry` `item.herb` `item.pebble` ほか | 15 |
| 報酬画面 | `item.ration` `item.snack` `item.berry` `item.herb` `item.pebble` `item.spark_shard` ほか | 15 |
| 図鑑（アイテム） | `item.ration` `item.snack` `item.berry` `item.herb` `item.pebble` `item.spark_shard` ほか | 14 |
| ステージ出発 | `bg.greenland.before` `region.prologue` `region.stage01` `region.stage02` `region.stage03` `bg.aquavalley.before` ほか | 13 |
| 探索マップ（同行） | `sprite.mon.tech` `sprite.mon.agri` `sprite.mon.ener` `sprite.mon.logi` `sprite.mon.aqua` `sprite.mon.seed` ほか | 12 |
| 出会い | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 12 |
| ミニゲーム | `face.mon.tech` `face.mon.agri` `face.mon.ener` `face.mon.logi` `face.mon.aqua` `face.mon.seed` ほか | 12 |
| 課題解決ボード（フェーズ3） | `stake.residents` `stake.farmers` `stake.logistics` `stake.market` `stake.restaurant` `stake.government` ほか | 11 |
| ミラリンク発見演出 | `tech.agri-aqua` `tech.agri-tech` `tech.aqua-ener` `tech.ener-tech` `tech.ener-friz` `tech.friz-logi` ほか | 10 |
| 課題解決ボード | `tech.agri-aqua` `tech.agri-tech` `tech.aqua-ener` `tech.ener-tech` `tech.ener-friz` `tech.friz-logi` ほか | 10 |
| 修理・水路・回路・氷・組立ミニゲーム | `mg.machine` `mg.gear_l` `mg.gear_m` `mg.gear_s` `mg.bolt` `mg.cable` ほか | 10 |
| ワールドマップ（地域パネル） | `region.prologue` `region.stage01` `region.stage02` `region.stage03` `region.stage04` `region.stage05` ほか | 10 |
| 課題解決プロジェクト（配置・実行・結果） | `fac.water` `fac.farm` `fac.storage` `fac.delivery` `fac.market` `fac.purifier` ほか | 8 |
| 企業図鑑 | `company.kubota` `company.sakata` `company.nichirei_logi` `company.mira_energy` `company.mira_logitech` | 5 |

## 3. 優先度Aのイラスト（まず作ってほしいもの）

- **証拠カード：雨が少ない** → `public/assets/cards/ev_rain.webp`（512x384）
- **証拠カード：水源の能力60** → `public/assets/cards/ev_water60.webp`（512x384）
- **証拠カード：干上がった水路** → `public/assets/cards/ev_channel.webp`（512x384）
- **証拠カード：働く人が少ない** → `public/assets/cards/ev_labor.webp`（512x384）
- **証拠カード：生産能力60人分** → `public/assets/cards/ev_farm60.webp`（512x384）
- **証拠カード：途中で傷む・運びきれない** → `public/assets/cards/ev_loss.webp`（512x384）
- **証拠カード：保存率80%** → `public/assets/cards/ev_retention.webp`（512x384）
- **証拠カード：配送能力70** → `public/assets/cards/ev_truck.webp`（512x384）
- **証拠カード：市場の空の棚** → `public/assets/cards/ev_shelf.webp`（512x384）
- **証拠カード：仕入れ値の記録** → `public/assets/cards/ev_pricelog.webp`（512x384）
- **証拠カード：値上げするかも** → `public/assets/cards/ev_price.webp`（512x384）
- **証拠カード：買える量が減った** → `public/assets/cards/ev_household.webp`（512x384）
- **証拠カード：森を守る条件** → `public/assets/cards/ev_forest.webp`（512x384）
- **証拠カード：井戸がかれた（アクアバレー）** → `public/assets/cards/ev_village.webp`（512x384）
- **証拠カード：おなかをこわす人** → `public/assets/cards/ev_health.webp`（512x384）
- **証拠カード：川の水は多いけどにごる** → `public/assets/cards/ev_river.webp`（512x384）
- **証拠カード：わき水は少しだけ** → `public/assets/cards/ev_spring.webp`（512x384）
- **証拠カード：森をぬける近道** → `public/assets/cards/ev_forestroute.webp`（512x384）
- **証拠カード：夜の停電** → `public/assets/cards/ev_night.webp`（512x384）
- **証拠カード：古い発電所** → `public/assets/cards/ev_plant.webp`（512x384）
- **証拠カード：つけっぱなし** → `public/assets/cards/ev_waste.webp`（512x384）
- **因果マップのカード：食料不足（課題）** → `public/assets/cards/map_shortage.webp`（256x256・透過）
- **因果マップのカード：安全な水が足りない（課題）** → `public/assets/cards/map_safewater.webp`（256x256・透過）
- **因果マップのカード：夜の停電（課題）** → `public/assets/cards/map_blackout.webp`（256x256・透過）
- **解決カード：水を確保する** → `public/assets/cards/sol_water.webp`（512x384）
- **解決カード：作物の育成** → `public/assets/cards/sol_grow.webp`（512x384）
- **解決カード：農作業の自動化** → `public/assets/cards/sol_auto.webp`（512x384）
- **解決カード：育てやすい品種** → `public/assets/cards/sol_breed.webp`（512x384）
- **解決カード：冷蔵・冷凍保存** → `public/assets/cards/sol_cold.webp`（512x384）
- **解決カード：配送の効率化** → `public/assets/cards/sol_logi.webp`（512x384）
- **解決カード：データで予測** → `public/assets/cards/sol_data.webp`（512x384）
- **解決カード：森を畑にする（よくない案）** → `public/assets/cards/sol_forest.webp`（512x384）
- **解決カード：値上げ（よくない案）** → `public/assets/cards/sol_price.webp`（512x384）
- **解決カード：水の浄化** → `public/assets/cards/sol_purify.webp`（512x384）
- **解決カード：水道管の修理** → `public/assets/cards/sol_pipe.webp`（512x384）
- **解決カード：センサーで見張る** → `public/assets/cards/sol_monitor.webp`（512x384）
- **解決カード：川ぞいの水道** → `public/assets/cards/sol_routeB.webp`（512x384）
- **解決カード：森をぬける近道（よくない案）** → `public/assets/cards/sol_routeA.webp`（512x384）
- **解決カード：ペットボトルを買う（よくない案）** → `public/assets/cards/sol_bottle.webp`（512x384）
- **解決カード：太陽光発電** → `public/assets/cards/sol_solar.webp`（512x384）
- **解決カード：風力発電** → `public/assets/cards/sol_wind.webp`（512x384）
- **解決カード：水力発電** → `public/assets/cards/sol_hydro.webp`（512x384）
- **解決カード：電気をためる** → `public/assets/cards/sol_battery.webp`（512x384）
- **解決カード：スマートグリッド** → `public/assets/cards/sol_smart.webp`（512x384）
- **解決カード：使う時間をずらす** → `public/assets/cards/sol_shift.webp`（512x384）
- **解決カード：省エネ** → `public/assets/cards/sol_save.webp`（512x384）
- **解決カード：大きな発電所（よくない案）** → `public/assets/cards/sol_bigplant.webp`（512x384）
- **アグリモン 第2形態「アグリード」** → `public/assets/monsters/agri_2.webp`（1024x1024 → 長辺720・透過）
- **エネルモン 第2形態「ボルティア」** → `public/assets/monsters/ener_2.webp`（1024x1024 → 長辺720・透過）
- **ロジモン 第2形態「ロジダッシュ」** → `public/assets/monsters/logi_2.webp`（1024x1024 → 長辺720・透過）
- **NPC 探索用ちびキャラ（12人・正面）** → `public/assets/sprites/npc_<id>_chibi.webp`（各 360px高・透過）
- **主人公の自宅（室内・朝）** → `public/assets/bg/home.jpg`（1920x1080）
- **ミラモン研究所（室内）** → `public/assets/bg/lab.jpg`（1920x1080）
- **ミラリンク装置の部屋** → `public/assets/bg/miralink.jpg`（1920x1080）
- **ワールドマップ（イラスト地図）** → `public/assets/bg/worldmap.jpg`（1920x1080）
- **グリーンランド（解決前）** → `public/assets/bg/greenland_before.jpg`（1920x1080）
- **グリーンランド（解決後）** → `public/assets/bg/greenland_after.jpg`（1920x1080）
- **配送センター内部（故障中）** → `public/assets/bg/delivery_inside.jpg`（1920x1080）
- **施設：水源（ため池・ポンプ）** → `public/assets/facilities/water.webp`（768x768・透過）
- **施設：農場** → `public/assets/facilities/farm.webp`（768x768・透過）
- **施設：倉庫（冷蔵倉庫）** → `public/assets/facilities/storage.webp`（768x768・透過）
- **施設：配送センター** → `public/assets/facilities/delivery.webp`（768x768・透過）
- **施設：市場** → `public/assets/facilities/market.webp`（768x768・透過）
- **施設：浄水場** → `public/assets/facilities/purifier.webp`（768x768・透過）
- **施設：水道管** → `public/assets/facilities/pipe.webp`（768x768・透過）
- **施設：発電所** → `public/assets/facilities/powerplant.webp`（768x768・透過）
- **技術図鑑：灌漑** → `public/assets/techs/agri-aqua.webp`（512x384）
- **技術図鑑：スマート農業** → `public/assets/techs/agri-tech.webp`（512x384）
- **技術図鑑：水力発電** → `public/assets/techs/aqua-ener.webp`（512x384）
- **技術図鑑：スマートグリッド** → `public/assets/techs/ener-tech.webp`（512x384）
- **技術図鑑：冷蔵・冷凍設備** → `public/assets/techs/ener-friz.webp`（512x384）
- **技術図鑑：コールドチェーン** → `public/assets/techs/friz-logi.webp`（512x384）
- **技術図鑑：遠隔医療** → `public/assets/techs/cure-link.webp`（512x384）
- **技術図鑑：医療物資輸送** → `public/assets/techs/cure-logi.webp`（512x384）
- **技術図鑑：IoTネットワーク** → `public/assets/techs/link-tech.webp`（512x384）
- **技術図鑑：工場の自動化** → `public/assets/techs/gear-tech.webp`（512x384）
- **ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚）** → `public/assets/minigame/machine.webp`（512x512・透過）
- **地域イラスト：ミラタウン** → `public/assets/regions/prologue.webp`（768x432）
- **地域イラスト：グリーンランド** → `public/assets/regions/stage01.webp`（768x432）
- **地域イラスト：アクアバレー** → `public/assets/regions/stage02.webp`（768x432）
- **地域イラスト：ボルトマウンテン** → `public/assets/regions/stage03.webp`（768x432）

## 4. 守ってほしいこと
- 既存キャラクター（主人公・ミラ博士・NPC・ミラモン12体）の顔・配色・特徴を変えない。参考：`design/source-art/`
- 画像の中に文字・数字・ロゴを入れない（UI はゲーム側で描画）。
- 実在企業はロゴ・人物・商品を描かず、一般的な技術のイメージにする。
- 戦闘・課金・ガチャを連想させる表現にしない。
