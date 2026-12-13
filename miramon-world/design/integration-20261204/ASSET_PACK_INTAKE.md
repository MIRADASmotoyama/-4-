# ASSET_PACK_INTAKE — ChatGPT の素材パックを受け入れる手順

## 対象と状態（2026-12-04）

| パック | 点数 | 状態（2026-12-04 受領） |
|---|---|---|
| Work Roles Asset Pack | 59 | 受領・確認済み。24 採用（役割カード 12・職場の場面 12）、35 保留 |
| Expansion Assets Pack | 61 | 受領・確認済み。10 採用（地域 4・前後比較 6）、51 保留 |
| Volt Facilities Pack | 4 | 受領・確認済み。3 採用（太陽光・風力・蓄電）、変電所は保留 |
| HQ Work Pack 01（アグリモンの収穫シーン） | 1 | 受領・確認済み。`work.agri.stage01` に採用 |
| HQ Work Pack 02（ロジモン） | 1 | 受領。正式原画と不一致のため**採用保留** |

結果のくわしい内容：`ASSET_INTAKE_REPORT_20261204.md`

渡し方は次のどれか。
- リポジトリの `design/incoming/<パック名>/` にコミットする（画像と manifest.json）。
- 会話に ZIP をアップロードする。

## 受け入れの流れ

1. **品質チェック**（ファイルは何も書きかえない）
   - コマンド：`python3 -I scripts/review-asset-pack.py design/incoming/<パック名>`
   - 結果は `design/integration-20261204/pack_review_<パック名>.csv` に出る。
   - CSV の内容：
     - 画像のサイズ、透過しているか
     - 判定（A：採用候補／B：縮小して使える／C：用途を限定）
     - 対応するアートスロット
     - 既存のファイル名とぶつかっていないか
2. **対応表をつくる**
   - CSV を見て、採用するものだけを `docs/asset-import/<パック名>_mapping.csv` に書く。列は id と target_path。
   - target_path は、スロットに登録した**新しい**パスにする。
     - 例：`public/assets/work/agri_stage01.webp`
3. **取り込み**
   - まず書き込まずに確認する：`python3 -I scripts/import-asset-pack.py --pack … --mapping …`
   - 問題がなければ `--apply` をつけて実行する。
   - このスクリプトの決まり：
     - SHA-256 を照合する。
     - 既にファイルがあれば上書きせず、スキップする。
     - `public/` 以外には書かない。
4. **切り替えの確認**
   - `npm run assets:docs` を実行すると、スロットが正式画像に切り替わる。
   - そのあと `npm run test:e2e` でスクリーンショットを撮り、正式立ち絵と並べて見比べる。

## 採用の基準

- **正式原画は上書きしない。**
  - 対象：`public/assets/monsters/<id>.webp`、`<id>_2.webp`、`<id>_3.webp`、立ち絵、既存の施設絵。
  - 同じ名前の画像が届いたら、新しい名前で置く。
- **A：採用候補**
  - スロットの解像度以上ある。
  - ミラモンの顔・配色・体の比率が正式原画と一致している。
  - 画像に文字・ロゴがない。
- **B：縮小して使える**
  - 一覧のサムネイルや、図鑑の小さな絵にだけ使う。
  - 結果画面の大きな枠には使わない。
- **C：用途を限定する**
  - 512px 未満のもの、色が極端に少ない（簡単な図）もの。
  - アイコンや参考図に限って使う。ゲーム画面の主役の絵には使わない。
- **同じ枠に候補が複数あるとき**
  - 高品質なほうを採用する。HQ Work Pack を優先する。
  - 採用しなかったものは `design/incoming/` に残し、削除しない。
- **実在企業のロゴ・写真に見えるものは採用しない。**
- **画像の中の数字・文章はゲームでは使わない。** 正式なゲームデータ（`src/data`）を優先する。

## 届いたらまず入れる場所（優先度 P1）

- `work.<ミラモン>.stage01`（第1ステージの9場面）
  - 置き場所：`public/assets/work/<id>_stage01.webp`
  - 表示される画面：結果「ミラモンのはたらき」、現実世界への扉 p2、図鑑
- HQ Work Pack のアグリモンの収穫シーン → `work.agri.stage01` の第一候補
- Volt Facilities Pack
  - 第3ステージの施設スロット：fac.solar / fac.wind / fac.hydro / fac.battery / fac.powerplant / fac.town
  - この6つはどれもまだ正式画像がない（いまは解決カードの絵で代用している）。
  - 品質が A 判定なら、そのまま入れられる。
