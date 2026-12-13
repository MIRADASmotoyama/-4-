# 22 データ駆動の設計・共通シミュレーター・セーブ移行【提案】

## 1. 現状【既存】

| 部分 | 現行 |
|---|---|
| 第1の式 | `src/data/stage01.json`（数値）＋ `src/core/rules/stage01.ts`（式・ヒント・比較） |
| 第2・第3の式 | `stage02.ts`・`stage03.ts` に数値と式が一緒（定数 `STAGE02`・`STAGE03`） |
| ボード | `src/content/boards/*.ts`（カード・関係・立場・解決策） |
| 技術カード | 第1だけ `STAGE01_TECH`（`stage01.ts` 内） |
| セーブ | v1（`src/core/save.ts`、sanitize あり） |

## 2. 共通シミュレーター（案）

検証スクリプトの `scripts/proposal-models.ts` がその試作。ステージは**データ**、計算は**共通の部品**。

```ts
// src/core/sim/types.ts（案）
interface StageDef {
  id: string; seasons: number; targets: { out: number; env: number };
  slots: Record<string, OptionDef[]>;   // 枠と選択肢
  techs: OptionDef[];                   // 技術カード
  model: 'chain' | 'water2' | 'energy3'; // 計算のしかた（共通部品の組み合わせ）
}
interface OptionDef { id: string; monster?: string; cost: number; upkeep: number; eco: number; effects: Record<string, number> }
interface Profile { id: 'story' | 'challenge' | 'free'; budget: number; prefill: number; maxTechs: number; criteria: number }
function simulate(stage: StageDef, profile: Profile, plan: Plan): Result  // 純粋関数
```

- 計算部品：`chain`（工程の最小値＝ボトルネック）、`seasons`（期ごとに計算して最小）、`timeBlocks`（時間帯と蓄電）。現行の3ステージはこの3つの組み合わせで書ける。
- ヒント文はデータに持たせる（失敗の型ごと）。
- **移行の安全策**：まず現行の `simulate` / `simulate02` / `simulate03` と**同じ結果を返す**ことを、全探索（640＋72＋192通り）で1件ずつ比べてから切り替える（このスクリプトがそのまま回帰テストになる）。

## 3. 難易度プロファイル

ステージ定義とは別ファイル（[13](13_DIFFICULTY_PROGRESSION_MODES.md) §3）。予算や事前記入率をモードで変える。

## 4. セーブ v1 → v2（壊さない）

| 追加する項目（案） | 型 | v1 からの移行 |
|---|---|---|
| `results[stage]` | 最大3件の保存した結果 | 空配列 |
| `predictions[stage]` | 予想と結果 | 空配列 |
| `usedCount[monster]` | 配置して実行した回数（進化条件用） | 0 |
| `techLevel[tech]` | 技術開発の段階 1〜3 | 発見済みは1 |
| `medals` | 作戦メダル | 空配列 |
| `mode[stage]` | 最後に遊んだモード | `story` |

- `version: 2` にし、読み込み時に `migrate(v1)` で項目を足すだけ（既存項目は変えない・消さない）。
- v1 のセーブで遊んでいた子は、クリア済みステージ・仲間・技術・ミラをそのまま引き継ぐ。
- 単体テスト：v1 の実データ（既存テストのフィクスチャ）を読み込み、v2 になっても既存の値が同じであること。
- **今回はセーブ形式を変更していない**。

## 5. 今回作った検証の仕組み

| ファイル | 役割 |
|---|---|
| `scripts/vitest.analysis.config.ts` | 検証専用の設定（`npm test` には入らない） |
| `scripts/current.analysis.ts` | 現行3ステージの全探索 |
| `scripts/proposal-models.ts` / `proposal.analysis.ts` | 提案モデルと全探索・ガードレール判定 |
| `scripts/matrix.analysis.ts` | ミラモン×施設表の自動生成 |
| `scripts/persona.analysis.ts` | 机上プレイテスト（A〜E） |
| `scripts/digest.py` / `build_design_csv.py` | 抜粋・設計表 |
