# 制作計画（ChatGPT で次に作る素材）— 2026-12-11

> 自動生成（`npm run assets:docs`）。詳細な指示は各カテゴリのファイル、全件は `registry.csv` / `registry.json`。
> **必須**＝本編で必ず通る画面に出る素材、**追加**＝完成度を高める素材（なくても進行できる）。

| グループ | 不足（必須/追加） | 保存先フォルダ | サイズ | 画風・条件 | 参考 |
|---|---|---|---|---|---|
| ミラモンの残りの進化形態 | 13（13/0） | public/assets/monsters/ | 1024x1024 → 長辺720 | 第1形態と同じ向き・全身・透過。第2は第1と第3の中間、第3は大きく堂々と（顔・配色・特徴を維持） | part2_monsters の原画と monsters_sheet.png |
| 第2・3ステージのジオラマ背景 | 2（2/0） | public/assets/bg/ | 2400x420 | 横長パノラマ・下部に施設を並べる平地 | part3 の 21_s2_result / 31_s3_result |
| 各ステージの施設・設備 | 3（3/0） | public/assets/facilities/ | 768x768 | 3/4見下ろし・既存の建物と同じ画風・透過 | part2b の buildings と facilities |
| 課題解決ボードの不足イラスト | 12（12/0） | public/assets/cards/ | 512x384 / 512x512 / 256x256 | カード用アイコン・読みやすい単純な構図 | docs/design/2026-11-30/01_problem_board.png と取り込み済みカード |
| 室内背景（自宅・研究所・ミラリンク装置・ショップ） | 1（1/0） | public/assets/bg/ | 1920x1080 | 1920×1080・UIを置く余白・キャラなし | part3 の 03_letter / 05_starter / 17_miralink / 19_shop |
| ワールドマップ・地域イラスト | 17（11/6） | public/assets/bg/ public/assets/v6/restore/ public/assets/regions/ | 1920x1080 / 1280x720 / 768x432 | 文字なしのイラスト地図・地域ごとの一枚絵 | part3 の 04_worldmap |
| 解決前後の世界（背景） | 6（6/0） | public/assets/bg/ | 1920x1080 | 1920×1080・解決前と後で同じ構図 | part3 の 13_s1_restored など |
| 主人公・NPC・ミラモンの歩行スプライト | 26（0/26） | public/assets/sprites/ | 各 360px高 / 各コマ 256x320 × 4方向 × 4コマ / 512x512 | 4方向×4コマのシート・2.5頭身・同じ縮尺 | part2b の boy_front/back/side と characters_sheet.png |
| 表情差分（NPC・主人公・ミラモン） | 25（0/25） | public/assets/faces/ | 4コマ 512x512（シート 2048x512） / 3コマ 512x640 / 4コマ 512x640 | バストアップ・喜/困/驚(/考) | part2b の characters |
| ミニゲーム素材 | 10（0/10） | public/assets/minigame/ | 512x512 | 部品単体・透過 | part3 の 02_delivery_steps・07_repair |
| アイテム・報酬 | 7（2/5） | public/assets/items/ public/assets/ui/ | 256x256 / 1024x512 / 1600x1000 | 256px アイコン・透過 | part2b の items |
| 技術・企業 | 5（0/5） | public/assets/companies/ | 768x432 | 技術の様子が分かる一枚絵（実在企業はロゴ・人物・商品なし） | part3 の zukan 技術・企業タブ |
| 技術発見・進化・クリアの演出 | 3（0/3） | public/assets/fx/ | 1024x1024 / 1920x1080 | 透過オーバーレイ | part3 の 17_miralink・18_evolution・03_reward |
| エンディング画像 | 3（3/0） | public/assets/ending/ public/assets/v6/bg/ | 1920x1080 / 1600x1000 / 1280x720 | 一枚絵・修了証の台紙 | part3 の 40_ending_1〜5 |
| キャラクター追加ポーズ | 26（0/26） | public/assets/chars/ public/assets/v6/npc/ | 768x768 / 512x512 | 透過・既存キャラと同じ画風 | part2b |

## グループ別の不足一覧

### ミラモンの残りの進化形態（13）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | B | `mon.ener.3` | エネルモン 第3形態「ライジンボルト」 | `public/assets/monsters/ener_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.seed.3` | シードモン 第3形態「フローラジェネシス」 | `public/assets/monsters/seed_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.dro.2` | ドロモン 第2形態「ドロフライ」 | `public/assets/monsters/dro_2.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.dro.3` | ドロモン 第3形態「ドロスカイ」 | `public/assets/monsters/dro_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.friz.3` | フリズモン 第3形態「グレイシア」 | `public/assets/monsters/friz_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.gear.2` | ギアモン 第2形態「ギアロック」 | `public/assets/monsters/gear_2.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.gear.3` | ギアモン 第3形態「ギアタイタン」 | `public/assets/monsters/gear_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.coin.2` | コインモン 第2形態「ゴルディア」 | `public/assets/monsters/coin_2.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.coin.3` | コインモン 第3形態「トレジャーレオン」 | `public/assets/monsters/coin_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.cure.2` | キュアモン 第2形態「キュアベル」 | `public/assets/monsters/cure_2.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.cure.3` | キュアモン 第3形態「セラフィキュア」 | `public/assets/monsters/cure_3.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.link.2` | リンクモン 第2形態「リンクウィング」 | `public/assets/monsters/link_2.webp` | 1024x1024 → 長辺720・透過 |
| 必須 | B | `mon.link.3` | リンクモン 第3形態「スカイリンク」 | `public/assets/monsters/link_3.webp` | 1024x1024 → 長辺720・透過 |

### 第2・3ステージのジオラマ背景（2）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `diorama.stage02` | ジオラマ背景：アクアバレー | `public/assets/bg/diorama_stage02.jpg` | 2400x420 |
| 必須 | A | `diorama.stage03` | ジオラマ背景：ボルトマウンテン | `public/assets/bg/diorama_stage03.jpg` | 2400x420 |

### 各ステージの施設・設備（3）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `fac.powerplant` | 施設：発電所 | `public/assets/facilities/powerplant.webp` | 768x768・透過 |
| 必須 | A | `fac.hydro` | 施設：水力発電所 | `public/assets/facilities/hydro.webp` | 768x768・透過 |
| 必須 | A | `fac.town` | 施設：ボルトマウンテンの町（夜） | `public/assets/facilities/town.webp` | 768x768・透過 |

### 課題解決ボードの不足イラスト（12）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `card.ev.night` | 証拠カード：夜の停電 | `public/assets/cards/ev_night.webp` | 512x384 |
| 必須 | A | `card.sol.forest` | 解決カード：森を畑にする（よくない案） | `public/assets/cards/sol_forest.webp` | 512x384 |
| 必須 | A | `card.sol.routeA` | 解決カード：森をぬける近道（よくない案） | `public/assets/cards/sol_routeA.webp` | 512x384 |
| 必須 | A | `icon.local.water` | 村の人の協力：村の古いポンプを住民と直す | `public/assets/cards/local_water.webp` | 512x512 |
| 必須 | A | `icon.local.farm` | 村の人の協力：農家さんの手作業を増やす | `public/assets/cards/local_farm.webp` | 512x512 |
| 必須 | A | `icon.local.storage` | 村の人の協力：日かげの倉庫に入れかえる | `public/assets/cards/local_storage.webp` | 512x512 |
| 必須 | A | `icon.local.delivery` | 村の人の協力：農家の軽トラックを借りる | `public/assets/cards/local_delivery.webp` | 512x512 |
| 必須 | B | `card.map.sick` | 因果マップのカード：体調をくずす | `public/assets/cards/map_sick.webp` | 256x256・透過 |
| 必須 | B | `card.map.waste` | 因果マップのカード：ムダ | `public/assets/cards/map_waste.webp` | 256x256・透過 |
| 必須 | B | `card.map.dark` | 因果マップのカード：夜道が暗い | `public/assets/cards/map_dark.webp` | 256x256・透過 |
| 必須 | B | `stake.clinic` | 関係者：診療所 | `public/assets/cards/stake_clinic.webp` | 384x384・透過 |
| 必須 | B | `stake.plant` | 関係者：発電所 | `public/assets/cards/stake_plant.webp` | 384x384・透過 |

### 室内背景（自宅・研究所・ミラリンク装置・ショップ）（1）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `bg.lab` | ミラモン研究所（室内） | `public/assets/bg/lab.jpg` | 1920x1080 |

### ワールドマップ・地域イラスト（17）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `bg.worldmap` | ワールドマップ（イラスト地図） | `public/assets/bg/worldmap.jpg` | 1920x1080 |
| 必須 | B | `v6.recovery.stage04.before` | v6 回復前：トレードポート | `public/assets/v6/restore/stage04_before.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage04.after` | v6 回復後：トレードポート | `public/assets/v6/restore/stage04_after.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage05.before` | v6 回復前：テックシティ・クラフトシティ | `public/assets/v6/restore/stage05_before.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage05.after` | v6 回復後：テックシティ・クラフトシティ | `public/assets/v6/restore/stage05_after.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage06.before` | v6 回復前：ライフアイランド | `public/assets/v6/restore/stage06_before.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage06.after` | v6 回復後：ライフアイランド | `public/assets/v6/restore/stage06_after.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage07.before` | v6 回復前：リカバリータウン | `public/assets/v6/restore/stage07_before.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage07.after` | v6 回復後：リカバリータウン | `public/assets/v6/restore/stage07_after.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage08.before` | v6 回復前：ミラセントラル | `public/assets/v6/restore/stage08_before.webp` | 1280x720 |
| 必須 | B | `v6.recovery.stage08.after` | v6 回復後：ミラセントラル | `public/assets/v6/restore/stage08_after.webp` | 1280x720 |
| 追加 | C | `region.stage04` | 地域イラスト：トレードポート | `public/assets/regions/stage04.webp` | 768x432 |
| 追加 | C | `region.stage05` | 地域イラスト：テックシティ・クラフトシティ | `public/assets/regions/stage05.webp` | 768x432 |
| 追加 | C | `region.stage06` | 地域イラスト：ライフアイランド | `public/assets/regions/stage06.webp` | 768x432 |
| 追加 | C | `region.stage07` | 地域イラスト：リカバリータウン | `public/assets/regions/stage07.webp` | 768x432 |
| 追加 | C | `region.stage08` | 地域イラスト：ミラセントラル | `public/assets/regions/stage08.webp` | 768x432 |
| 追加 | C | `region.bonus` | 地域イラスト：ゴールドシティ | `public/assets/regions/bonus.webp` | 768x432 |

### 解決前後の世界（背景）（6）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `bg.greenland.before` | グリーンランド（解決前） | `public/assets/bg/greenland_before.jpg` | 1920x1080 |
| 必須 | A | `bg.greenland.after` | グリーンランド（解決後） | `public/assets/bg/greenland_after.jpg` | 1920x1080 |
| 必須 | A | `bg.aquavalley.before` | アクアバレー（解決前） | `public/assets/bg/aquavalley_before.jpg` | 1920x1080 |
| 必須 | A | `bg.aquavalley.after` | アクアバレー（解決後） | `public/assets/bg/aquavalley_after.jpg` | 1920x1080 |
| 必須 | A | `bg.voltmountain.before` | ボルトマウンテン（解決前） | `public/assets/bg/voltmountain_before.jpg` | 1920x1080 |
| 必須 | A | `bg.voltmountain.after` | ボルトマウンテン（解決後） | `public/assets/bg/voltmountain_after.jpg` | 1920x1080 |

### 主人公・NPC・ミラモンの歩行スプライト（26）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | A | `sprite.npc.chibi` | NPC 探索用ちびキャラ（12人・正面） | `public/assets/sprites/npc_<id>_chibi.webp` | 各 360px高・透過 |
| 追加 | B | `sprite.hero.walk` | 主人公 移動スプライト（男女・4方向×4コマ） | `public/assets/sprites/hero_{boy|girl}_walk.webp` | 各コマ 256x320 × 4方向 × 4コマ・透過 |
| 追加 | B | `sprite.work.tech` | 作業ポーズ：tech（透過・1枚） | `public/assets/sprites/work_tech.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.agri` | 作業ポーズ：agri（透過・1枚） | `public/assets/sprites/work_agri.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.ener` | 作業ポーズ：ener（透過・1枚） | `public/assets/sprites/work_ener.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.logi` | 作業ポーズ：logi（透過・1枚） | `public/assets/sprites/work_logi.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.aqua` | 作業ポーズ：aqua（透過・1枚） | `public/assets/sprites/work_aqua.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.seed` | 作業ポーズ：seed（透過・1枚） | `public/assets/sprites/work_seed.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.dro` | 作業ポーズ：dro（透過・1枚） | `public/assets/sprites/work_dro.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.friz` | 作業ポーズ：friz（透過・1枚） | `public/assets/sprites/work_friz.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.gear` | 作業ポーズ：gear（透過・1枚） | `public/assets/sprites/work_gear.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.coin` | 作業ポーズ：coin（透過・1枚） | `public/assets/sprites/work_coin.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.cure` | 作業ポーズ：cure（透過・1枚） | `public/assets/sprites/work_cure.webp` | 512x512・透過 |
| 追加 | B | `sprite.work.link` | 作業ポーズ：link（透過・1枚） | `public/assets/sprites/work_link.webp` | 512x512・透過 |
| 追加 | C | `sprite.mon.tech` | テックモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_tech_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.agri` | アグリモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_agri_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.ener` | エネルモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_ener_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.logi` | ロジモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_logi_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.aqua` | アクアモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_aqua_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.seed` | シードモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_seed_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.dro` | ドロモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_dro_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.friz` | フリズモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_friz_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.gear` | ギアモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_gear_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.coin` | コインモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_coin_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.cure` | キュアモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_cure_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |
| 追加 | C | `sprite.mon.link` | リンクモン 探索用スプライト（4方向・歩き） | `public/assets/sprites/mon_link_walk.webp` | 各コマ 192x192 × 4方向 × 4コマ（シート 768x768）・透過 |

### 表情差分（NPC・主人公・ミラモン）（25）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | C | `face.mon.tech` | テックモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_tech_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.agri` | アグリモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_agri_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.ener` | エネルモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_ener_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.logi` | ロジモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_logi_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.aqua` | アクアモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_aqua_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.seed` | シードモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_seed_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.dro` | ドロモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_dro_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.friz` | フリズモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_friz_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.gear` | ギアモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_gear_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.coin` | コインモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_coin_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.cure` | キュアモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_cure_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.mon.link` | リンクモン 表情差分（喜・困・驚・考） | `public/assets/faces/mon_link_faces.webp` | 4コマ 512x512（シート 2048x512）・透過 |
| 追加 | C | `face.npc.dr_mira` | ミラ博士 表情差分 | `public/assets/faces/dr_mira_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.mother` | お母さん 表情差分 | `public/assets/faces/mother_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.clerk` | 店員ハナ 表情差分 | `public/assets/faces/clerk_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.farmer` | 農家ゲン 表情差分 | `public/assets/faces/farmer_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.courier` | 配送係ソラ 表情差分 | `public/assets/faces/courier_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.assistant` | 助手カイ 表情差分 | `public/assets/faces/assistant_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.farmerw` | 農家ミドリ 表情差分 | `public/assets/faces/farmerw_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.manager` | 農業会社タケダ 表情差分 | `public/assets/faces/manager_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.driver` | 配送担当アカネ 表情差分 | `public/assets/faces/driver_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.seller` | 市場マル 表情差分 | `public/assets/faces/seller_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.grandma` | ウメおばあちゃん 表情差分 | `public/assets/faces/grandma_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.npc.researcher` | 研究者シズク 表情差分 | `public/assets/faces/researcher_faces.webp` | 3コマ 512x640・透過 |
| 追加 | C | `face.hero` | 主人公 表情差分（男女・喜/困/驚/考） | `public/assets/faces/hero_{boy|girl}_faces.webp` | 4コマ 512x640・透過 |

### ミニゲーム素材（10）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | A | `mg.machine` | ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚） | `public/assets/minigame/machine.webp` | 512x512・透過 |
| 追加 | B | `mg.gear_l` | ミニゲーム素材：歯車（大） | `public/assets/minigame/gear_l.webp` | 512x512・透過 |
| 追加 | B | `mg.gear_m` | ミニゲーム素材：歯車（中） | `public/assets/minigame/gear_m.webp` | 512x512・透過 |
| 追加 | B | `mg.gear_s` | ミニゲーム素材：歯車（小） | `public/assets/minigame/gear_s.webp` | 512x512・透過 |
| 追加 | B | `mg.bolt` | ミニゲーム素材：ボルト | `public/assets/minigame/bolt.webp` | 512x512・透過 |
| 追加 | B | `mg.cable` | ミニゲーム素材：ケーブル | `public/assets/minigame/cable.webp` | 512x512・透過 |
| 追加 | B | `mg.pipe_parts` | ミニゲーム素材：水路パーツ | `public/assets/minigame/pipe_parts.webp` | 512x512・透過 |
| 追加 | B | `mg.circuit` | ミニゲーム素材：回路パネル | `public/assets/minigame/circuit.webp` | 512x512・透過 |
| 追加 | B | `mg.ice` | ミニゲーム素材：氷の結晶 | `public/assets/minigame/ice.webp` | 512x512・透過 |
| 追加 | B | `mg.drone_parts` | ミニゲーム素材：ドローン部品 | `public/assets/minigame/drone_parts.webp` | 512x512・透過 |

### アイテム・報酬（7）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | B | `item.berry` | アイテム：ミラベリー | `public/assets/items/berry.webp` | 256x256・透過 |
| 必須 | B | `item.pebble` | アイテム：きらきら小石 | `public/assets/items/pebble.webp` | 256x256・透過 |
| 追加 | B | `reward.badge` | クエストクリア報酬（リボン・メダル・宝箱） | `public/assets/ui/reward_set.webp` | 1024x512・透過 |
| 追加 | B | `ui.knowledge.book` | 図鑑「社会の攻略本」の本の枠 | `public/assets/ui/knowledge_book.webp` | 1600x1000 |
| 追加 | B | `ui.request.board` | 住民の依頼の掲示板（木の板・空白の紙） | `public/assets/ui/request_board.webp` | 1600x1000 |
| 追加 | B | `item.work_gloves` | 作業グローブ（装備アイテム） | `public/assets/items/work_gloves.webp` | 512x512・透過 |
| 追加 | B | `ui.evo.challenge` | 進化チャレンジの枠（光る問題パネル） | `public/assets/ui/evo_challenge.webp` | 1200x800 |

### 技術・企業（5）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | B | `company.kubota` | 企業図鑑：クボタ（実在） | `public/assets/companies/kubota.webp` | 768x432 |
| 追加 | B | `company.sakata` | 企業図鑑：サカタのタネ（実在） | `public/assets/companies/sakata.webp` | 768x432 |
| 追加 | B | `company.nichirei_logi` | 企業図鑑：ニチレイロジグループ（実在） | `public/assets/companies/nichirei_logi.webp` | 768x432 |
| 追加 | B | `company.mira_energy` | 企業図鑑：ミラエナジー（架空） | `public/assets/companies/mira_energy.webp` | 768x432 |
| 追加 | B | `company.mira_logitech` | 企業図鑑：ミラロジテック（架空） | `public/assets/companies/mira_logitech.webp` | 768x432 |

### 技術発見・進化・クリアの演出（3）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | B | `fx.discovery` | 技術発見の演出（光・リング） | `public/assets/fx/discovery.webp` | 1024x1024・透過 |
| 追加 | B | `fx.evolve` | 進化の演出（光の柱） | `public/assets/fx/evolve.webp` | 1024x1024・透過 |
| 追加 | B | `fx.clear` | クエストクリアの演出（紙吹雪・リボン） | `public/assets/fx/clear.webp` | 1920x1080・透過 |

### エンディング画像（3）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 必須 | A | `ending.illust` | エンディングの一枚絵（主人公と仲間たち） | `public/assets/ending/ending_main.jpg` | 1920x1080 |
| 必須 | B | `ending.certificate` | 冒険修了証の台紙（飾り枠） | `public/assets/ending/certificate_frame.webp` | 1600x1000・透過 |
| 必須 | B | `v6.ending.bg` | v6 エンディングの背景 | `public/assets/v6/bg/ending.webp` | 1280x720 |

### キャラクター追加ポーズ（26）

| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|---|---|
| 追加 | B | `char.tech.guide` | テックモン 案内ポーズ（本を読む・タブレット・指さし） | `public/assets/chars/tech_guide_{book|tablet|point}.webp` | 768x768・透過 |
| 追加 | B | `v6.npc.stage04.beach` | v6 住民：浜の清掃ボランティアのナミさん | `public/assets/v6/npc/stage04_beach.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage04.river` | v6 住民：川の見守り係のセキさん | `public/assets/v6/npc/stage04_river.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage04.harbor` | v6 住民：漁師のハマさん | `public/assets/v6/npc/stage04_harbor.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage04.center` | v6 住民：回収センターのリサさん | `public/assets/v6/npc/stage04_center.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage04.plaza` | v6 住民：祭りの実行委員のコウくん | `public/assets/v6/npc/stage04_plaza.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage05.orders` | v6 住民：受付のミカさん | `public/assets/v6/npc/stage05_orders.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage05.assembly` | v6 住民：職人のテツさん | `public/assets/v6/npc/stage05_assembly.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage05.inspect` | v6 住民：検品係のユイさん | `public/assets/v6/npc/stage05_inspect.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage05.packing` | v6 住民：出荷係のゴウさん | `public/assets/v6/npc/stage05_packing.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage05.shop` | v6 住民：おもちゃ屋のハルさん | `public/assets/v6/npc/stage05_shop.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage06.clinic` | v6 住民：看護師のマキさん | `public/assets/v6/npc/stage06_clinic.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage06.port` | v6 住民：船長のカジさん | `public/assets/v6/npc/stage06_port.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage06.pharmacy` | v6 住民：薬剤師のヨシさん | `public/assets/v6/npc/stage06_pharmacy.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage06.homes` | v6 住民：おじいさんのトクさん | `public/assets/v6/npc/stage06_homes.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage06.school` | v6 住民：保健の先生のアヤ先生 | `public/assets/v6/npc/stage06_school.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage07.office` | v6 住民：防災係のオカさん | `public/assets/v6/npc/stage07_office.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage07.road` | v6 住民：工事の人のダイさん | `public/assets/v6/npc/stage07_road.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage07.homes` | v6 住民：おばあさんのフミさん | `public/assets/v6/npc/stage07_homes.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage07.shelter` | v6 住民：避難所係のサトさん | `public/assets/v6/npc/stage07_shelter.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage07.park` | v6 住民：小学生のリク | `public/assets/v6/npc/stage07_park.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage08.market` | v6 住民：市場のナナさん | `public/assets/v6/npc/stage08_market.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage08.water` | v6 住民：浄水場のミズキさん | `public/assets/v6/npc/stage08_water.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage08.power` | v6 住民：発電所のライさん | `public/assets/v6/npc/stage08_power.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage08.tower` | v6 住民：町長のセンさん | `public/assets/v6/npc/stage08_tower.webp` | 512x512・透過 |
| 追加 | B | `v6.npc.stage08.street` | v6 住民：通りがかりのジンさん | `public/assets/v6/npc/stage08_street.webp` | 512x512・透過 |
