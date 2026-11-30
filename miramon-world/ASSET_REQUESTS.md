# ASSET_REQUESTS — 画像素材の依頼一覧（ChatGPT 用）

> このファイルは `npm run assets:docs` で **自動生成** されます（元データ：`scripts/build-art-slots.mjs` → `src/data/art-slots.json`）。直接編集しないでください。
> 最終更新：2026-11-30　／　登録スロット **219件**：取得済み **108件**・未作成 **111件**（優先度A 23・B 45・C 43）

## 使い方
1. ChatGPT に「参考画像」（`design/source-art/`。キャラクター一覧シート・ミラモン一覧シート・各キャラ単体画像）と、下の **ChatGPT への指示** をそのまま渡して生成します。
2. できた画像を **保存先** のパス・ファイル名で `public/assets/` 以下に置きます（透過が必要なものは背景を透明にした PNG を WebP に変換）。
3. `npm run assets:scan`（`npm run dev` / `npm run build` でも自動実行）で検出され、画面の「イラスト準備中」の枠が自動で正式画像に切り替わります。コード変更は不要です。
4. 画像内の文字・数字は入れないでください（ゲームの正式データを UI 側で表示します）。

共通スタイル指示（すべての指示の末尾に付いています）：
> Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.

---

## 1. 取得済みの素材（いま使っている画像）

| フォルダ | ファイル |
|---|---|
| `public/assets/bg/` | `title.jpg` |
| `public/assets/buildings/` | `delivery.webp` `farm.webp` `gate.webp` `house.webp` `lab.webp` `shop.webp` |
| `public/assets/cards/` | `ev_channel.webp` `ev_farm60.webp` `ev_forest.webp` `ev_forestroute.webp` `ev_health.webp` `ev_household.webp` `ev_labor.webp` `ev_loss.webp` `ev_plant.webp` `ev_price.webp` `ev_pricelog.webp` `ev_rain.webp` `ev_retention.webp` `ev_river.webp` `ev_shelf.webp` `ev_spring.webp` `ev_truck.webp` `ev_village.webp` `ev_waste.webp` `ev_water60.webp` `map_blackout.webp` `map_cold.webp` `map_demand.webp` `map_dirty.webp` `map_farmwater.webp` `map_household.webp` `map_labor.webp` `map_late.webp` `map_leak.webp` `map_loss.webp` `map_lowsupply.webp` `map_nostorage.webp` `map_oldplant.webp` `map_peak.webp` `map_price.webp` `map_prod.webp` `map_rain.webp` `map_reach.webp` `map_restaurant.webp` `map_safewater.webp` `map_shops.webp` `map_shortage.webp` `map_spoil.webp` `map_springlow.webp` `map_truck.webp` `map_unsafe.webp` `map_water.webp` `sol_auto.webp` `sol_battery.webp` `sol_bigplant.webp` `sol_bottle.webp` `sol_breed.webp` `sol_cold.webp` `sol_data.webp` `sol_grow.webp` `sol_hydro.webp` `sol_logi.webp` `sol_monitor.webp` `sol_pipe.webp` `sol_price.webp` `sol_purify.webp` `sol_routeB.webp` `sol_save.webp` `sol_shift.webp` `sol_smart.webp` `sol_solar.webp` `sol_water.webp` `sol_wind.webp` `stake_farmers.webp` `stake_future.webp` `stake_government.webp` `stake_logistics.webp` `stake_market.webp` `stake_nature.webp` `stake_residents.webp` `stake_restaurant.webp` `stake_school.webp` |
| `public/assets/chars/` | `boy_back.webp` `boy_front.webp` `boy_side.webp` `dr_mira.webp` `girl_back.webp` `girl_front.webp` `girl_side.webp` `hero_boy.webp` `hero_girl.webp` `npc_assistant.webp` `npc_clerk.webp` `npc_courier.webp` `npc_driver.webp` `npc_farmer.webp` `npc_farmerw.webp` `npc_grandma.webp` `npc_manager.webp` `npc_mother.webp` `npc_researcher.webp` `npc_seller.webp` |
| `public/assets/facilities/` | `delivery.webp` `farm.webp` `market.webp` `purifier.webp` `storage.webp` `water.webp` |
| `public/assets/items/` | `decor_cushion.webp` `decor_plant.webp` `decor_poster.webp` `decor_rug.webp` `herb.webp` `map_pin.webp` `mira_crystal.webp` `notebook.webp` `ration.webp` `scope.webp` `snack.webp` `spark_shard.webp` |
| `public/assets/monsters/` | `agri.webp` `agri_3.webp` `aqua.webp` `aqua_3.webp` `coin.webp` `cure.webp` `dro.webp` `ener.webp` `friz.webp` `gear.webp` `link.webp` `logi.webp` `logi_3.webp` `seed.webp` `tech.webp` `tech_2.webp` `tech_3.webp` |
| `public/assets/techs/` | `agri-aqua.webp` `agri-tech.webp` `aqua-ener.webp` `ener-friz.webp` `ener-tech.webp` `friz-logi.webp` `gear-tech.webp` `link-tech.webp` |

### 2026-11-30 ChatGPT 素材パックの取り込み結果

- 候補 305 枚（Batch 239・03 66）を登録枠と照合し、**107 枠を新規に充足**（Batch 92・03 15）。1つの素材は1つの枠にだけ割り当て。
- 未使用の候補：198 枚（同テーマの代替案・登録枠のない素材・意味が合わない素材）。
- 優先度Aの残り：23 枠（取り込み後）。
- 進化候補12枚のうち採用 4（テックモン・アグリモン・ロジモン・アクアモンの第3形態）。保留 8：第2形態候補6（第1形態との差が小さい・第1形態より簡素）、エネルモン第2・第3（他作品との類似が強い・再デザイン推奨）、シードモン第3（他作品との類似）。既存テックギアは維持。
- 割当表：`docs/asset-import/2026-11-30_batch_mapping.csv`・`2026-11-30_p03_mapping.csv`（取り込み：`python3 -I scripts/import-asset-pack.py --pack <展開先> --mapping <csv> [--apply]`、上書きなし・SHA-256照合）。

| 枠ID | 優先 | 素材ID（パック） | 保存先 |
|---|---|---|---|
| `card.ev.rain` | A | `problem.drought`（AssetPack_Batch） | `public/assets/cards/ev_rain.webp` |
| `card.ev.water60` | A | `problem.rain_gauge`（AssetPack_Batch） | `public/assets/cards/ev_water60.webp` |
| `card.ev.channel` | A | `social.drought`（AssetPack_Batch） | `public/assets/cards/ev_channel.webp` |
| `card.ev.labor` | A | `problem.labor_shortage`（AssetPack_Batch） | `public/assets/cards/ev_labor.webp` |
| `card.ev.farm60` | A | `problem.data_report`（AssetPack_Batch） | `public/assets/cards/ev_farm60.webp` |
| `card.ev.loss` | A | `social.worried_driver`（AssetPack_Batch） | `public/assets/cards/ev_loss.webp` |
| `card.ev.retention` | A | `problem.broken_cold_storage`（AssetPack_Batch） | `public/assets/cards/ev_retention.webp` |
| `card.ev.truck` | A | `problem.delivery_delay`（AssetPack_Batch） | `public/assets/cards/ev_truck.webp` |
| `card.ev.shelf` | A | `social.empty_shelves`（AssetPack_Batch） | `public/assets/cards/ev_shelf.webp` |
| `card.ev.pricelog` | A | `problem.price_increase`（AssetPack_Batch） | `public/assets/cards/ev_pricelog.webp` |
| `card.ev.price` | A | `social.food_price_rise`（AssetPack_Batch） | `public/assets/cards/ev_price.webp` |
| `card.ev.household` | A | `problem.household_burden`（AssetPack_Batch） | `public/assets/cards/ev_household.webp` |
| `card.ev.forest` | A | `problem.healthy_river`（AssetPack_Batch） | `public/assets/cards/ev_forest.webp` |
| `card.ev.village` | A | `social.polluted_water`（AssetPack_Batch） | `public/assets/cards/ev_village.webp` |
| `card.ev.health` | A | `technology.hospital`（AssetPack_Batch） | `public/assets/cards/ev_health.webp` |
| `card.ev.river` | A | `problem.polluted_river`（AssetPack_Batch） | `public/assets/cards/ev_river.webp` |
| `card.ev.spring` | A | `technology.water_source`（AssetPack_Batch） | `public/assets/cards/ev_spring.webp` |
| `card.ev.forestroute` | A | `social.deforestation`（AssetPack_Batch） | `public/assets/cards/ev_forestroute.webp` |
| `card.ev.plant` | A | `problem.electric_meter`（AssetPack_Batch） | `public/assets/cards/ev_plant.webp` |
| `card.ev.waste` | A | `alternate.electric_appliances`（AssetPack_Batch） | `public/assets/cards/ev_waste.webp` |
| `card.map.rain` | B | `alternate.drought`（AssetPack_Batch） | `public/assets/cards/map_rain.webp` |
| `card.map.labor` | B | `alternate.labor_shortage`（AssetPack_Batch） | `public/assets/cards/map_labor.webp` |
| `card.map.cold` | B | `technology.high_temperature`（AssetPack_Batch） | `public/assets/cards/map_cold.webp` |
| `card.map.truck` | B | `alternate.delivery_delay`（AssetPack_Batch） | `public/assets/cards/map_truck.webp` |
| `card.map.water` | B | `technology.water_shortage`（AssetPack_Batch） | `public/assets/cards/map_water.webp` |
| `card.map.spoil` | B | `problem.food_waste`（AssetPack_Batch） | `public/assets/cards/map_spoil.webp` |
| `card.map.prod` | B | `alternate.withered_crops`（AssetPack_Batch） | `public/assets/cards/map_prod.webp` |
| `card.map.shortage` | A | `problem.food_shortage`（AssetPack_Batch） | `public/assets/cards/map_shortage.webp` |
| `card.map.price` | B | `alternate.food_price_increase`（AssetPack_Batch） | `public/assets/cards/map_price.webp` |
| `card.map.household` | B | `alternate.household_burden`（AssetPack_Batch） | `public/assets/cards/map_household.webp` |
| `card.map.restaurant` | B | `problem.restaurant_burden`（AssetPack_Batch） | `public/assets/cards/map_restaurant.webp` |
| `card.map.dirty` | B | `alternate.polluted_water`（AssetPack_Batch） | `public/assets/cards/map_dirty.webp` |
| `card.map.leak` | B | `problem.leaking_water_tank`（AssetPack_Batch） | `public/assets/cards/map_leak.webp` |
| `card.map.springlow` | B | `technology.low_river`（AssetPack_Batch） | `public/assets/cards/map_springlow.webp` |
| `card.map.unsafe` | B | `problem.dirty_water`（AssetPack_Batch） | `public/assets/cards/map_unsafe.webp` |
| `card.map.loss` | B | `alternate.leaking_water_tank`（AssetPack_Batch） | `public/assets/cards/map_loss.webp` |
| `card.map.safewater` | A | `problem.clean_water`（AssetPack_Batch） | `public/assets/cards/map_safewater.webp` |
| `card.map.farmwater` | B | `technology.dry_soil`（AssetPack_Batch） | `public/assets/cards/map_farmwater.webp` |
| `card.map.oldplant` | B | `social.factory_smoke`（AssetPack_Batch） | `public/assets/cards/map_oldplant.webp` |
| `card.map.nostorage` | B | `problem.low_battery`（AssetPack_Batch） | `public/assets/cards/map_nostorage.webp` |
| `card.map.peak` | B | `problem.peak_demand`（AssetPack_Batch） | `public/assets/cards/map_peak.webp` |
| `card.map.lowsupply` | B | `alternate.power_shortage`（AssetPack_Batch） | `public/assets/cards/map_lowsupply.webp` |
| `card.map.demand` | B | `alternate.peak_demand`（AssetPack_Batch） | `public/assets/cards/map_demand.webp` |
| `card.map.blackout` | A | `problem.blackout`（AssetPack_Batch） | `public/assets/cards/map_blackout.webp` |
| `card.map.shops` | B | `technology.supermarket`（AssetPack_Batch） | `public/assets/cards/map_shops.webp` |
| `card.sol.water` | A | `solution.water_reservoir`（AssetPack_Batch） | `public/assets/cards/sol_water.webp` |
| `card.sol.grow` | A | `solution.healthy_crops`（AssetPack_Batch） | `public/assets/cards/sol_grow.webp` |
| `card.sol.auto` | A | `solution.farm_automation`（AssetPack_Batch） | `public/assets/cards/sol_auto.webp` |
| `card.sol.breed` | A | `technology.plant_test`（AssetPack_Batch） | `public/assets/cards/sol_breed.webp` |
| `card.sol.cold` | A | `solution.cold_storage`（AssetPack_Batch） | `public/assets/cards/sol_cold.webp` |
| `card.sol.logi` | A | `solution.route_optimization`（AssetPack_Batch） | `public/assets/cards/sol_logi.webp` |
| `card.sol.data` | A | `solution.data_analysis`（AssetPack_Batch） | `public/assets/cards/sol_data.webp` |
| `card.sol.price` | A | `social.price_rise`（AssetPack_Batch） | `public/assets/cards/sol_price.webp` |
| `card.sol.purify` | A | `solution.water_treatment_plant`（AssetPack_Batch） | `public/assets/cards/sol_purify.webp` |
| `card.sol.pipe` | A | `solution.repair_tools`（AssetPack_Batch） | `public/assets/cards/sol_pipe.webp` |
| `card.sol.monitor` | A | `technology.data_dashboard`（AssetPack_Batch） | `public/assets/cards/sol_monitor.webp` |
| `card.sol.bottle` | A | `technology.water_bottle`（AssetPack_Batch） | `public/assets/cards/sol_bottle.webp` |
| `card.sol.solar` | A | `solution.solar_panels`（AssetPack_Batch） | `public/assets/cards/sol_solar.webp` |
| `card.sol.battery` | A | `solution.battery_station`（AssetPack_Batch） | `public/assets/cards/sol_battery.webp` |
| `card.sol.smart` | A | `solution.power_controller`（AssetPack_Batch） | `public/assets/cards/sol_smart.webp` |
| `card.sol.shift` | A | `alternate.demand_scheduling`（AssetPack_Batch） | `public/assets/cards/sol_shift.webp` |
| `stake.residents` | B | `social.family`（AssetPack_Batch） | `public/assets/cards/stake_residents.webp` |
| `stake.farmers` | B | `social.farmer`（AssetPack_Batch） | `public/assets/cards/stake_farmers.webp` |
| `stake.logistics` | B | `social.delivery_worker`（AssetPack_Batch） | `public/assets/cards/stake_logistics.webp` |
| `stake.market` | B | `social.shopkeeper`（AssetPack_Batch） | `public/assets/cards/stake_market.webp` |
| `stake.restaurant` | B | `technology.chef`（AssetPack_Batch） | `public/assets/cards/stake_restaurant.webp` |
| `stake.government` | B | `social.city`（AssetPack_Batch） | `public/assets/cards/stake_government.webp` |
| `stake.nature` | B | `social.wildlife`（AssetPack_Batch） | `public/assets/cards/stake_nature.webp` |
| `stake.future` | B | `technology.student`（AssetPack_Batch） | `public/assets/cards/stake_future.webp` |
| `stake.school` | B | `technology.school`（AssetPack_Batch） | `public/assets/cards/stake_school.webp` |
| `item.ration` | B | `items.onigiri`（AssetPack_Batch） | `public/assets/items/ration.webp` |
| `item.snack` | B | `items.cookie`（AssetPack_Batch） | `public/assets/items/snack.webp` |
| `item.herb` | B | `social.leaves`（AssetPack_Batch） | `public/assets/items/herb.webp` |
| `item.spark_shard` | B | `items.energy_shard`（AssetPack_Batch） | `public/assets/items/spark_shard.webp` |
| `item.mira_crystal` | B | `items.mira_crystal`（AssetPack_Batch） | `public/assets/items/mira_crystal.webp` |
| `item.scope` | B | `items.mira_scope`（AssetPack_Batch） | `public/assets/items/scope.webp` |
| `item.map_pin` | B | `items.navi_pin`（AssetPack_Batch） | `public/assets/items/map_pin.webp` |
| `item.decor_plant` | B | `items.houseplant`（AssetPack_Batch） | `public/assets/items/decor_plant.webp` |
| `item.decor_poster` | B | `items.world_map_poster`（AssetPack_Batch） | `public/assets/items/decor_poster.webp` |
| `item.decor_rug` | B | `items.miralink_rug`（AssetPack_Batch） | `public/assets/items/decor_rug.webp` |
| `item.decor_cushion` | B | `items.pink_cushion`（AssetPack_Batch） | `public/assets/items/decor_cushion.webp` |
| `item.notebook` | B | `items.adventure_notebook`（AssetPack_Batch） | `public/assets/items/notebook.webp` |
| `tech.agri-aqua` | A | `solution.smart_irrigation`（AssetPack_Batch） | `public/assets/techs/agri-aqua.webp` |
| `tech.aqua-ener` | A | `social.water_intake`（AssetPack_Batch） | `public/assets/techs/aqua-ener.webp` |
| `tech.ener-tech` | A | `technology.power_grid`（AssetPack_Batch） | `public/assets/techs/ener-tech.webp` |
| `tech.friz-logi` | A | `solution.refrigerated_truck`（AssetPack_Batch） | `public/assets/techs/friz-logi.webp` |
| `tech.link-tech` | A | `solution.smart_logistics`（AssetPack_Batch） | `public/assets/techs/link-tech.webp` |
| `fac.water` | A | `alternate.water_reservoir`（AssetPack_Batch） | `public/assets/facilities/water.webp` |
| `fac.farm` | A | `alternate.greenhouse`（AssetPack_Batch） | `public/assets/facilities/farm.webp` |
| `fac.storage` | A | `solution.warehouse`（AssetPack_Batch） | `public/assets/facilities/storage.webp` |
| `fac.delivery` | A | `solution.distribution_center`（AssetPack_Batch） | `public/assets/facilities/delivery.webp` |
| `fac.market` | A | `solution.market`（AssetPack_Batch） | `public/assets/facilities/market.webp` |
| `card.map.late` | B | `impact_extra.worried_farmer`（AssetPack_03） | `public/assets/cards/map_late.webp` |
| `card.map.reach` | B | `impact_extra.empty_crate`（AssetPack_03） | `public/assets/cards/map_reach.webp` |
| `card.sol.routeB` | A | `impact_extra.river`（AssetPack_03） | `public/assets/cards/sol_routeB.webp` |
| `card.sol.wind` | A | `infrastructure.wind_farm`（AssetPack_03） | `public/assets/cards/sol_wind.webp` |
| `card.sol.hydro` | A | `infrastructure.waterfall_dam`（AssetPack_03） | `public/assets/cards/sol_hydro.webp` |
| `card.sol.save` | A | `infrastructure.led_light`（AssetPack_03） | `public/assets/cards/sol_save.webp` |
| `card.sol.bigplant` | A | `impact_extra.factory`（AssetPack_03） | `public/assets/cards/sol_bigplant.webp` |
| `tech.agri-tech` | A | `infrastructure.farm_drone`（AssetPack_03） | `public/assets/techs/agri-tech.webp` |
| `tech.ener-friz` | A | `infrastructure.cold_warehouse`（AssetPack_03） | `public/assets/techs/ener-friz.webp` |
| `tech.gear-tech` | A | `infrastructure.robot_arm`（AssetPack_03） | `public/assets/techs/gear-tech.webp` |
| `fac.purifier` | A | `infrastructure.water_plant`（AssetPack_03） | `public/assets/facilities/purifier.webp` |
| `mon.tech.3` | B | `evolution.tech_stage3`（AssetPack_03） | `public/assets/monsters/tech_3.webp` |
| `mon.agri.3` | B | `evolution.agri_stage3`（AssetPack_03） | `public/assets/monsters/agri_3.webp` |
| `mon.logi.3` | B | `evolution.logi_stage3`（AssetPack_03） | `public/assets/monsters/logi_3.webp` |
| `mon.aqua.3` | B | `evolution.aqua_stage3`（AssetPack_03） | `public/assets/monsters/aqua_3.webp` |

アートスロットのうち取得済み：`card.ev.rain`、`card.ev.water60`、`card.ev.channel`、`card.ev.labor`、`card.ev.farm60`、`card.ev.loss`、`card.ev.retention`、`card.ev.truck`、`card.ev.shelf`、`card.ev.pricelog`、`card.ev.price`、`card.ev.household`、`card.ev.forest`、`card.ev.village`、`card.ev.health`、`card.ev.river`、`card.ev.spring`、`card.ev.forestroute`、`card.ev.plant`、`card.ev.waste`、`card.map.rain`、`card.map.labor`、`card.map.cold`、`card.map.truck`、`card.map.water`、`card.map.late`、`card.map.spoil`、`card.map.reach`、`card.map.prod`、`card.map.shortage`、`card.map.price`、`card.map.household`、`card.map.restaurant`、`card.map.dirty`、`card.map.leak`、`card.map.springlow`、`card.map.unsafe`、`card.map.loss`、`card.map.safewater`、`card.map.farmwater`、`card.map.oldplant`、`card.map.nostorage`、`card.map.peak`、`card.map.lowsupply`、`card.map.demand`、`card.map.blackout`、`card.map.shops`、`card.sol.water`、`card.sol.grow`、`card.sol.auto`、`card.sol.breed`、`card.sol.cold`、`card.sol.logi`、`card.sol.data`、`card.sol.price`、`card.sol.purify`、`card.sol.pipe`、`card.sol.monitor`、`card.sol.routeB`、`card.sol.bottle`、`card.sol.solar`、`card.sol.wind`、`card.sol.hydro`、`card.sol.battery`、`card.sol.smart`、`card.sol.shift`、`card.sol.save`、`card.sol.bigplant`、`stake.residents`、`stake.farmers`、`stake.logistics`、`stake.market`、`stake.restaurant`、`stake.government`、`stake.nature`、`stake.future`、`stake.school`、`mon.tech.2`、`mon.tech.3`、`mon.agri.3`、`mon.logi.3`、`mon.aqua.3`、`fac.water`、`fac.farm`、`fac.storage`、`fac.delivery`、`fac.market`、`fac.purifier`、`item.ration`、`item.snack`、`item.herb`、`item.spark_shard`、`item.mira_crystal`、`item.scope`、`item.map_pin`、`item.decor_plant`、`item.decor_poster`、`item.decor_rug`、`item.decor_cushion`、`item.notebook`、`tech.agri-aqua`、`tech.agri-tech`、`tech.aqua-ener`、`tech.ener-tech`、`tech.ener-friz`、`tech.friz-logi`、`tech.link-tech`、`tech.gear-tech`

---

## 2. 不足している素材（優先度順）

| 優先度 | 件数 | 主な内容 |
|---|---|---|
| A | 23 | 課題解決ボードのカード絵、ミラモン進化形（第2・第3形態）、探索用スプライト（歩き・ちびキャラ）、背景（室内・地域・ビフォーアフター）、施設イラスト（配置・実行画面）、技術図鑑・ミラリンク発見、ミニゲーム素材、地域イラスト（ワールドマップ） |
| B | 45 | 課題解決ボードのカード絵、ミラモン進化形（第2・第3形態）、探索用スプライト（歩き・ちびキャラ）、キャラクター追加ポーズ、背景（室内・地域・ビフォーアフター）、アイテム・商品、報酬演出、ミニゲーム素材、企業図鑑 |
| C | 43 | 探索用スプライト（歩き・ちびキャラ）、表情差分、地域イラスト（ワールドマップ） |

### 課題解決ボードのカード絵（8件）

#### A-001　証拠カード：夜の停電

| 項目 | 内容 |
|---|---|
| ID | `card.ev.night` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_night.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（bolt）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a mountain town at night with dark windows and one street lamp. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-002　解決カード：森を畑にする（よくない案）

| 項目 | 内容 |
|---|---|
| ID | `card.sol.forest` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_forest.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a forest being cut down for fields, sad animals. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-003　解決カード：森をぬける近道（よくない案）

| 項目 | 内容 |
|---|---|
| ID | `card.sol.routeA` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_routeA.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a pipe through a cut forest. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-004　因果マップのカード：体調をくずす

| 項目 | 内容 |
|---|---|
| ID | `card.map.sick` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_sick.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（heart）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a sick child resting. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-005　因果マップのカード：ムダ

| 項目 | 内容 |
|---|---|
| ID | `card.map.waste` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_waste.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（bolt）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: lights on in empty rooms. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-006　因果マップのカード：夜道が暗い

| 項目 | 内容 |
|---|---|
| ID | `card.map.dark` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_dark.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（home）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a dark road with a kid holding a flashlight. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-007　関係者：診療所

| 項目 | 内容 |
|---|---|
| ID | `stake.clinic` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_clinic.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_assistant.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a kind village doctor, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-008　関係者：発電所

| 項目 | 内容 |
|---|---|
| ID | `stake.plant` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_plant.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_manager.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a power plant engineer, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### ミラモン進化形（第2・第3形態）（19件）

#### A-009　アグリモン 第2形態「アグリード」

| 項目 | 内容 |
|---|---|
| ID | `mon.agri.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `agri_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/agri.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Evolved second form of the existing monster "アグリモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-010　エネルモン 第2形態「ボルティア」

| 項目 | 内容 |
|---|---|
| ID | `mon.ener.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `ener_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/ener.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Evolved second form of the existing monster "エネルモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-011　ロジモン 第2形態「ロジダッシュ」

| 項目 | 内容 |
|---|---|
| ID | `mon.logi.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `logi_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/logi.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Evolved second form of the existing monster "ロジモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-012　エネルモン 第3形態「ライジンボルト」

| 項目 | 内容 |
|---|---|
| ID | `mon.ener.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `ener_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/ener.webp（第1形態）`、`assets/monsters/ener_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "エネルモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-013　アクアモン 第2形態「アクアリオ」

| 項目 | 内容 |
|---|---|
| ID | `mon.aqua.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `aqua_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/aqua.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "アクアモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-014　シードモン 第2形態「シードリア」

| 項目 | 内容 |
|---|---|
| ID | `mon.seed.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `seed_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/seed.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "シードモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-015　シードモン 第3形態「フローラジェネシス」

| 項目 | 内容 |
|---|---|
| ID | `mon.seed.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `seed_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/seed.webp（第1形態）`、`assets/monsters/seed_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "シードモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-016　ドロモン 第2形態「ドロフライ」

| 項目 | 内容 |
|---|---|
| ID | `mon.dro.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `dro_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/dro.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/dro.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "ドロモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-017　ドロモン 第3形態「ドロスカイ」

| 項目 | 内容 |
|---|---|
| ID | `mon.dro.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `dro_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/dro.webp（第1形態）`、`assets/monsters/dro_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/dro.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "ドロモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-018　フリズモン 第2形態「フリザード」

| 項目 | 内容 |
|---|---|
| ID | `mon.friz.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `friz_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/friz.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "フリズモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-019　フリズモン 第3形態「グレイシア」

| 項目 | 内容 |
|---|---|
| ID | `mon.friz.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `friz_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/friz.webp（第1形態）`、`assets/monsters/friz_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "フリズモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-020　ギアモン 第2形態「ギアロック」

| 項目 | 内容 |
|---|---|
| ID | `mon.gear.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `gear_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/gear.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "ギアモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-021　ギアモン 第3形態「ギアタイタン」

| 項目 | 内容 |
|---|---|
| ID | `mon.gear.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `gear_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/gear.webp（第1形態）`、`assets/monsters/gear_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "ギアモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-022　コインモン 第2形態「ゴルディア」

| 項目 | 内容 |
|---|---|
| ID | `mon.coin.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `coin_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/coin.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "コインモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-023　コインモン 第3形態「トレジャーレオン」

| 項目 | 内容 |
|---|---|
| ID | `mon.coin.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `coin_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/coin.webp（第1形態）`、`assets/monsters/coin_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "コインモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-024　キュアモン 第2形態「キュアベル」

| 項目 | 内容 |
|---|---|
| ID | `mon.cure.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `cure_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/cure.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "キュアモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-025　キュアモン 第3形態「セラフィキュア」

| 項目 | 内容 |
|---|---|
| ID | `mon.cure.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `cure_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/cure.webp（第1形態）`、`assets/monsters/cure_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "キュアモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-026　リンクモン 第2形態「リンクウィング」

| 項目 | 内容 |
|---|---|
| ID | `mon.link.2` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `link_2.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/link.webp（第1形態）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved second form of the existing monster "リンクモン" (keep the same face, colors and key features): a bit taller and stronger, more detailed armor/leaves/fur, confident pose. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-027　リンクモン 第3形態「スカイリンク」

| 項目 | 内容 |
|---|---|
| ID | `mon.link.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `link_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/link.webp（第1形態）`、`assets/monsters/link_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "リンクモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 探索用スプライト（歩き・ちびキャラ）（14件）

#### A-028　NPC 探索用ちびキャラ（12人・正面）

| 項目 | 内容 |
|---|---|
| ID | `sprite.npc.chibi` |
| 使う画面 | 探索マップ |
| 用途 | 現在は全身画像を縮小しており主人公（2.5頭身）と頭身が合わない |
| ファイル名 | `npc_<id>_chibi.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各 360px高 |
| 縦横比 | 3:4 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面立ち・2.5頭身・主人公スプライトと同じ縮尺 |
| 参考画像 | `assets/chars/dr_mira.webp`、`assets/chars/npc_mother.webp`、`assets/chars/npc_clerk.webp`、`assets/chars/npc_farmer.webp`、`assets/chars/npc_courier.webp`、`assets/chars/npc_assistant.webp`、`assets/chars/npc_farmerw.webp`、`assets/chars/npc_manager.webp`、`assets/chars/npc_driver.webp`、`assets/chars/npc_seller.webp`、`assets/chars/npc_grandma.webp`、`assets/chars/npc_researcher.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_clerk.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Lineup sheet of 6 super-deformed chibi (2.5 heads tall) map sprites, front view, evenly spaced, transparent or white background, each matching these existing characters' outfits: ミラ博士, お母さん, 店員ハナ, 農家ゲン, 配送係ソラ, 助手カイ, 農家ミドリ, 農業会社タケダ, 配送担当アカネ, 市場マル, ウメおばあちゃん, 研究者シズク (split into two sheets of 6). Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-029　主人公 移動スプライト（男女・4方向×4コマ）

| 項目 | 内容 |
|---|---|
| ID | `sprite.hero.walk` |
| 使う画面 | 探索マップ |
| 用途 | 主人公の歩行アニメーション（現在は静止画3枚を揺らして表現） |
| ファイル名 | `hero_{boy|girl}_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 256x320 × 4方向 × 4コマ |
| 縦横比 | 4:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ、髪と上着は再着色できるよう赤ジャケット・茶髪で |
| 参考画像 | `assets/chars/boy_front.webp`、`assets/chars/boy_back.webp`、`assets/chars/boy_side.webp`、`assets/chars/girl_*.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/boy_front.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Sprite sheet 4x4 (front, back, left, right × 4 walking frames) of the existing chibi protagonist (spiky brown hair, goggles, red hooded jacket, white star T-shirt, dark shorts, backpack, red sneakers), top-down RPG 3/4 view, transparent background. Keep red jacket and brown hair exactly (recolored in game). Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-030　テックモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.tech` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_tech_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/tech.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "テックモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-031　アグリモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.agri` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_agri_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/agri.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "アグリモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-032　エネルモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.ener` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_ener_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/ener.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "エネルモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-033　ロジモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.logi` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_logi_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/logi.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ロジモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-034　アクアモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.aqua` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_aqua_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/aqua.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "アクアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-035　シードモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.seed` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_seed_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/seed.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "シードモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-036　ドロモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.dro` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_dro_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/dro.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/dro.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ドロモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-037　フリズモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.friz` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_friz_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/friz.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "フリズモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-038　ギアモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.gear` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_gear_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/gear.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ギアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-039　コインモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.coin` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_coin_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/coin.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "コインモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-040　キュアモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.cure` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_cure_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/cure.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "キュアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-041　リンクモン 探索用スプライト（4方向・歩き）

| 項目 | 内容 |
|---|---|
| ID | `sprite.mon.link` |
| 使う画面 | 探索マップ（同行） |
| 用途 | 同行ミラモンの歩きアニメーション |
| ファイル名 | `mon_link_walk.webp` |
| 保存先 | `public/assets/sprites/` |
| 解像度 | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768） |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 正面・背面・左・右 × 歩き4コマ |
| 参考画像 | `assets/monsters/link.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "リンクモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 表情差分（25件）

#### C-042　テックモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.tech` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_tech_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/tech.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "テックモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-043　アグリモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.agri` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_agri_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/agri.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "アグリモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-044　エネルモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.ener` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_ener_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/ener.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "エネルモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-045　ロジモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.logi` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_logi_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/logi.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "ロジモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-046　アクアモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.aqua` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_aqua_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/aqua.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "アクアモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-047　シードモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.seed` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_seed_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/seed.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "シードモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-048　ドロモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.dro` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_dro_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/dro.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/dro.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "ドロモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-049　フリズモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.friz` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_friz_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/friz.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "フリズモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-050　ギアモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.gear` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_gear_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/gear.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "ギアモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-051　コインモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.coin` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_coin_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/coin.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "コインモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-052　キュアモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.cure` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_cure_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/cure.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "キュアモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-053　リンクモン 表情差分（喜・困・驚・考）

| 項目 | 内容 |
|---|---|
| ID | `face.mon.link` |
| 使う画面 | 会話、出会い、ミニゲーム |
| 用途 | 会話や結果発表で感情を表す |
| ファイル名 | `mon_link_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x512（シート 2048x512） |
| 縦横比 | 4:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/link.webp` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of "リンクモン" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-054　ミラ博士 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.dr_mira` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `dr_mira_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/dr_mira.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/dr_mira.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "ミラ博士", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-055　お母さん 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.mother` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `mother_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_mother.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_mother.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "お母さん", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-056　店員ハナ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.clerk` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `clerk_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_clerk.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_clerk.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "店員ハナ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-057　農家ゲン 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.farmer` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `farmer_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_farmer.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_farmer.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "農家ゲン", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-058　配送係ソラ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.courier` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `courier_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_courier.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_courier.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "配送係ソラ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-059　助手カイ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.assistant` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `assistant_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_assistant.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_assistant.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "助手カイ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-060　農家ミドリ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.farmerw` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `farmerw_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_farmerw.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_farmerw.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "農家ミドリ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-061　農業会社タケダ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.manager` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `manager_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_manager.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_manager.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "農業会社タケダ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-062　配送担当アカネ 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.driver` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `driver_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_driver.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_driver.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "配送担当アカネ", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-063　市場マル 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.seller` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `seller_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_seller.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_seller.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "市場マル", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-064　ウメおばあちゃん 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.grandma` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `grandma_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_grandma.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_grandma.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "ウメおばあちゃん", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-065　研究者シズク 表情差分

| 項目 | 内容 |
|---|---|
| ID | `face.npc.researcher` |
| 使う画面 | 会話 |
| 用途 | 会話中の表情変化（喜・困・驚） |
| ファイル名 | `researcher_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 3コマ 512x640 |
| 縦横比 | 12:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_researcher.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_researcher.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "研究者シズク", same outfit and art style, transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-066　主人公 表情差分（男女・喜/困/驚/考）

| 項目 | 内容 |
|---|---|
| ID | `face.hero` |
| 使う画面 | 会話、HUD |
| 用途 | 主人公の感情表現 |
| ファイル名 | `hero_{boy|girl}_faces.webp` |
| 保存先 | `public/assets/faces/` |
| 解像度 | 4コマ 512x640 |
| 縦横比 | 16:5 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/hero_boy.webp`、`assets/chars/hero_girl.webp` |
| 現在の仮表示 | 既存画像 `assets/chars/hero_boy.webp` を代わりに表示（画面例：`artifacts/screenshots/after/06_npc_talk.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Expression sheet of the protagonist bust-up: happy, worried, surprised, thinking. Red jacket, brown hair (recolored in game). Transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### キャラクター追加ポーズ（1件）

#### B-067　テックモン 案内ポーズ（本を読む・タブレット・指さし）

| 項目 | 内容 |
|---|---|
| ID | `char.tech.guide` |
| 使う画面 | もちもの、ミラリンク、ヒント |
| 用途 | 画面のナビゲーター |
| ファイル名 | `tech_guide_{book|tablet|point}.webp` |
| 保存先 | `public/assets/chars/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/monsters/tech.webp`、`docs/design/2026-11-30/05_common_ui.png` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Three separate images of the existing robot monster Techmon: reading a book, holding a tablet with a lab coat, pointing with one hand. Transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 背景（室内・地域・ビフォーアフター）（12件）

#### A-068　主人公の自宅（室内・朝）

| 項目 | 内容 |
|---|---|
| ID | `bg.home` |
| 使う画面 | 自宅の朝、手紙 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `home.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/03_letter.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: cozy kid bedroom in the morning, big window with a green valley town, wooden shelves, bed, desk with a sealed letter, warm sunlight. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-069　ミラモン研究所（室内）

| 項目 | 内容 |
|---|---|
| ID | `bg.lab` |
| 使う画面 | 研究所での相棒選び、マイ研究所 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `lab.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/05_starter.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: bright monster research lab interior under a glass dome, holographic monitors, capsule tubes, plants, blue-white palette. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-070　ミラリンク装置の部屋

| 項目 | 内容 |
|---|---|
| ID | `bg.miralink` |
| 使う画面 | ミラリンク |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `miralink.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/17_miralink.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: a futuristic lab room with two glowing capsule pods facing each other and a central link core, empty of characters. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-071　ワールドマップ（イラスト地図）

| 項目 | 内容 |
|---|---|
| ID | `bg.worldmap` |
| 使う画面 | ワールドマップ |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `worldmap.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | CSS/SVG で簡易表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: illustrated fantasy adventure map of one big island: a starting town, green farmland, a water valley with waterfall, a volcanic power mountain, a harbor, a tech city, a life island, a recovery town, a central future city, a golden city; no labels. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-072　グリーンランド（解決前）

| 項目 | 内容 |
|---|---|
| ID | `bg.greenland.before` |
| 使う画面 | ステージ出発、結果画面 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `greenland_before.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/11d_board_review.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: farmland region with dry cracked fields, a dried channel, an almost empty market. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-073　グリーンランド（解決後）

| 項目 | 内容 |
|---|---|
| ID | `bg.greenland.after` |
| 使う画面 | 結果画面、住民のお礼 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `greenland_after.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/11d_board_review.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: the same farmland revived: green fields, flowing channels with a water wheel, trucks, a busy market. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-074　配送センター内部（故障中）

| 項目 | 内容 |
|---|---|
| ID | `bg.delivery.inside` |
| 使う画面 | 配送センター調査 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `delivery_inside.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Background illustration, no characters, no text: inside a logistics center with a stopped conveyor belt, red error lamp, piles of boxes. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-075　ミラマート店内

| 項目 | 内容 |
|---|---|
| ID | `bg.shop` |
| 使う画面 | ミラマート |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `shop.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Background illustration, no characters, no text: inside a cheerful general store with shelves of tools, snacks and decorations, warm lights. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-076　アクアバレー（解決前）

| 項目 | 内容 |
|---|---|
| ID | `bg.aquavalley.before` |
| 使う画面 | ステージ出発 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `aquavalley_before.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/21_stage2_plan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Background illustration, no characters, no text: a river valley village with a muddy river and leaking pipes. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-077　アクアバレー（解決後）

| 項目 | 内容 |
|---|---|
| ID | `bg.aquavalley.after` |
| 使う画面 | 結果画面 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `aquavalley_after.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/21_stage2_plan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Background illustration, no characters, no text: the same valley with a clear river, purification plant and happy villagers. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-078　ボルトマウンテン（解決前）

| 項目 | 内容 |
|---|---|
| ID | `bg.voltmountain.before` |
| 使う画面 | ステージ出発 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `voltmountain_before.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/22_stage3_plan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Background illustration, no characters, no text: a mountain town at dusk with dark windows and an old power plant. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-079　ボルトマウンテン（解決後）

| 項目 | 内容 |
|---|---|
| ID | `bg.voltmountain.after` |
| 使う画面 | 結果画面 |
| 用途 | 画面背景（UIはこの上に重ねる） |
| ファイル名 | `voltmountain_after.jpg` |
| 保存先 | `public/assets/bg/` |
| 解像度 | 1920x1080 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/`、`assets/bg/title.jpg（色調）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/22_stage3_plan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Background illustration, no characters, no text: the same town lit at night, solar panels and wind turbines. Leave calm areas for UI panels. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 施設イラスト（配置・実行画面）（2件）

#### A-080　施設：水道管

| 項目 | 内容 |
|---|---|
| ID | `fac.pipe` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `pipe.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | UIアイコン（wrench）を表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a water pipe network with valves. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-081　施設：発電所

| 項目 | 内容 |
|---|---|
| ID | `fac.powerplant` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `powerplant.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | UIアイコン（bolt）を表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a small mountain power plant. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### アイテム・商品（2件）

#### B-082　アイテム：ミラベリー

| 項目 | 内容 |
|---|---|
| ID | `item.berry` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `berry.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:berry）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ミラベリー. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-083　アイテム：きらきら小石

| 項目 | 内容 |
|---|---|
| ID | `item.pebble` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `pebble.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:pebble）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: きらきら小石. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 技術図鑑・ミラリンク発見（2件）

#### A-084　技術図鑑：遠隔医療

| 項目 | 内容 |
|---|---|
| ID | `tech.cure-link` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `cure-link.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "遠隔医療" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-085　技術図鑑：医療物資輸送

| 項目 | 内容 |
|---|---|
| ID | `tech.cure-logi` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `cure-logi.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "医療物資輸送" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 報酬演出（1件）

#### B-086　クエストクリア報酬（リボン・メダル・宝箱）

| 項目 | 内容 |
|---|---|
| ID | `reward.badge` |
| 使う画面 | 報酬画面 |
| 用途 | クリア演出の装飾 |
| ファイル名 | `reward_set.webp` |
| 保存先 | `public/assets/ui/` |
| 解像度 | 1024x512 |
| 縦横比 | 2:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（⑥報酬）` |
| 現在の仮表示 | UIアイコン（star）を表示（画面例：`artifacts/screenshots/after/14_success.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Set of reward decorations on transparent background: a golden ribbon banner, a medal, an open treasure chest with light, EXP gem, coin pile. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### ミニゲーム素材（10件）

#### A-087　ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚）

| 項目 | 内容 |
|---|---|
| ID | `mg.machine` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `machine.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Game asset on transparent background: a delivery conveyor machine front view with gear sockets, a red error lamp; second image running with green lamp. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-088　ミニゲーム素材：歯車（大）

| 項目 | 内容 |
|---|---|
| ID | `mg.gear_l` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `gear_l.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a large golden gear. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-089　ミニゲーム素材：歯車（中）

| 項目 | 内容 |
|---|---|
| ID | `mg.gear_m` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `gear_m.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a medium golden gear. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-090　ミニゲーム素材：歯車（小）

| 項目 | 内容 |
|---|---|
| ID | `mg.gear_s` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `gear_s.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a small silver gear. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-091　ミニゲーム素材：ボルト

| 項目 | 内容 |
|---|---|
| ID | `mg.bolt` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `bolt.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a hex bolt. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-092　ミニゲーム素材：ケーブル

| 項目 | 内容 |
|---|---|
| ID | `mg.cable` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `cable.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a red power cable with plug. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-093　ミニゲーム素材：水路パーツ

| 項目 | 内容 |
|---|---|
| ID | `mg.pipe_parts` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `pipe_parts.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: water channel pieces: straight, corner, T. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-094　ミニゲーム素材：回路パネル

| 項目 | 内容 |
|---|---|
| ID | `mg.circuit` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `circuit.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: circuit wire panels and a battery and a bulb. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-095　ミニゲーム素材：氷の結晶

| 項目 | 内容 |
|---|---|
| ID | `mg.ice` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `ice.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: a glowing ice crystal. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-096　ミニゲーム素材：ドローン部品

| 項目 | 内容 |
|---|---|
| ID | `mg.drone_parts` |
| 使う画面 | 修理・水路・回路・氷・組立ミニゲーム |
| 用途 | ミニゲームの機械・部品（現在はSVGで代用） |
| ファイル名 | `drone_parts.webp` |
| 保存先 | `public/assets/minigame/` |
| 解像度 | 512x512 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/02_delivery_center_sequence.png（④修理）` |
| 現在の仮表示 | SVG で描いた簡易図形（画面例：`artifacts/screenshots/after/07_repair.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game asset on transparent background: propeller, battery, camera parts. Clean, readable, cel shaded. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 地域イラスト（ワールドマップ）（10件）

#### A-097　地域イラスト：ミラタウン

| 項目 | 内容 |
|---|---|
| ID | `region.prologue` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `prologue.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Scenic illustration of the game region "ミラタウン" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-098　地域イラスト：グリーンランド

| 項目 | 内容 |
|---|---|
| ID | `region.stage01` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage01.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Scenic illustration of the game region "グリーンランド" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-099　地域イラスト：アクアバレー

| 項目 | 内容 |
|---|---|
| ID | `region.stage02` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage02.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Scenic illustration of the game region "アクアバレー" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-100　地域イラスト：ボルトマウンテン

| 項目 | 内容 |
|---|---|
| ID | `region.stage03` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage03.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Scenic illustration of the game region "ボルトマウンテン" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-101　地域イラスト：トレードポート

| 項目 | 内容 |
|---|---|
| ID | `region.stage04` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage04.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "トレードポート" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-102　地域イラスト：テックシティ・クラフトシティ

| 項目 | 内容 |
|---|---|
| ID | `region.stage05` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage05.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "テックシティ・クラフトシティ" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-103　地域イラスト：ライフアイランド

| 項目 | 内容 |
|---|---|
| ID | `region.stage06` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage06.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "ライフアイランド" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-104　地域イラスト：リカバリータウン

| 項目 | 内容 |
|---|---|
| ID | `region.stage07` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage07.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "リカバリータウン" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-105　地域イラスト：ミラセントラル

| 項目 | 内容 |
|---|---|
| ID | `region.stage08` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `stage08.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "ミラセントラル" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### C-106　地域イラスト：ゴールドシティ

| 項目 | 内容 |
|---|---|
| ID | `region.bonus` |
| 使う画面 | ワールドマップ（地域パネル）、ステージ出発 |
| 用途 | 地域を選んだときの紹介イラスト |
| ファイル名 | `bonus.webp` |
| 保存先 | `public/assets/regions/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ワールドマップ右パネル）` |
| 現在の仮表示 | 既存画像 `assets/bg/title.jpg` を代わりに表示（画面例：`artifacts/screenshots/after/09_worldmap.png`） |
| 優先度 | C |

ChatGPT への指示：

```text
Scenic illustration of the game region "ゴールドシティ" showing its landmark and theme, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 企業図鑑（5件）

#### B-107　企業図鑑：クボタ（実在）

| 項目 | 内容 |
|---|---|
| ID | `company.kubota` |
| 使う画面 | 企業図鑑 |
| 用途 | 企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする） |
| ファイル名 | `kubota.webp` |
| 保存先 | `public/assets/companies/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（企業タブ）` |
| 現在の仮表示 | UIアイコン（company）を表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Generic illustration of smart agriculture: autonomous tractor and farm data on a tablet. Do not draw any real company logo, brand name, real person or real product design. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-108　企業図鑑：サカタのタネ（実在）

| 項目 | 内容 |
|---|---|
| ID | `company.sakata` |
| 使う画面 | 企業図鑑 |
| 用途 | 企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする） |
| ファイル名 | `sakata.webp` |
| 保存先 | `public/assets/companies/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（企業タブ）` |
| 現在の仮表示 | UIアイコン（company）を表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Generic illustration of seed breeding: seed packets, a greenhouse and colorful vegetables. Do not draw any real company logo, brand name, real person or real product design. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-109　企業図鑑：ニチレイロジグループ（実在）

| 項目 | 内容 |
|---|---|
| ID | `company.nichirei_logi` |
| 使う画面 | 企業図鑑 |
| 用途 | 企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする） |
| ファイル名 | `nichirei_logi.webp` |
| 保存先 | `public/assets/companies/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（企業タブ）` |
| 現在の仮表示 | UIアイコン（company）を表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Generic illustration of cold chain logistics: a refrigerated warehouse and refrigerated trucks. Do not draw any real company logo, brand name, real person or real product design. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-110　企業図鑑：ミラエナジー（架空）

| 項目 | 内容 |
|---|---|
| ID | `company.mira_energy` |
| 使う画面 | 企業図鑑 |
| 用途 | 企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする） |
| ファイル名 | `mira_energy.webp` |
| 保存先 | `public/assets/companies/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（企業タブ）` |
| 現在の仮表示 | UIアイコン（company）を表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Generic illustration of a fictional clean energy company with solar panels and wind turbines. Do not draw any real company logo, brand name, real person or real product design. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-111　企業図鑑：ミラロジテック（架空）

| 項目 | 内容 |
|---|---|
| ID | `company.mira_logitech` |
| 使う画面 | 企業図鑑 |
| 用途 | 企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする） |
| ファイル名 | `mira_logitech.webp` |
| 保存先 | `public/assets/companies/` |
| 解像度 | 768x432 |
| 縦横比 | 16:9 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（企業タブ）` |
| 現在の仮表示 | UIアイコン（company）を表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Generic illustration of a fictional logistics robot company. Do not draw any real company logo, brand name, real person or real product design. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

---

## 3. 音声
BGM/SE は WebAudio で合成（著作権フリー）。正式BGMを入れる場合は `public/assets/audio/` に置き `src/core/audio.ts` で差し替え。
