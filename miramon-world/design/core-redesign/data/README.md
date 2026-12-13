# data/ の一覧

| ファイル | 中身 | 区分 | 作り方 |
|---|---|---|---|
| `stage01_solution_results.csv` | 現行 第1の全組み合わせ（640） | 既存仕様→検証済み | `current.analysis.ts` |
| `stage02_solution_results.csv` | 現行 第2（72） | 同上 | 同上 |
| `stage03_solution_results.csv` | 現行 第3（192、並び順違いを含む） | 同上 | 同上 |
| `simulation_results.json` | 現行＋提案＋机上プレイテストのまとめ | 検証済み／仮データ | `merge` 手順（下記） |
| `simulation_results.current.json` | 現行のまとめ | 検証済み | `current.analysis.ts` |
| `simulation_results.proposal.json` | 提案モデルのまとめ・ガードレール判定 | 仮データ | `proposal.analysis.ts` |
| `proposal_stage0{1,2,3}_v2_results.csv` | 提案モデルの全組み合わせ | 仮データ | `proposal.analysis.ts` |
| `persona_desk_playtest.json` | 机上プレイテスト A〜E | 机上（児童ではない） | `persona.analysis.ts` |
| `strategy_digest.md` | 代表プランの抜粋 | 検証済み／仮データ | `digest.py` |
| `monster_facility_matrix.csv` | ミラモン×施設 | 既存＋提案 | `matrix.analysis.ts` |
| `monster_abilities.csv` | 12体の能力設計 | 提案 | `build_design_csv.py` |
| `monster_evolution.csv` | 進化（名前は既存、効果は提案） | 提案 | 同上 |
| `miralink_recipes.csv` | ミラリンク（既存10＋案7） | 既存＋提案 | 同上 |
| `stage_difficulty_matrix.csv` | ステージ×モード | 提案・仮データ | 同上 |
| `feature_unlocks.csv` | 機能の解放時期 | 既存＋提案 | 同上 |
| `economy_parameters.csv` | お金の値 | 既存＋提案 | 同上 |
| `challenge_conditions.csv` | チャレンジ条件と成立確認 | 提案 | 同上 |
| `improvement_priorities.csv` | 改善提案22件 | 提案 | 手作業（`24` と対応） |
| `asset_requests_next.csv` | 次の素材20件 | 提案 | 手作業（`21` と対応） |

CSV は UTF-8（BOM 付き）。数値の列は計算結果そのまま。

```bash
cd miramon-world
npx vitest run --config design/core-redesign/scripts/vitest.analysis.config.ts
python3 -I design/core-redesign/scripts/digest.py
python3 -I design/core-redesign/scripts/build_design_csv.py
python3 -I design/core-redesign/scripts/merge_results.py
```
