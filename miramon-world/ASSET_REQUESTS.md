# ASSET_REQUESTS — 画像素材の依頼一覧（ChatGPT 用）

> このファイルは `npm run assets:docs` で **自動生成** されます（元データ：`scripts/build-art-slots.mjs` → `src/data/art-slots.json`）。直接編集しないでください。
> 最終更新：2026-11-30　／　登録スロット **219件**：取得済み **1件**・未作成 **218件**（優先度A 81・B 94・C 43）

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
| `public/assets/chars/` | `boy_back.webp` `boy_front.webp` `boy_side.webp` `dr_mira.webp` `girl_back.webp` `girl_front.webp` `girl_side.webp` `hero_boy.webp` `hero_girl.webp` `npc_assistant.webp` `npc_clerk.webp` `npc_courier.webp` `npc_driver.webp` `npc_farmer.webp` `npc_farmerw.webp` `npc_grandma.webp` `npc_manager.webp` `npc_mother.webp` `npc_researcher.webp` `npc_seller.webp` |
| `public/assets/monsters/` | `agri.webp` `aqua.webp` `coin.webp` `cure.webp` `dro.webp` `ener.webp` `friz.webp` `gear.webp` `link.webp` `logi.webp` `seed.webp` `tech.webp` `tech_2.webp` |

アートスロットのうち取得済み：`mon.tech.2`

---

## 2. 不足している素材（優先度順）

| 優先度 | 件数 | 主な内容 |
|---|---|---|
| A | 81 | 課題解決ボードのカード絵、ミラモン進化形（第2・第3形態）、探索用スプライト（歩き・ちびキャラ）、背景（室内・地域・ビフォーアフター）、施設イラスト（配置・実行画面）、技術図鑑・ミラリンク発見、ミニゲーム素材、地域イラスト（ワールドマップ） |
| B | 94 | 課題解決ボードのカード絵、ミラモン進化形（第2・第3形態）、探索用スプライト（歩き・ちびキャラ）、キャラクター追加ポーズ、背景（室内・地域・ビフォーアフター）、アイテム・商品、報酬演出、ミニゲーム素材、企業図鑑 |
| C | 43 | 探索用スプライト（歩き・ちびキャラ）、表情差分、地域イラスト（ワールドマップ） |

### 課題解決ボードのカード絵（85件）

#### A-001　証拠カード：雨が少ない

| 項目 | 内容 |
|---|---|
| ID | `card.ev.rain` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_rain.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: cracked dry farm soil with a wilting sprout under a strong sun, few clouds. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-002　証拠カード：水源の能力60

| 項目 | 内容 |
|---|---|
| ID | `card.ev.water60` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_water60.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（chart）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a small reservoir with a low water level and a gauge pointing at 60%. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-003　証拠カード：干上がった水路

| 項目 | 内容 |
|---|---|
| ID | `card.ev.channel` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_channel.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a dry stone irrigation channel with cracked mud bottom leading to fields. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-004　証拠カード：働く人が少ない

| 項目 | 内容 |
|---|---|
| ID | `card.ev.labor` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_labor.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_farmerw.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a single tired farmer in a straw hat looking at a huge field alone. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-005　証拠カード：生産能力60人分

| 項目 | 内容 |
|---|---|
| ID | `card.ev.farm60` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_farm60.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（leaf）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a farm field with only part of the rows planted and a sign board. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-006　証拠カード：途中で傷む・運びきれない

| 項目 | 内容 |
|---|---|
| ID | `card.ev.loss` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_loss.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_driver.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: cardboard boxes of vegetables, some wilted, next to a small truck that is full. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-007　証拠カード：保存率80%

| 項目 | 内容 |
|---|---|
| ID | `card.ev.retention` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_retention.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（box）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a warehouse shelf with 8 fresh vegetable crates and 2 spoiled crates. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-008　証拠カード：配送能力70

| 項目 | 内容 |
|---|---|
| ID | `card.ev.truck` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_truck.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（truck）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a single delivery truck with a queue of boxes waiting to be loaded. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-009　証拠カード：市場の空の棚

| 項目 | 内容 |
|---|---|
| ID | `card.ev.shelf` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_shelf.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（shelf）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: an almost empty market vegetable shelf with price tags. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-010　証拠カード：仕入れ値の記録

| 項目 | 内容 |
|---|---|
| ID | `card.ev.pricelog` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_pricelog.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（chart）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a price chart with an upward red arrow and coin stacks. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-011　証拠カード：値上げするかも

| 項目 | 内容 |
|---|---|
| ID | `card.ev.price` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_price.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_seller.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a worried market seller looking at price tags (thinking bubble with a question mark). Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-012　証拠カード：買える量が減った

| 項目 | 内容 |
|---|---|
| ID | `card.ev.household` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_household.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_grandma.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a grandmother with a nearly empty shopping basket. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-013　証拠カード：森を守る条件

| 項目 | 内容 |
|---|---|
| ID | `card.ev.forest` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_forest.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_researcher.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a lush forest with small animals and a researcher with binoculars. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-014　証拠カード：井戸がかれた（アクアバレー）

| 項目 | 内容 |
|---|---|
| ID | `card.ev.village` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_village.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_mother.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a dried village well and a muddy brown river. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-015　証拠カード：おなかをこわす人

| 項目 | 内容 |
|---|---|
| ID | `card.ev.health` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_health.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（heart）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a clinic sign and a child holding a stomach, gentle tone. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-016　証拠カード：川の水は多いけどにごる

| 項目 | 内容 |
|---|---|
| ID | `card.ev.river` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_river.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a wide brown muddy river and an old leaking water pipe. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-017　証拠カード：わき水は少しだけ

| 項目 | 内容 |
|---|---|
| ID | `card.ev.spring` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_spring.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a small clear spring bubbling out of rocks. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-018　証拠カード：森をぬける近道

| 項目 | 内容 |
|---|---|
| ID | `card.ev.forestroute` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_forestroute.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（左列の証拠カード）` |
| 現在の仮表示 | UIアイコン（tree）を表示（画面例：`artifacts/screenshots/after/11a_board_sort.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Small card illustration for a kids' problem-solving game: a planned pipe route cutting through a forest with tree stumps. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-019　証拠カード：夜の停電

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

#### A-020　証拠カード：古い発電所

| 項目 | 内容 |
|---|---|
| ID | `card.ev.plant` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_plant.webp` |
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
Small card illustration for a kids' problem-solving game: an old small power plant with a gauge at 40 and the sun shining at noon. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-021　証拠カード：つけっぱなし

| 項目 | 内容 |
|---|---|
| ID | `card.ev.waste` |
| 使う画面 | 課題解決ボード（フェーズ1）、冒険ノート |
| 用途 | 調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う |
| ファイル名 | `ev_waste.webp` |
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
Small card illustration for a kids' problem-solving game: an empty classroom with all lights on. Simple readable composition, soft background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-022　因果マップのカード：食料不足（課題）

| 項目 | 内容 |
|---|---|
| ID | `card.map.shortage` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_shortage.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（shelf）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a big vegetable basket with a red warning ribbon, central problem card. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-023　因果マップのカード：安全な水が足りない（課題）

| 項目 | 内容 |
|---|---|
| ID | `card.map.safewater` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_safewater.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: an empty village water tank, central problem card. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-024　因果マップのカード：夜の停電（課題）

| 項目 | 内容 |
|---|---|
| ID | `card.map.blackout` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_blackout.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（bolt）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a dark town at night, central problem card. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-025　解決カード：水を確保する

| 項目 | 内容 |
|---|---|
| ID | `card.sol.water` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_water.webp` |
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
Card illustration of a solution idea: a repaired reservoir and irrigation channel with flowing water. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-026　解決カード：作物の育成

| 項目 | 内容 |
|---|---|
| ID | `card.sol.grow` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_grow.webp` |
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
Card illustration of a solution idea: healthy crops growing with a caring helper. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-027　解決カード：農作業の自動化

| 項目 | 内容 |
|---|---|
| ID | `card.sol.auto` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_auto.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: farm robot and drone working in a field. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-028　解決カード：育てやすい品種

| 項目 | 内容 |
|---|---|
| ID | `card.sol.breed` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_breed.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: seed packets and a lab sprout under a magnifier. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-029　解決カード：冷蔵・冷凍保存

| 項目 | 内容 |
|---|---|
| ID | `card.sol.cold` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_cold.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a cold storage room with frosty shelves of vegetables. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-030　解決カード：配送の効率化

| 項目 | 内容 |
|---|---|
| ID | `card.sol.logi` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_logi.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a delivery route map with trucks and a navigation line. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-031　解決カード：データで予測

| 項目 | 内容 |
|---|---|
| ID | `card.sol.data` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_data.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a tablet with weather and demand graphs. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-032　解決カード：森を畑にする（よくない案）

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

#### A-033　解決カード：値上げ（よくない案）

| 項目 | 内容 |
|---|---|
| ID | `card.sol.price` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_price.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: price tags rising and a sad shopper. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-034　解決カード：水の浄化

| 項目 | 内容 |
|---|---|
| ID | `card.sol.purify` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_purify.webp` |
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
Card illustration of a solution idea: a water purification plant with clean water flowing. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-035　解決カード：水道管の修理

| 項目 | 内容 |
|---|---|
| ID | `card.sol.pipe` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_pipe.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: workers fixing a water pipe. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-036　解決カード：センサーで見張る

| 項目 | 内容 |
|---|---|
| ID | `card.sol.monitor` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_monitor.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: sensors on pipes sending signals. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-037　解決カード：川ぞいの水道

| 項目 | 内容 |
|---|---|
| ID | `card.sol.routeB` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_routeB.webp` |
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
Card illustration of a solution idea: a pipe along a riverbank, forest kept intact. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-038　解決カード：森をぬける近道（よくない案）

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

#### A-039　解決カード：ペットボトルを買う（よくない案）

| 項目 | 内容 |
|---|---|
| ID | `card.sol.bottle` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_bottle.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: piles of plastic water bottles. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-040　解決カード：太陽光発電

| 項目 | 内容 |
|---|---|
| ID | `card.sol.solar` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_solar.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: solar panels on a mountain town roof. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-041　解決カード：風力発電

| 項目 | 内容 |
|---|---|
| ID | `card.sol.wind` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_wind.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: wind turbines on a ridge. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-042　解決カード：水力発電

| 項目 | 内容 |
|---|---|
| ID | `card.sol.hydro` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_hydro.webp` |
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
Card illustration of a solution idea: a small hydro power station on a river. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-043　解決カード：電気をためる

| 項目 | 内容 |
|---|---|
| ID | `card.sol.battery` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_battery.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a big battery storage container glowing. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-044　解決カード：スマートグリッド

| 項目 | 内容 |
|---|---|
| ID | `card.sol.smart` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_smart.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a town map with smart power lines and data. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-045　解決カード：使う時間をずらす

| 項目 | 内容 |
|---|---|
| ID | `card.sol.shift` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_shift.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a clock and appliances scheduled at noon. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-046　解決カード：省エネ

| 項目 | 内容 |
|---|---|
| ID | `card.sol.save` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_save.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: turning off lights in an empty room. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-047　解決カード：大きな発電所（よくない案）

| 項目 | 内容 |
|---|---|
| ID | `card.sol.bigplant` |
| 使う画面 | 課題解決ボード（フェーズ4）、技術図鑑 |
| 用途 | 解決のアイデア（技術）カードの絵 |
| ファイル名 | `sol_bigplant.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png（右列の解決カード）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/11c_board_plan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Card illustration of a solution idea: a huge expensive power plant with smoke. Optimistic, clear, kids friendly. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-048　因果マップのカード：雨が少ない

| 項目 | 内容 |
|---|---|
| ID | `card.map.rain` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_rain.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a sun over dry cracked land. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-049　因果マップのカード：人手不足

| 項目 | 内容 |
|---|---|
| ID | `card.map.labor` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_labor.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（leaf）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: one farmer with too much work. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-050　因果マップのカード：冷蔵設備が足りない

| 項目 | 内容 |
|---|---|
| ID | `card.map.cold` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_cold.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（snow）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a warm storage room with a broken refrigerator. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-051　因果マップのカード：配送車が足りない

| 項目 | 内容 |
|---|---|
| ID | `card.map.truck` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_truck.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（truck）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: one small truck and many boxes. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-052　因果マップのカード：水不足

| 項目 | 内容 |
|---|---|
| ID | `card.map.water` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_water.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a dry water drop icon over a field. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-053　因果マップのカード：作業が間に合わない

| 項目 | 内容 |
|---|---|
| ID | `card.map.late` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_late.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（leaf）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a clock and unharvested crops. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-054　因果マップのカード：食品が傷む

| 項目 | 内容 |
|---|---|
| ID | `card.map.spoil` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_spoil.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（box）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: wilted vegetables in a crate. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-055　因果マップのカード：届く量が減る

| 項目 | 内容 |
|---|---|
| ID | `card.map.reach` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_reach.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（truck）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a truck arriving with few boxes. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-056　因果マップのカード：生産量が減る

| 項目 | 内容 |
|---|---|
| ID | `card.map.prod` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_prod.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（leaf）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a small harvest basket. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-057　因果マップのカード：値段が上がる可能性

| 項目 | 内容 |
|---|---|
| ID | `card.map.price` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_price.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（coin）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: price tag with upward arrow. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-058　因果マップのカード：家計の負担

| 項目 | 内容 |
|---|---|
| ID | `card.map.household` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_household.webp` |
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
Square icon-style illustration on transparent background: a family wallet with few coins. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-059　因果マップのカード：飲食店の仕入れ

| 項目 | 内容 |
|---|---|
| ID | `card.map.restaurant` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_restaurant.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（shop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a small restaurant kitchen with a receipt. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-060　因果マップのカード：川のにごり

| 項目 | 内容 |
|---|---|
| ID | `card.map.dirty` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_dirty.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: brown muddy water. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-061　因果マップのカード：水道管のもれ

| 項目 | 内容 |
|---|---|
| ID | `card.map.leak` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_leak.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（wrench）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a leaking pipe. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-062　因果マップのカード：わき水が少ない

| 項目 | 内容 |
|---|---|
| ID | `card.map.springlow` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_springlow.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a tiny spring. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-063　因果マップのカード：そのまま飲めない

| 項目 | 内容 |
|---|---|
| ID | `card.map.unsafe` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_unsafe.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a cup of cloudy water with a cross mark. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-064　因果マップのカード：とちゅうで消える水

| 項目 | 内容 |
|---|---|
| ID | `card.map.loss` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_loss.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（drop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: water dripping away from a pipe. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-065　因果マップのカード：体調をくずす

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

#### B-066　因果マップのカード：畑の水不足

| 項目 | 内容 |
|---|---|
| ID | `card.map.farmwater` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_farmwater.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（leaf）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a field with a dry sprinkler. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-067　因果マップのカード：古い発電所

| 項目 | 内容 |
|---|---|
| ID | `card.map.oldplant` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_oldplant.webp` |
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
Square icon-style illustration on transparent background: an old small power plant. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-068　因果マップのカード：ためられない

| 項目 | 内容 |
|---|---|
| ID | `card.map.nostorage` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_nostorage.webp` |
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
Square icon-style illustration on transparent background: daytime extra electricity flowing away. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-069　因果マップのカード：ムダ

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

#### B-070　因果マップのカード：夕方に集中

| 項目 | 内容 |
|---|---|
| ID | `card.map.peak` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_peak.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（chart）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: many houses using power at sunset. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-071　因果マップのカード：発電が足りない

| 項目 | 内容 |
|---|---|
| ID | `card.map.lowsupply` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_lowsupply.webp` |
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
Square icon-style illustration on transparent background: a weak lightning bolt. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-072　因果マップのカード：使いすぎ

| 項目 | 内容 |
|---|---|
| ID | `card.map.demand` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_demand.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（chart）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a power meter spinning fast. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-073　因果マップのカード：夜道が暗い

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

#### B-074　因果マップのカード：お店が早く閉まる

| 項目 | 内容 |
|---|---|
| ID | `card.map.shops` |
| 使う画面 | 課題解決ボード（フェーズ2〜4） |
| 用途 | 原因・影響・課題カードのアイコン絵 |
| ファイル名 | `map_shops.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/01_problem_board.png` |
| 現在の仮表示 | UIアイコン（shop）を表示（画面例：`artifacts/screenshots/after/11b_board_map.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Square icon-style illustration on transparent background: a shop shutter closing at dusk. Bold shapes readable at 96px. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-075　関係者：街の住民

| 項目 | 内容 |
|---|---|
| ID | `stake.residents` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_residents.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_grandma.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a group of town residents (grandmother, parent and child), friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-076　関係者：農家

| 項目 | 内容 |
|---|---|
| ID | `stake.farmers` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_farmers.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_farmerw.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a farmer couple in straw hats, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-077　関係者：物流会社

| 項目 | 内容 |
|---|---|
| ID | `stake.logistics` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_logistics.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_driver.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a delivery company worker with a truck, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-078　関係者：スーパー・市場

| 項目 | 内容 |
|---|---|
| ID | `stake.market` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_market.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_seller.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a supermarket clerk at a vegetable shelf, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-079　関係者：飲食店

| 項目 | 内容 |
|---|---|
| ID | `stake.restaurant` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_restaurant.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_clerk.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a friendly restaurant cook in an apron, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-080　関係者：行政（役所）

| 項目 | 内容 |
|---|---|
| ID | `stake.government` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_government.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | UIアイコン（home）を表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a town hall building with a staff member, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-081　関係者：自然環境

| 項目 | 内容 |
|---|---|
| ID | `stake.nature` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_nature.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | 既存画像 `assets/chars/npc_researcher.webp` を代わりに表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: forest animals by a river, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-082　関係者：将来の社会

| 項目 | 内容 |
|---|---|
| ID | `stake.future` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_future.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | UIアイコン（spark）を表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: children looking at a bright future city, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-083　関係者：診療所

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

#### B-084　関係者：学校

| 項目 | 内容 |
|---|---|
| ID | `stake.school` |
| 使う画面 | 課題解決ボード（フェーズ3） |
| 用途 | 「だれにどんな影響があるか」を考える関係者カード |
| ファイル名 | `stake_school.webp` |
| 保存先 | `public/assets/cards/` |
| 解像度 | 384x384 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `assets/chars/npc_*.webp（既存NPCの画風）` |
| 現在の仮表示 | UIアイコン（book）を表示（画面例：`artifacts/screenshots/after/board_3_stake.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Bust-up character illustration on transparent background: a school building with students, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-085　関係者：発電所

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

### ミラモン進化形（第2・第3形態）（23件）

#### A-086　アグリモン 第2形態「アグリード」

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

#### A-087　エネルモン 第2形態「ボルティア」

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

#### A-088　ロジモン 第2形態「ロジダッシュ」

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

#### B-089　テックモン 第3形態「テックカイザー」

| 項目 | 内容 |
|---|---|
| ID | `mon.tech.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `tech_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/tech.webp（第1形態）`、`assets/monsters/tech_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "テックモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-090　アグリモン 第3形態「グランアグリ」

| 項目 | 内容 |
|---|---|
| ID | `mon.agri.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `agri_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/agri.webp（第1形態）`、`assets/monsters/agri_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "アグリモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-091　エネルモン 第3形態「ライジンボルト」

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

#### B-092　ロジモン 第3形態「ロジグリフォン」

| 項目 | 内容 |
|---|---|
| ID | `mon.logi.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `logi_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/logi.webp（第1形態）`、`assets/monsters/logi_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "ロジモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-093　アクアモン 第2形態「アクアリオ」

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

#### B-094　アクアモン 第3形態「アクアガーディアン」

| 項目 | 内容 |
|---|---|
| ID | `mon.aqua.3` |
| 使う画面 | 図鑑、育成・進化、ミラリンク、探索の同行 |
| 用途 | 進化後の立ち絵（図鑑・進化演出・同行表示） |
| ファイル名 | `aqua_3.webp` |
| 保存先 | `public/assets/monsters/` |
| 解像度 | 1024x1024 → 長辺720 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き） |
| 参考画像 | `assets/monsters/aqua.webp（第1形態）`、`assets/monsters/aqua_2.webp（第2形態・制作後）`、`docs/references/08_monster_visual_reference_A.jpg（進化例）` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Evolved final third form of the existing monster "アクアモン" (keep the same face, colors and key features): majestic final form, larger, glowing accents, heroic pose, still cute and friendly. Full body, facing 3/4 toward the viewer, isolated on a transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-095　シードモン 第2形態「シードリア」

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

#### B-096　シードモン 第3形態「フローラジェネシス」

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

#### B-097　ドロモン 第2形態「ドロフライ」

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

#### B-098　ドロモン 第3形態「ドロスカイ」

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

#### B-099　フリズモン 第2形態「フリザード」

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

#### B-100　フリズモン 第3形態「グレイシア」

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

#### B-101　ギアモン 第2形態「ギアロック」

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

#### B-102　ギアモン 第3形態「ギアタイタン」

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

#### B-103　コインモン 第2形態「ゴルディア」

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

#### B-104　コインモン 第3形態「トレジャーレオン」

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

#### B-105　キュアモン 第2形態「キュアベル」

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

#### B-106　キュアモン 第3形態「セラフィキュア」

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

#### B-107　リンクモン 第2形態「リンクウィング」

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

#### B-108　リンクモン 第3形態「スカイリンク」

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

#### A-109　NPC 探索用ちびキャラ（12人・正面）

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

#### B-110　主人公 移動スプライト（男女・4方向×4コマ）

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

#### C-111　テックモン 探索用スプライト（4方向・歩き）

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

#### C-112　アグリモン 探索用スプライト（4方向・歩き）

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

#### C-113　エネルモン 探索用スプライト（4方向・歩き）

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

#### C-114　ロジモン 探索用スプライト（4方向・歩き）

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

#### C-115　アクアモン 探索用スプライト（4方向・歩き）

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

#### C-116　シードモン 探索用スプライト（4方向・歩き）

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

#### C-117　ドロモン 探索用スプライト（4方向・歩き）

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

#### C-118　フリズモン 探索用スプライト（4方向・歩き）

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

#### C-119　ギアモン 探索用スプライト（4方向・歩き）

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

#### C-120　コインモン 探索用スプライト（4方向・歩き）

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

#### C-121　キュアモン 探索用スプライト（4方向・歩き）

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

#### C-122　リンクモン 探索用スプライト（4方向・歩き）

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

#### C-123　テックモン 表情差分（喜・困・驚・考）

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

#### C-124　アグリモン 表情差分（喜・困・驚・考）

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

#### C-125　エネルモン 表情差分（喜・困・驚・考）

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

#### C-126　ロジモン 表情差分（喜・困・驚・考）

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

#### C-127　アクアモン 表情差分（喜・困・驚・考）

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

#### C-128　シードモン 表情差分（喜・困・驚・考）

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

#### C-129　ドロモン 表情差分（喜・困・驚・考）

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

#### C-130　フリズモン 表情差分（喜・困・驚・考）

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

#### C-131　ギアモン 表情差分（喜・困・驚・考）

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

#### C-132　コインモン 表情差分（喜・困・驚・考）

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

#### C-133　キュアモン 表情差分（喜・困・驚・考）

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

#### C-134　リンクモン 表情差分（喜・困・驚・考）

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

#### C-135　ミラ博士 表情差分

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

#### C-136　お母さん 表情差分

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

#### C-137　店員ハナ 表情差分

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

#### C-138　農家ゲン 表情差分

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

#### C-139　配送係ソラ 表情差分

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

#### C-140　助手カイ 表情差分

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

#### C-141　農家ミドリ 表情差分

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

#### C-142　農業会社タケダ 表情差分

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

#### C-143　配送担当アカネ 表情差分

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

#### C-144　市場マル 表情差分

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

#### C-145　ウメおばあちゃん 表情差分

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

#### C-146　研究者シズク 表情差分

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

#### C-147　主人公 表情差分（男女・喜/困/驚/考）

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

#### B-148　テックモン 案内ポーズ（本を読む・タブレット・指さし）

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

#### A-149　主人公の自宅（室内・朝）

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

#### A-150　ミラモン研究所（室内）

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

#### A-151　ミラリンク装置の部屋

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

#### A-152　ワールドマップ（イラスト地図）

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

#### A-153　グリーンランド（解決前）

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

#### A-154　グリーンランド（解決後）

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

#### A-155　配送センター内部（故障中）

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

#### B-156　ミラマート店内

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

#### B-157　アクアバレー（解決前）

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

#### B-158　アクアバレー（解決後）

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

#### B-159　ボルトマウンテン（解決前）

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

#### B-160　ボルトマウンテン（解決後）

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

### 施設イラスト（配置・実行画面）（8件）

#### A-161　施設：水源（ため池・ポンプ）

| 項目 | 内容 |
|---|---|
| ID | `fac.water` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `water.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | CSS/SVG で簡易表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a small reservoir with a pump house and a channel outlet. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-162　施設：農場

| 項目 | 内容 |
|---|---|
| ID | `fac.farm` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `farm.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | 既存画像 `assets/buildings/farm.webp` を代わりに表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: farm fields with rows of vegetables and a small barn. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-163　施設：倉庫（冷蔵倉庫）

| 項目 | 内容 |
|---|---|
| ID | `fac.storage` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `storage.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | 既存画像 `assets/buildings/delivery.webp` を代わりに表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a food warehouse with a cold storage door and cooling units. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-164　施設：配送センター

| 項目 | 内容 |
|---|---|
| ID | `fac.delivery` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `delivery.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | 既存画像 `assets/buildings/delivery.webp` を代わりに表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a delivery hub with trucks. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-165　施設：市場

| 項目 | 内容 |
|---|---|
| ID | `fac.market` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `market.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | 既存画像 `assets/buildings/shop.webp` を代わりに表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: an open-air market with vegetable stalls and awnings. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-166　施設：浄水場

| 項目 | 内容 |
|---|---|
| ID | `fac.purifier` |
| 使う画面 | 課題解決プロジェクト（配置・実行・結果） |
| 用途 | 配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出） |
| ファイル名 | `purifier.webp` |
| 保存先 | `public/assets/facilities/` |
| 解像度 | 768x768 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | 3/4見下ろし・建物の入口が手前 |
| 参考画像 | `assets/buildings/*.webp（同じ視点・画風）`、`docs/design/2026-11-30/04_greenland_food_project.png` |
| 現在の仮表示 | CSS/SVG で簡易表示（画面例：`artifacts/screenshots/after/13_placement.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: a small water purification plant with tanks. Isolated on transparent background. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-167　施設：水道管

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

#### A-168　施設：発電所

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

### アイテム・商品（14件）

#### B-169　アイテム：おにぎり

| 項目 | 内容 |
|---|---|
| ID | `item.ration` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `ration.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:ration）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: おにぎり. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-170　アイテム：ミラのおやつ

| 項目 | 内容 |
|---|---|
| ID | `item.snack` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `snack.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:snack）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ミラのおやつ. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-171　アイテム：ミラベリー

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

#### B-172　アイテム：薬草

| 項目 | 内容 |
|---|---|
| ID | `item.herb` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `herb.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:herb）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: 薬草. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-173　アイテム：きらきら小石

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

#### B-174　アイテム：エネルギーのかけら

| 項目 | 内容 |
|---|---|
| ID | `item.spark_shard` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `spark_shard.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:spark_shard）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: エネルギーのかけら. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-175　アイテム：ミラクリスタル

| 項目 | 内容 |
|---|---|
| ID | `item.mira_crystal` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `mira_crystal.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:mira_crystal）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ミラクリスタル. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-176　アイテム：ミラスコープ

| 項目 | 内容 |
|---|---|
| ID | `item.scope` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `scope.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:scope）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ミラスコープ. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-177　アイテム：ナビピン

| 項目 | 内容 |
|---|---|
| ID | `item.map_pin` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `map_pin.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:map_pin）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ナビピン. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-178　アイテム：観葉植物

| 項目 | 内容 |
|---|---|
| ID | `item.decor_plant` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `decor_plant.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:decor_plant）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: 観葉植物. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-179　アイテム：世界地図ポスター

| 項目 | 内容 |
|---|---|
| ID | `item.decor_poster` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `decor_poster.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:decor_poster）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: 世界地図ポスター. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-180　アイテム：ミラリンクじゅうたん

| 項目 | 内容 |
|---|---|
| ID | `item.decor_rug` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `decor_rug.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:decor_rug）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ミラリンクじゅうたん. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-181　アイテム：ふかふかクッション

| 項目 | 内容 |
|---|---|
| ID | `item.decor_cushion` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `decor_cushion.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:decor_cushion）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: ふかふかクッション. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### B-182　アイテム：冒険ノート

| 項目 | 内容 |
|---|---|
| ID | `item.notebook` |
| 使う画面 | ミラマート、もちもの、報酬画面、図鑑（アイテム） |
| 用途 | 商品・アイテムの絵 |
| ファイル名 | `notebook.webp` |
| 保存先 | `public/assets/items/` |
| 解像度 | 256x256 |
| 縦横比 | 1:1 |
| 透過 | 必要（背景透明） |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/05_common_ui.png（ミラマート・もちもの）` |
| 現在の仮表示 | UIアイコン（item:notebook）を表示（画面例：`artifacts/screenshots/after/19_shop.png`） |
| 優先度 | B |

ChatGPT への指示：

```text
Game item icon on transparent background: 冒険ノート. Chunky, cute, readable at 64px, slight highlight. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 技術図鑑・ミラリンク発見（10件）

#### A-183　技術図鑑：灌漑

| 項目 | 内容 |
|---|---|
| ID | `tech.agri-aqua` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `agri-aqua.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "灌漑" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-184　技術図鑑：スマート農業

| 項目 | 内容 |
|---|---|
| ID | `tech.agri-tech` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `agri-tech.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "スマート農業" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-185　技術図鑑：水力発電

| 項目 | 内容 |
|---|---|
| ID | `tech.aqua-ener` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `aqua-ener.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "水力発電" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-186　技術図鑑：スマートグリッド

| 項目 | 内容 |
|---|---|
| ID | `tech.ener-tech` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `ener-tech.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "スマートグリッド" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-187　技術図鑑：冷蔵・冷凍設備

| 項目 | 内容 |
|---|---|
| ID | `tech.ener-friz` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `ener-friz.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "冷蔵・冷凍設備" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-188　技術図鑑：コールドチェーン

| 項目 | 内容 |
|---|---|
| ID | `tech.friz-logi` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `friz-logi.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "コールドチェーン" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-189　技術図鑑：遠隔医療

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

#### A-190　技術図鑑：医療物資輸送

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

#### A-191　技術図鑑：IoTネットワーク

| 項目 | 内容 |
|---|---|
| ID | `tech.link-tech` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `link-tech.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "IoTネットワーク" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

#### A-192　技術図鑑：工場の自動化

| 項目 | 内容 |
|---|---|
| ID | `tech.gear-tech` |
| 使う画面 | 技術図鑑、ミラリンク発見演出、課題解決ボード |
| 用途 | 技術カードと発見演出の絵 |
| ファイル名 | `gear-tech.webp` |
| 保存先 | `public/assets/techs/` |
| 解像度 | 512x384 |
| 縦横比 | 4:3 |
| 透過 | 不要 |
| ポーズ・表情 | — |
| 参考画像 | `docs/design/2026-11-30/03_zukan_lab_system.png（技術タブ）` |
| 現在の仮表示 | 既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/16_zukan.png`） |
| 優先度 | A |

ChatGPT への指示：

```text
Illustration of the real-world technology "工場の自動化" shown in a friendly game world (no text), e.g. machines and people using it. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

### 報酬演出（1件）

#### B-193　クエストクリア報酬（リボン・メダル・宝箱）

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

#### A-194　ミニゲーム素材：配送機械（正面・故障中/稼働中の2枚）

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

#### B-195　ミニゲーム素材：歯車（大）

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

#### B-196　ミニゲーム素材：歯車（中）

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

#### B-197　ミニゲーム素材：歯車（小）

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

#### B-198　ミニゲーム素材：ボルト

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

#### B-199　ミニゲーム素材：ケーブル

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

#### B-200　ミニゲーム素材：水路パーツ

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

#### B-201　ミニゲーム素材：回路パネル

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

#### B-202　ミニゲーム素材：氷の結晶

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

#### B-203　ミニゲーム素材：ドローン部品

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

#### A-204　地域イラスト：ミラタウン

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

#### A-205　地域イラスト：グリーンランド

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

#### A-206　地域イラスト：アクアバレー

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

#### A-207　地域イラスト：ボルトマウンテン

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

#### C-208　地域イラスト：トレードポート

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

#### C-209　地域イラスト：テックシティ・クラフトシティ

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

#### C-210　地域イラスト：ライフアイランド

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

#### C-211　地域イラスト：リカバリータウン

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

#### C-212　地域イラスト：ミラセントラル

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

#### C-213　地域イラスト：ゴールドシティ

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

#### B-214　企業図鑑：クボタ（実在）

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

#### B-215　企業図鑑：サカタのタネ（実在）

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

#### B-216　企業図鑑：ニチレイロジグループ（実在）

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

#### B-217　企業図鑑：ミラエナジー（架空）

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

#### B-218　企業図鑑：ミラロジテック（架空）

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
