# ASSET_REQUESTS — 画像素材の依頼一覧（ChatGPT 用）

> このファイルは `npm run assets:docs` で **自動生成** されます（元データ：`scripts/build-art-slots.mjs` → `src/data/art-slots.json`）。直接編集しないでください。
> 最終更新：2026-12-11　／　登録スロット **536件**：取得済み **325件**・未作成 **211件**（優先度A 51・B 113・C 47）

## 使い方
1. ChatGPT に「参考画像」（`design/source-art/`。キャラクター一覧シート・ミラモン一覧シート・各キャラ単体画像）と、下の **ChatGPT への指示** をそのまま渡して生成します。
2. できた画像を **保存先** のパス・ファイル名で `public/assets/` 以下に置きます（透過が必要なものは背景を透明にした PNG を WebP に変換）。
3. `npm run assets:scan`（`npm run dev` / `npm run build` でも自動実行）で検出され、画面の「イラスト準備中」の枠が自動で正式画像に切り替わります。コード変更は不要です。
4. 画像内の文字・数字は入れないでください（ゲームの正式データを UI 側で表示します）。

共通スタイル指示（すべての指示の末尾に付いています）：
> Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.

---

## 1. 取得済みの素材（いま使っている画像）

| フォルダ | 枚数 |
|---|---|
| `public/assets/bg/` | 6枚 |
| `public/assets/buildings/` | 6枚 |
| `public/assets/cards/` | 77枚 |
| `public/assets/chars/` | 20枚 |
| `public/assets/compare/` | 6枚 |
| `public/assets/facilities/` | 13枚 |
| `public/assets/items/` | 12枚 |
| `public/assets/jobs/` | 12枚 |
| `public/assets/monsters/` | 23枚 |
| `public/assets/regions/` | 4枚 |
| `public/assets/roles/` | 12枚 |
| `public/assets/techs/` | 13枚 |
| `public/assets/v4/battle_bg/` | 3枚 |
| `public/assets/v4/board/` | 28枚 |
| `public/assets/v4/bosses/` | 3枚 |
| `public/assets/v4/company/` | 7枚 |
| `public/assets/v4/fx/` | 14枚 |
| `public/assets/v4/icons/` | 20枚 |
| `public/assets/v4/invest/` | 9枚 |
| `public/assets/v4/items/` | 6枚 |
| `public/assets/v4/link/fx/` | 13枚 |
| `public/assets/v4/link/scene/` | 13枚 |
| `public/assets/v4/restore/` | 6枚 |
| `public/assets/v5/` | 13枚 |
| `public/assets/v5/mission/` | 24枚 |
| `public/assets/work/` | 1枚 |

### 2026-11-30 ChatGPT 素材パックの取り込み結果

- 候補 305 枚（Batch 239・03 66）から **107 枠を新規に充足**（Batch 92・03 15）。未使用の候補 198 枚。2026-12-02：アクアバレー施設 4 点（わき水・水道管・貯水タンク・村）を採用し、第2ステージの「水の流れ」ジオラマに配置。優先度Aの残り 51 枠。
- 進化形：第2形態 7（テックギア＋2026-12-02 正式原画準拠の6体：アグリード・ボルティア・ロジダッシュ・アクアリオ・シードリア・フリザード、比較図 `docs/asset-import/2026-12-02_evolution01_comparison.jpg`）、第3形態 4（テック・アグリ・ロジ・アクア）。未制作：第2形態 dro・gear・coin・cure・link、第3形態 ener・seed・dro・friz・gear・coin・cure・link。
- 割当の一覧：`docs/asset-requests/import_2026-11-30.md`（元データ `docs/asset-import/*.csv`）

---

## 2. 不足している素材（211件：必須 70・追加 141）

- 次に作るものの一覧（グループ別・必須/追加・枚数・サイズ・保存先・参考）：`docs/asset-requests/production_plan.md`
- 全枠の登録一覧（反映済み＋不足）：`docs/asset-requests/registry.csv`・`docs/asset-requests/registry.json`（ファイル名・保存先・解像度・縦横比・透過・指示文）
- ChatGPT が作った候補 311枚（パック305＋進化6）の使用状況：`docs/asset-requests/candidates_status.csv`

詳しい指示（使う画面・用途・参考画像・ChatGPT への指示文）はカテゴリ別のファイルにあります。表計算ソフトで編集したい場合は `docs/asset-requests/missing.csv`（1行＝1枠）を使ってください。

| カテゴリ | 件数（A/B/C） | 詳細ファイル |
|---|---|---|
| 課題解決ボードのカード絵 | 12（7/5/0） | `docs/asset-requests/board-card.md` |
| ミラモン進化形（第2・第3形態） | 13（0/13/0） | `docs/asset-requests/monster-evolution.md` |
| 探索用スプライト（歩き・ちびキャラ） | 26（1/13/12） | `docs/asset-requests/sprite.md` |
| 表情差分 | 25（0/0/25） | `docs/asset-requests/expression.md` |
| キャラクター追加ポーズ | 26（0/26/0） | `docs/asset-requests/character.md` |
| 背景（室内・地域・ビフォーアフター） | 22（15/7/0） | `docs/asset-requests/background.md` |
| 施設イラスト（配置・実行画面） | 3（3/0/0） | `docs/asset-requests/facility.md` |
| アイテム・商品 | 2（0/2/0） | `docs/asset-requests/item.md` |
| 報酬演出 | 5（0/5/0） | `docs/asset-requests/ui.md` |
| ミニゲーム素材 | 10（1/9/0） | `docs/asset-requests/minigame.md` |
| 地域イラスト（ワールドマップ） | 16（0/10/6） | `docs/asset-requests/region.md` |
| 企業図鑑 | 5（0/5/0） | `docs/asset-requests/company.md` |
| 演出（技術発見・進化・クリア） | 3（0/3/0） | `docs/asset-requests/effect.md` |
| エンディング | 3（1/2/0） | `docs/asset-requests/ending.md` |
| ミラモンの仕事・活躍シーン（12体×3） | 29（12/13/4） | `docs/asset-requests/work-scene.md` |
| ボス（v6 第4〜8） | 5（5/0/0） | `docs/asset-requests/boss.md` |

### 優先度A（まず作ってほしいもの）

| ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|
| `card.ev.night` | 証拠カード：夜の停電 | `public/assets/cards/ev_night.webp` | 512x384 |
| `card.sol.forest` | 解決カード：森を畑にする（よくない案） | `public/assets/cards/sol_forest.webp` | 512x384 |
| `card.sol.routeA` | 解決カード：森をぬける近道（よくない案） | `public/assets/cards/sol_routeA.webp` | 512x384 |
| `sprite.npc.chibi` | NPC 探索用ちびキャラ（12人・正面） | `public/assets/sprites/npc_<id>_chibi.webp` | 各 360px高・透過 |
| `bg.lab` | ミラモン研究所（室内） | `public/assets/bg/lab.jpg` | 1920x1080 |
| `bg.worldmap` | ワールドマップ（イラスト地図） | `public/assets/bg/worldmap.jpg` | 1920x1080 |
| `bg.greenland.before` | グリーンランド（解決前） | `public/assets/bg/greenland_before.jpg` | 1920x1080 |
| `bg.greenland.after` | グリーンランド（解決後） | `public/assets/bg/greenland_after.jpg` | 1920x1080 |
| `bg.aquavalley.before` | アクアバレー（解決前） | `public/assets/bg/aquavalley_before.jpg` | 1920x1080 |
| `bg.aquavalley.after` | アクアバレー（解決後） | `public/assets/bg/aquavalley_after.jpg` | 1920x1080 |
| `bg.voltmountain.before` | ボルトマウンテン（解決前） | `public/assets/bg/voltmountain_before.jpg` | 1920x1080 |
| `bg.voltmountain.after` | ボルトマウンテン（解決後） | `public/assets/bg/voltmountain_after.jpg` | 1920x1080 |
| `fac.powerplant` | 施設：発電所 | `public/assets/facilities/powerplant.webp` | 768x768・透過 |
| `fac.hydro` | 施設：水力発電所 | `public/assets/facilities/hydro.webp` | 768x768・透過 |
| `fac.town` | 施設：ボルトマウンテンの町（夜） | `public/assets/facilities/town.webp` | 768x768・透過 |
| `mg.machine` | ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚） | `public/assets/minigame/machine.webp` | 512x512・透過 |
| `ending.illust` | エンディングの一枚絵（主人公と仲間たち） | `public/assets/ending/ending_main.jpg` | 1920x1080 |
| `diorama.stage02` | ジオラマ背景：アクアバレー | `public/assets/bg/diorama_stage02.jpg` | 2400x420 |
| `diorama.stage03` | ジオラマ背景：ボルトマウンテン | `public/assets/bg/diorama_stage03.jpg` | 2400x420 |
| `work.aqua.stage01` | 仕事シーン：aqua（グリーンランド） | `public/assets/work/aqua_stage01.webp` | 1600x900 |
| `work.seed.stage01` | 仕事シーン：seed（グリーンランド） | `public/assets/work/seed_stage01.webp` | 1600x900 |
| `work.tech.stage01` | 仕事シーン：tech（グリーンランド） | `public/assets/work/tech_stage01.webp` | 1600x900 |
| `work.dro.stage01` | 仕事シーン：dro（グリーンランド） | `public/assets/work/dro_stage01.webp` | 1600x900 |
| `work.friz.stage01` | 仕事シーン：friz（グリーンランド） | `public/assets/work/friz_stage01.webp` | 1600x900 |
| `work.ener.stage01` | 仕事シーン：ener（グリーンランド） | `public/assets/work/ener_stage01.webp` | 1600x900 |
| `work.logi.stage01` | 仕事シーン：logi（グリーンランド） | `public/assets/work/logi_stage01.webp` | 1600x900 |
| `work.link.stage01` | 仕事シーン：link（グリーンランド） | `public/assets/work/link_stage01.webp` | 1600x900 |
| `scene.prologue.tech` | プロローグ：配送機械を直すテックモン | `public/assets/scenes/prologue_tech.webp` | 800x600 |
| `scene.prologue.ener` | プロローグ：電動カートを充電するエネモン | `public/assets/scenes/prologue_ener.webp` | 800x600 |
| `scene.prologue.logi` | プロローグ：箱を運んで直接届けるロジモン | `public/assets/scenes/prologue_logi.webp` | 800x600 |
| `scene.prologue.agri` | プロローグ：朝どれ野菜を届けるアグリモン | `public/assets/scenes/prologue_agri.webp` | 800x600 |
| `icon.local.water` | 村の人の協力：村の古いポンプを住民と直す | `public/assets/cards/local_water.webp` | 512x512 |
| `icon.local.farm` | 村の人の協力：農家さんの手作業を増やす | `public/assets/cards/local_farm.webp` | 512x512 |
| `icon.local.storage` | 村の人の協力：日かげの倉庫に入れかえる | `public/assets/cards/local_storage.webp` | 512x512 |
| `icon.local.delivery` | 村の人の協力：農家の軽トラックを借りる | `public/assets/cards/local_delivery.webp` | 512x512 |
| `tt.navigator` | 事前学習・企業紹介：タイムトラベル案内役（タイムトラベラー投資家の案内役、またはタイムマシンに乗ったコインモン） | `public/assets/tt/navigator.webp` | 512x512・透過 |
| `tt.era1` | 事前学習・企業紹介：時代1：ミラタウンができたころ（家や店がどんどん建つ） | `public/assets/tt/era1.webp` | 1280x720 |
| `tt.era2` | 事前学習・企業紹介：時代2：大かんばつの年（川の水が半分・ひび割れた畑） | `public/assets/tt/era2.webp` | 1280x720 |
| `tt.era3` | 事前学習・企業紹介：時代3：ロボットブーム（ロボットが売り切れ・行列） | `public/assets/tt/era3.webp` | 1280x720 |
| `tt.era4` | 事前学習・企業紹介：時代4：つながる時代（通信で町と町がつながる） | `public/assets/tt/era4.webp` | 1280x720 |
| `tt.company` | 事前学習・企業紹介：企業紹介：タイムトラベラーが「昔と今」をくらべる場面（企業ロゴ・人物写真なし） | `public/assets/tt/company.webp` | 1280x720 |
| `v6.bg.stage04` | v6 背景：トレードポート | `public/assets/v6/bg/stage04.webp` | 1280x720 |
| `v6.bg.stage05` | v6 背景：テックシティ・クラフトシティ | `public/assets/v6/bg/stage05.webp` | 1280x720 |
| `v6.bg.stage06` | v6 背景：ライフアイランド | `public/assets/v6/bg/stage06.webp` | 1280x720 |
| `v6.bg.stage07` | v6 背景：リカバリータウン | `public/assets/v6/bg/stage07.webp` | 1280x720 |
| `v6.bg.stage08` | v6 背景：ミラセントラル | `public/assets/v6/bg/stage08.webp` | 1280x720 |
| `v6.boss.dusttide` | v6 ボス：ダストタイド | `public/assets/v6/bosses/dusttide.webp` | 1024x1024・透過 |
| `v6.boss.stopgear` | v6 ボス：ストップギア | `public/assets/v6/bosses/stopgear.webp` | 1024x1024・透過 |
| `v6.boss.mistcall` | v6 ボス：ミストコール | `public/assets/v6/bosses/mistcall.webp` | 1024x1024・透過 |
| `v6.boss.stormguard` | v6 ボス：ストームガード | `public/assets/v6/bosses/stormguard.webp` | 1024x1024・透過 |
| `v6.boss.centralcore` | v6 ボス：セントラル・コア | `public/assets/v6/bosses/centralcore.webp` | 1024x1024・透過 |

---

## 3. 音声
BGM/SE は WebAudio で合成（著作権フリー）。正式BGMを入れる場合は `public/assets/audio/` に置き `src/core/audio.ts` で差し替え。
