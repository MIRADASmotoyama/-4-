# ASSET_REQUESTS — 追加で必要な画像素材

生成済み素材は `public/assets/asset-manifest.json` を参照。ここには **まだ無い／暫定の素材** を、そのまま画像生成AIに渡せる指示付きで記載します。
共通スタイル指示（すべてに付ける）：
> Anime cel-shading, clean dark navy (#1d2b53) outlines, vivid saturated colors, cheerful kids' adventure game style matching references/01_title_preferred.png. No text, no logos.

切り抜き素材は「pure plain white background」で生成 → `rembg (isnet-anime)` で透過（`scratchpad/tools/process.py` と同じ手順）。

## 優先度 A（見た目への影響が大きい）

| ファイル名 | サイズ/形式 | 透過 | 視点・ポーズ | 参考 | 生成指示 |
|---|---|---|---|---|---|
| `buildings/farm.webp` | 1080² → 長辺900 webp | 必要 | 3/4 見下ろし、正面に扉 | references/03 パネル03 | 生成済み（Canva media `MAHcV4AnvlY`）。デザイン書き出しのみ未完了。Red wooden farm barn with white trim, silver grain silo, small greenhouse, hay bales. |
| `buildings/gate.webp` | 同上 | 必要 | 3/4 見下ろし | references/05 の門 | 生成済み（`MAHcV9ABzfM`）。Large magical stone archway with glowing light-blue crystals and gold ornaments, swirling blue portal, round stone platform with steps. |
| `bg/home.jpg` | 1920×1080 jpg | 不要 | 室内・正面 | references/01 の色調 | Cozy kid's bedroom in the morning, big window showing a green valley town and blue sky, wooden shelves, bed, desk with a letter, warm sunlight. |
| `bg/lab.jpg` | 1920×1080 | 不要 | 室内・正面 | references/03 研究所外観 | Bright futuristic monster research lab interior under a glass dome, holographic monitors, capsule tubes, plants, blue and white palette. |
| `monsters/{tech,agri,ener,logi}_2.webp` | 1080² → 720 webp | 必要 | 3/4 正面立ち | 各 form1 画像 + references/03〜05 の進化パネル | 例 tech: "Evolved form of this exact robot monster (テックギア): taller, sleeker armor plates, glowing cyan circuit lines, small shoulder thrusters, same face". 第2形態名は data/monsters.json の evolutions[1].name |

## 優先度 B

| ファイル名 | 内容・生成指示 |
|---|---|
| `monsters/{other8}_2.webp`, `monsters/*_3.webp` | 残り8体の第2形態、12体の第3形態。名称と能力は data/monsters.json。現在UIでは「新しい姿の画像は制作中」と明示。 |
| `chars/npc_*_chibi.webp` | NPCの探索用ちびキャラ（2.5頭身、正面）。現在は全身画像を縮小表示しているため主人公（ちび）と頭身が合っていない。lineup sheet 6人/枚 ×2。 |
| `bg/greenland_before.jpg` / `bg/greenland_after.jpg` | 到着・クリア演出用の一枚絵（乾いた畑と干上がった水路 → 緑の畑と水路・トラック・にぎわう市場）。 |
| `bg/cave_crystal.jpg` `bg/cave_ice.jpg` `bg/secret_forest.jpg` `bg/agri_lab.jpg` | 仲間集めミニゲームの背景（現在はCSSグラデーション）。 |
| `bg/worldmap.jpg` | 文字なしのイラスト世界地図（島・山・海・9地域）。現在はSVG描画。 |
| `props/*.webp` | 木・花壇・柵・街灯・ベンチ等のイラスト小物シート（現在はプロシージャル描画で統一感はあるが簡素）。 |
| `ui/logo.webp` | 正式な MIRAMON WORLD ロゴ（現在はSVGで動的生成）。MIRADAS 正式ロゴは未提供のため文字表記のみ。 |

## 音声
BGM/SE は WebAudio で自作合成（著作権フリー）。正式BGMを入れる場合は `public/assets/audio/` に置き `src/core/audio.ts` で差し替え。
