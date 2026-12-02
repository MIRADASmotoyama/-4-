# 探索用スプライト（歩き・ちびキャラ）（不足 14件）

> 自動生成（`npm run assets:docs`）。一覧は `ASSET_REQUESTS.md`。共通スタイル指示は各指示文の末尾に含まれています。

## A-022　NPC 探索用ちびキャラ（12人・正面）

- ID：`sprite.npc.chibi`　優先度：A
- 使う画面：探索マップ
- 用途：現在は全身画像を縮小しており主人公（2.5頭身）と頭身が合わない
- 保存先：`public/assets/sprites/` ファイル名 `npc_<id>_chibi.webp`
- 解像度：各 360px高　縦横比：3:4　透過：必要
- ポーズ・表情：正面立ち・2.5頭身・主人公スプライトと同じ縮尺
- 参考画像：`assets/chars/dr_mira.webp`、`assets/chars/npc_mother.webp`、`assets/chars/npc_clerk.webp`、`assets/chars/npc_farmer.webp`、`assets/chars/npc_courier.webp`、`assets/chars/npc_assistant.webp`、`assets/chars/npc_farmerw.webp`、`assets/chars/npc_manager.webp`、`assets/chars/npc_driver.webp`、`assets/chars/npc_seller.webp`、`assets/chars/npc_grandma.webp`、`assets/chars/npc_researcher.webp`
- 現在の仮表示：既存画像 `assets/chars/npc_clerk.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Lineup sheet of 6 super-deformed chibi (2.5 heads tall) map sprites, front view, evenly spaced, transparent or white background, each matching these existing characters' outfits: ミラ博士, お母さん, 店員ハナ, 農家ゲン, 配送係ソラ, 助手カイ, 農家ミドリ, 農業会社タケダ, 配送担当アカネ, 市場マル, ウメおばあちゃん, 研究者シズク (split into two sheets of 6). Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## B-023　主人公 移動スプライト（男女・4方向×4コマ）

- ID：`sprite.hero.walk`　優先度：B
- 使う画面：探索マップ
- 用途：主人公の歩行アニメーション（現在は静止画3枚を揺らして表現）
- 保存先：`public/assets/sprites/` ファイル名 `hero_{boy|girl}_walk.webp`
- 解像度：各コマ 256x320 × 4方向 × 4コマ　縦横比：4:5　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ、髪と上着は再着色できるよう赤ジャケット・茶髪で
- 参考画像：`assets/chars/boy_front.webp`、`assets/chars/boy_back.webp`、`assets/chars/boy_side.webp`、`assets/chars/girl_*.webp`
- 現在の仮表示：既存画像 `assets/chars/boy_front.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 (front, back, left, right × 4 walking frames) of the existing chibi protagonist (spiky brown hair, goggles, red hooded jacket, white star T-shirt, dark shorts, backpack, red sneakers), top-down RPG 3/4 view, transparent background. Keep red jacket and brown hair exactly (recolored in game). Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-024　テックモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.tech`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_tech_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/tech.webp`
- 現在の仮表示：既存画像 `assets/monsters/tech.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "テックモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-025　アグリモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.agri`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_agri_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/agri.webp`
- 現在の仮表示：既存画像 `assets/monsters/agri.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "アグリモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-026　エネルモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.ener`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_ener_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/ener.webp`
- 現在の仮表示：既存画像 `assets/monsters/ener.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "エネルモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-027　ロジモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.logi`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_logi_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/logi.webp`
- 現在の仮表示：既存画像 `assets/monsters/logi.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ロジモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-028　アクアモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.aqua`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_aqua_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/aqua.webp`
- 現在の仮表示：既存画像 `assets/monsters/aqua.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "アクアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-029　シードモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.seed`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_seed_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/seed.webp`
- 現在の仮表示：既存画像 `assets/monsters/seed.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "シードモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-030　ドロモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.dro`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_dro_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/dro.webp`
- 現在の仮表示：既存画像 `assets/monsters/dro.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ドロモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-031　フリズモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.friz`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_friz_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/friz.webp`
- 現在の仮表示：既存画像 `assets/monsters/friz.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "フリズモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-032　ギアモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.gear`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_gear_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/gear.webp`
- 現在の仮表示：既存画像 `assets/monsters/gear.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "ギアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-033　コインモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.coin`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_coin_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/coin.webp`
- 現在の仮表示：既存画像 `assets/monsters/coin.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "コインモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-034　キュアモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.cure`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_cure_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/cure.webp`
- 現在の仮表示：既存画像 `assets/monsters/cure.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "キュアモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

## C-035　リンクモン 探索用スプライト（4方向・歩き）

- ID：`sprite.mon.link`　優先度：C
- 使う画面：探索マップ（同行）
- 用途：同行ミラモンの歩きアニメーション
- 保存先：`public/assets/sprites/` ファイル名 `mon_link_walk.webp`
- 解像度：各コマ 192x192 × 4方向 × 4コマ（シート 768x768）　縦横比：1:1　透過：必要
- ポーズ・表情：正面・背面・左・右 × 歩き4コマ
- 参考画像：`assets/monsters/link.webp`
- 現在の仮表示：既存画像 `assets/monsters/link.webp` を代わりに表示（画面例：`artifacts/screenshots/after/10_greenland.png`）

```text
Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "リンクモン", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.
```

