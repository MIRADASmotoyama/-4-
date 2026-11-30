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

| フォルダ | 枚数 |
|---|---|
| `public/assets/bg/` | 1枚 |
| `public/assets/buildings/` | 6枚 |
| `public/assets/cards/` | 77枚 |
| `public/assets/chars/` | 20枚 |
| `public/assets/facilities/` | 6枚 |
| `public/assets/items/` | 12枚 |
| `public/assets/monsters/` | 17枚 |
| `public/assets/techs/` | 8枚 |

### 2026-11-30 ChatGPT 素材パックの取り込み結果

- 候補 305 枚（Batch 239・03 66）から **107 枠を新規に充足**（Batch 92・03 15）。未使用の候補 198 枚。優先度Aの残り 23 枠。
- 進化候補12枚：採用 4（テック・アグリ・ロジ・アクアの第3形態）、保留 8（第2形態候補6は形態差が小さい／エネルモン2枚とシードモン第3は他作品との類似）。
- 割当の一覧：`docs/asset-requests/import_2026-11-30.md`（元データ `docs/asset-import/*.csv`）

---

## 2. 不足している素材（111件）

詳しい指示（使う画面・用途・参考画像・ChatGPT への指示文）はカテゴリ別のファイルにあります。表計算ソフトで編集したい場合は `docs/asset-requests/missing.csv`（1行＝1枠）を使ってください。

| カテゴリ | 件数（A/B/C） | 詳細ファイル |
|---|---|---|
| 課題解決ボードのカード絵 | 8（3/5/0） | `docs/asset-requests/board-card.md` |
| ミラモン進化形（第2・第3形態） | 19（3/16/0） | `docs/asset-requests/monster-evolution.md` |
| 探索用スプライト（歩き・ちびキャラ） | 14（1/1/12） | `docs/asset-requests/sprite.md` |
| 表情差分 | 25（0/0/25） | `docs/asset-requests/expression.md` |
| キャラクター追加ポーズ | 1（0/1/0） | `docs/asset-requests/character.md` |
| 背景（室内・地域・ビフォーアフター） | 12（7/5/0） | `docs/asset-requests/background.md` |
| 施設イラスト（配置・実行画面） | 2（2/0/0） | `docs/asset-requests/facility.md` |
| アイテム・商品 | 2（0/2/0） | `docs/asset-requests/item.md` |
| 技術図鑑・ミラリンク発見 | 2（2/0/0） | `docs/asset-requests/tech.md` |
| 報酬演出 | 1（0/1/0） | `docs/asset-requests/ui.md` |
| ミニゲーム素材 | 10（1/9/0） | `docs/asset-requests/minigame.md` |
| 地域イラスト（ワールドマップ） | 10（4/0/6） | `docs/asset-requests/region.md` |
| 企業図鑑 | 5（0/5/0） | `docs/asset-requests/company.md` |

### 優先度A（まず作ってほしいもの）

| ID | 名前 | 保存先 | サイズ・透過 |
|---|---|---|---|
| `card.ev.night` | 証拠カード：夜の停電 | `public/assets/cards/ev_night.webp` | 512x384 |
| `card.sol.forest` | 解決カード：森を畑にする（よくない案） | `public/assets/cards/sol_forest.webp` | 512x384 |
| `card.sol.routeA` | 解決カード：森をぬける近道（よくない案） | `public/assets/cards/sol_routeA.webp` | 512x384 |
| `mon.agri.2` | アグリモン 第2形態「アグリード」 | `public/assets/monsters/agri_2.webp` | 1024x1024 → 長辺720・透過 |
| `mon.ener.2` | エネルモン 第2形態「ボルティア」 | `public/assets/monsters/ener_2.webp` | 1024x1024 → 長辺720・透過 |
| `mon.logi.2` | ロジモン 第2形態「ロジダッシュ」 | `public/assets/monsters/logi_2.webp` | 1024x1024 → 長辺720・透過 |
| `sprite.npc.chibi` | NPC 探索用ちびキャラ（12人・正面） | `public/assets/sprites/npc_<id>_chibi.webp` | 各 360px高・透過 |
| `bg.home` | 主人公の自宅（室内・朝） | `public/assets/bg/home.jpg` | 1920x1080 |
| `bg.lab` | ミラモン研究所（室内） | `public/assets/bg/lab.jpg` | 1920x1080 |
| `bg.miralink` | ミラリンク装置の部屋 | `public/assets/bg/miralink.jpg` | 1920x1080 |
| `bg.worldmap` | ワールドマップ（イラスト地図） | `public/assets/bg/worldmap.jpg` | 1920x1080 |
| `bg.greenland.before` | グリーンランド（解決前） | `public/assets/bg/greenland_before.jpg` | 1920x1080 |
| `bg.greenland.after` | グリーンランド（解決後） | `public/assets/bg/greenland_after.jpg` | 1920x1080 |
| `bg.delivery.inside` | 配送センター内部（故障中） | `public/assets/bg/delivery_inside.jpg` | 1920x1080 |
| `fac.pipe` | 施設：水道管 | `public/assets/facilities/pipe.webp` | 768x768・透過 |
| `fac.powerplant` | 施設：発電所 | `public/assets/facilities/powerplant.webp` | 768x768・透過 |
| `tech.cure-link` | 技術図鑑：遠隔医療 | `public/assets/techs/cure-link.webp` | 512x384 |
| `tech.cure-logi` | 技術図鑑：医療物資輸送 | `public/assets/techs/cure-logi.webp` | 512x384 |
| `mg.machine` | ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚） | `public/assets/minigame/machine.webp` | 512x512・透過 |
| `region.prologue` | 地域イラスト：ミラタウン | `public/assets/regions/prologue.webp` | 768x432 |
| `region.stage01` | 地域イラスト：グリーンランド | `public/assets/regions/stage01.webp` | 768x432 |
| `region.stage02` | 地域イラスト：アクアバレー | `public/assets/regions/stage02.webp` | 768x432 |
| `region.stage03` | 地域イラスト：ボルトマウンテン | `public/assets/regions/stage03.webp` | 768x432 |

---

## 3. 音声
BGM/SE は WebAudio で合成（著作権フリー）。正式BGMを入れる場合は `public/assets/audio/` に置き `src/core/audio.ts` で差し替え。
