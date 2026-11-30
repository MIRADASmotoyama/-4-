# MIRAMON WORLD（ミラモンワールド）

> キミの発見が、世界を変える。

MIRADAS のオンライン学習ゲーム。小学4〜6年生向けのブラウザRPGで、**戦闘ではなく「世界の課題を調査し、原因を整理し、ミラモンの力を組み合わせて解決する」** ことが中心です。PC・iPad のブラウザ（横画面推奨）で遊べます。

- 技術構成：**Phaser 4**（探索マップ・移動・衝突・NPC・演出）＋ **React 19**（UI・会話・図鑑・ボード・計画・研究所）＋ **TypeScript** ＋ **Vite 8**
- ネットワーク送信なし。セーブはブラウザ内（localStorage）のみ。ニックネーム以外の個人情報は扱いません。

## 起動方法

```bash
cd miramon-world
npm install          # 初回のみ
npm run dev          # http://localhost:5173 を開く（--host 0.0.0.0 なので同じLANのiPadからも http://<PCのIP>:5173 で開ける）
```

本番ビルド：

```bash
npm run build        # 型チェック + dist/ に静的ファイルを出力
npm run preview      # http://localhost:4173 でビルド結果を確認
```

`dist/` は相対パス（`base: './'`）で出力されるので、既存 MIRADAS サイトの任意のサブフォルダに置いて使えます（外部公開は別途ご判断ください）。

## テスト

```bash
npm run typecheck    # TypeScript 型チェック
npm test             # ルール計算・セーブ・進化/ミラリンク・コンテンツ参照整合性の単体テスト（vitest）
npm run test:e2e     # Playwright E2E（新規開始〜導入クリア、全相棒、第1〜3ステージ、セーブ復元、タッチ/iPad）
```

E2E のスクリーンショットは `artifacts/screenshots/` に保存されます。

## 操作方法

| 操作 | キーボード | タッチ（iPad） / マウス |
|---|---|---|
| 移動 | 矢印キー / WASD | 左下のスティック、または地面をタップ（タップした場所へ歩く） |
| 話す・調べる | Space / Enter / Z / E | 右下の「A」ボタン、または人・物を直接タップ |
| 会話を進める | Space / Enter | 会話ウィンドウをタップ |
| メニュー | — | 右上の ≡（セーブ・ロード・設定・タイトルへ） |

設定：BGM/効果音の音量、ミュート、ふりがな（ルビ）表示、演出軽減、文字の速さ。

## ゲームの流れ

1. **タイトル** → **主人公設定**（ニックネーム・タイプ・髪/ジャケットの色）
2. **自宅の朝**：ミラ博士の手紙 → **ミラタウン**を自由に探索
3. **研究所**：相棒をテックモン／アグリモン／エネルモン／ロジモンから選ぶ → **能力体験**（修理・育成・回路・運搬のミニゲーム）
4. **街の異変**：店員・農家・配送係に聞き込み → 手がかりカード → **配送センター復旧**（原因の推理 → 担当ミラモン選び → 修理 → 積み込み → ルート選択）。未所有の子は一時的に借りられる
5. 店に野菜が戻り、**ワールドゲート**が開く。残りの相棒は街・森で、それぞれのミニゲームで仲間にできる
6. **ワールドマップ** → **第1ステージ グリーンランド（食料不足）**
   到着 → 6人の聞き込み・7か所の調査（事実/データ/予想/条件のラベル付きカード）→ **課題解決ボード**（原因→影響→結果をつなぐ。間違えると博士が段階的にヒント）→ 仲間集め（アクアモン：水路パズル、シードモン：種さがし、ドロモン：部品組立、フリズモン：氷運び）→ **配置計画**（水源・農場・倉庫・配送にミラモンを置き、予算120ミラ以内・90人分以上・環境80以上をめざす。水→生産→保存→配送→店の順に結果を表示、失敗時は一番の弱点をヒント）→ **世界の変化**（畑が緑に、水路に水、トラックが走り、市場に野菜）→ 技術・企業図鑑の解放
7. **第2ステージ アクアバレー（水不足・水質汚染）**：浄水・水道管・見回り・ルート選択で安全な水を届ける
8. **第3ステージ ボルトマウンテン（エネルギー）**：昼/夕方/夜の需要に対し、発電2か所＋蓄電＋省エネを組み合わせる
9. 第4ステージ以降は **開発中** と明示（ワールドマップに表示のみ）

いつでも：**図鑑**（ミラモン12体・技術10・世界の課題・企業・アイテム）、**マイ研究所**（同行ミラモン、育成・進化、ミラリンク技術開発、展示）、**ミラマート**（道具・おやつ・研究所の飾り）。

## フォルダ構成

```
miramon-world/
  index.html / vite.config.ts / tsconfig.json / playwright.config.ts
  public/assets/            画像素材（bg / monsters / chars / buildings）と asset-manifest.json
  src/
    data/                   開発キットの正規データ（monsters / links / world / stage01 .json）
    content/                ゲーム内容（maps/, dialogues, npcs, clues, board, items, techs(企業), quests）
    core/                   状態ストア・セーブ・イベントバス・アクション実行・音声
      rules/                純粋なルール計算（stage01/02/03, grid, minirules, progression）
    game/                   Phaser（WorldScene, PhaserGame, paint=プロシージャル描画, recolor）
    ui/                     React（components/, screens/, minigames/）
    styles/                 デザイントークン（app.css）と画面CSS（screens.css）
  tests/unit, tests/e2e     テスト
  docs/                     開発キットの資料（MASTER_PROMPT, SCENARIO）
  artifacts/screenshots/    実機スクリーンショット
```

## 素材の差し替え方法

- 同じパス・同じ形式（webp 透過 / jpg 背景）で `public/assets/` のファイルを置き換えるだけで反映されます。
- 進化形の画像を追加したら `src/content/monsters.ts` の `FORM_ART` に `{ tech: [2, 3] }` のように登録（`assets/monsters/tech_2.webp` を参照）。未登録の形態は「画像制作中」と表示されます。
- 主人公の髪/ジャケット色は元画像の赤ジャケット・茶髪をランタイムで再着色しています（`src/game/recolor.ts`）。
- 足りない素材と生成指示は `ASSET_REQUESTS.md`、出典は `public/assets/asset-manifest.json`。

## ステージの追加方法

1. `src/content/maps/` にマップ（地面・建物・小物・NPC・調べる場所・出口）を追加し `maps/index.ts` に登録
2. 会話を `src/content/dialogues.ts`、手がかりを `src/content/clues.ts` に追加
3. ステージ固有のルールを `src/core/rules/stageXX.ts`（純粋関数）に作り、`tests/unit` に成功ルート2つ以上のテストを書く
4. 計画画面を `src/ui/screens/PlacementScreen.tsx` に追加し、`WorldMapScreen.tsx` の `IMPLEMENTED` に登録
5. `data/world.json` の id と合わせる（ワールドマップは自動で表示）

エンジン（WorldScene・会話・アクション）の書き換えは不要です。

## 注意

- ステージの数値は学習用の**架空モデル**です（画面にも明示）。
- 企業紹介は事業・技術を学ぶためのもので、広告・提携・投資推奨ではありません。公式サイトで確認した内容のみ、URL と確認日つきで表示します。
- ゲーム内通貨「ミラ」は現実のお金と交換できません。課金・ガチャ・ランキング・連続ログイン報酬はありません。失敗しても所持金やミラモンは減りません。
