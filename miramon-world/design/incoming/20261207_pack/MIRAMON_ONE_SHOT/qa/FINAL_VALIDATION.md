# 最終パック検査

実行コマンド：`python qa/validate_pack.py`（Pillow使用）

```text
PASS: legacy 10+new 3, unique pairs/effects, 23 official hashes, 381 asset references, 126 ledger rows, 69 knowledge quizzes, 15 board steps, 6 advanced tasks, 9 investment models/11 updates, compound arithmetic and separated enterprise/fictional image hashes
```

- 画像ファイル総数（再利用・複数形式を含む）: 389
- 追加フォルダ画像数: 269（新規組版・再利用を含む）
- 実ゲームのテストではない。画像採用判定、実装、ゲームバランス、実機・児童試遊は未確認。
- `FINAL_REVIEW.md` と全126件の `V5_FULL_CROSSWALK.csv` が最新。
