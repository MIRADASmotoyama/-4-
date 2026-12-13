# MIRAMON WORLD コアゲーム再設計 — はじめに読む

作成日：2026-12-02 ／ 対象：体験版 安定版（コミット `6baaf6f`・`25a2b62`。ゲーム本体は**一切変更していません**）

## この資料のルール（ラベル）

| ラベル | 意味 |
|---|---|
| **【既存】** | 現行ゲームのコード・データにある仕様（`src/` を読んで確認） |
| **【検証済み】** | 検証スクリプトで実際に計算した数値（机上の全探索。**児童のプレイテストではない**） |
| **【提案】** | この再設計で新しく提案するもの。未実装 |
| **【仮データ】** | 提案モデルの数値。調整前提の暫定値 |
| **【仮説】** | 未検証の見込み（子どもの反応・所要時間など）。プレイテストで確かめる |

## いちばん大事な結論（3行）

1. **【検証済み】** 現行の第1〜3ステージは「組み合わせは多いが、作戦は少ない」。第1は農場に誰を置いても成否が同じ、第2の近道ルートAは成功0件、第2・第3は予算オーバーが1件も起きない＝お金の判断が働いていない。
2. **【提案】** ミラモンごとに「役割の核＋3つ以上の使い道＋弱点」を持たせ、**維持費・2期（時間）・3つの評価軸**を加えた提案モデルを作り、全探索で「最小成功プランが3つ以上」「予算が効く」「失敗の型が3種類以上」など6つのガードレールを全ステージで満たすことを確認した（仮データ）。
3. **【提案】** ストーリーモードはボードを7割記入済みにして「1か所を選ぶ」から始め、チャレンジ／フリー計画で自由度を上げる。進化は作業量ではなく「使って試した経験」で起きるようにする。

## 資料の地図

| No. | ファイル | 内容 |
|---|---|---|
| 01 | [01_CURRENT_GAME_AUDIT.md](01_CURRENT_GAME_AUDIT.md) | 全システムの監査（8観点） |
| 02 | [02_DESIGN_PRINCIPLES.md](02_DESIGN_PRINCIPLES.md) | 15の設計原則 |
| 03 | [03_FUN_ANALYSIS.md](03_FUN_ANALYSIS.md) | 面白さの分析（何が楽しいか・どこで止まるか） |
| 04 | [04_MONSTER_ABILITY_DESIGN.md](04_MONSTER_ABILITY_DESIGN.md) | 12体の能力設計（表：`data/monster_abilities.csv`） |
| 05 | [05_MONSTER_FACILITY_MATRIX.md](05_MONSTER_FACILITY_MATRIX.md) | ミラモン×施設（表：`data/monster_facility_matrix.csv`、自動生成） |
| 06 | [06_NEW_MONSTER_CANDIDATES.md](06_NEW_MONSTER_CANDIDATES.md) | 新ミラモン候補6体の評価（Ver.1.0は12体のまま） |
| 07 | [07_EVOLUTION_GROWTH.md](07_EVOLUTION_GROWTH.md) | 進化・成長（表：`data/monster_evolution.csv`） |
| 08 | [08_MIRALINK_REDESIGN.md](08_MIRALINK_REDESIGN.md) | ミラリンク・技術開発（表：`data/miralink_recipes.csv`） |
| 09 | [09_STAGE_SOLUTION_VERIFICATION.md](09_STAGE_SOLUTION_VERIFICATION.md) | **現行**第1〜3ステージの全探索結果 |
| 10〜12 | [10](10_STAGE01_REDESIGN.md)・[11](11_STAGE02_REDESIGN.md)・[12](12_STAGE03_REDESIGN.md) | 各ステージの再設計（提案モデルと全探索） |
| 13 | [13_DIFFICULTY_PROGRESSION_MODES.md](13_DIFFICULTY_PROGRESSION_MODES.md) | 段階的な難しさ・3モード |
| 14 | [14_BOARD_HINT_SPEC.md](14_BOARD_HINT_SPEC.md) | ボード仕様・3段階ヒント |
| 15 | [15_INQUIRY_NOTEBOOK.md](15_INQUIRY_NOTEBOOK.md) | 探究学習・冒険ノート自動記録 |
| 16 | [16_ECONOMY_COMPANIES.md](16_ECONOMY_COMPANIES.md) | 経済（予算・維持費・時間）・企業・コインモン |
| 17 | [17_RESULTS_RETRY_CHALLENGES.md](17_RESULTS_RETRY_CHALLENGES.md) | 結果・やり直し・チャレンジ条件 |
| 18 | [18_WORLD_COLLECTION_EXPLORATION.md](18_WORLD_COLLECTION_EXPLORATION.md) | 世界の発展・収集・探索・報酬・バトルの位置づけ |
| 19 | [19_CLASSROOM_USE.md](19_CLASSROOM_USE.md) | 授業での使い方・先生機能 |
| 20 | [20_UI_UX_REVIEW.md](20_UI_UX_REVIEW.md) | 4年生目線のUI/UX・機能の段階解放 |
| 21 | [21_ASSET_REQUESTS_NEXT.md](21_ASSET_REQUESTS_NEXT.md) | 次に必要な素材（表：`data/asset_requests_next.csv`） |
| 22 | [22_ARCHITECTURE_DATA_DRIVEN.md](22_ARCHITECTURE_DATA_DRIVEN.md) | データ駆動・共通シミュレーター・セーブ移行 |
| 23 | [23_BALANCE_TESTING_PLAYTEST.md](23_BALANCE_TESTING_PLAYTEST.md) | バランス検証・机上プレイテスト（A〜E）・今後のE2E |
| 24 | [24_IMPROVEMENTS_ROADMAP.md](24_IMPROVEMENTS_ROADMAP.md) | 改善提案20件・削る/まとめる提案・Phase 0〜10（P0〜P3） |
| 25 | [25_DECISION_REGISTER.md](25_DECISION_REGISTER.md) | 決定事項・未決事項の一覧（承認待ち） |

## ZIP（MIRAMON_Core_Redesign_Review）の分け方

| Part | 入っている資料 |
|---|---|
| Part1 core_docs | 00・01・02・03・24・25、`data/README.md`、`improvement_priorities.csv` |
| Part2 monsters_evolution_miralink_companies | 04〜08、ミラモン・進化・ミラリンクの CSV |
| Part3 stages_economy_verification | 09〜12・16・17、全探索の CSV/JSON、`strategy_digest.md` |
| Part4 board_ui_difficulty_screenshots | 13・14・15・18・19・20、難易度・解放の CSV、既存画面のスクリーンショット |
| Part5 plan_assets_tests_scripts | 21・22・23、素材 CSV、机上プレイテスト、検証スクリプト一式 |

どの Part にも 00（この資料）が入っています。どの ZIP も中身は `MIRAMON_Core_Redesign_Review/` フォルダなので、5つを同じ場所に展開すると1つのフォルダにまとまり、資料間のリンクが開けます。

## データとスクリプト

- `data/` … 検証結果と設計表（CSV は Excel で開ける UTF-8 BOM 付き）。一覧は [data/README.md](data/README.md)。
- `scripts/` … 検証用スクリプト（ゲーム本体のビルド・`npm test` には含まれない）。

```bash
cd miramon-world
npx vitest run --config design/core-redesign/scripts/vitest.analysis.config.ts   # 全探索（1秒未満）
python3 -I design/core-redesign/scripts/digest.py                                # 代表プラン抜粋
python3 -I design/core-redesign/scripts/build_design_csv.py                      # 設計表CSV
```

## 作業状況（中断・再開用）

- 完了：既存コード分析、データ抽出、現行全探索、提案モデル全探索、設計資料00〜25、CSV/JSON、ZIP。
- 未完了：児童による実プレイテスト（未実施）、提案の実装（未着手・承認待ち）、新規素材（ChatGPT担当）。
- 次：[25_DECISION_REGISTER.md](25_DECISION_REGISTER.md) の「承認待ち」を決める → Phase 1（[24](24_IMPROVEMENTS_ROADMAP.md)）。
