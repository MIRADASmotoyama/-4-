# 素材処理スクリプト（Python）

- `process_assets.py SRC_DIR public/assets [names...]`
  生成画像（白背景）を透過・トリミング・webp化して `public/assets/` に出力。
  ファイル名の接頭辞で処理が決まる：`mon_<id>` / `hero_*` / `dr_mira` / `chibi_<boy|girl>`（3分割）/ `npcs_<数>_<id1>-<id2>...`（横並びを分割）/ `bld_<name>` / `prop_<name>` / `bg_<name>`（jpg）
- `make_reference_crops.py`：開発キットの参考画像から、画像生成AI（image-to-image）に渡す参照用の切り抜きを作る

必要：`pip install "rembg[cpu]" pillow scipy numpy`（モデル isnet-anime は初回自動ダウンロード）
