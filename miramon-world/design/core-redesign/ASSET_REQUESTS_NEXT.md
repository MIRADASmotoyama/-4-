# ASSET_REQUESTS_NEXT（2026-12-03）— ChatGPT への画像依頼

- 全件の詳細（ID・ファイル名・保存先・解像度・形式・透過・ミラモン・参考原画・画面・タイミング・描く仕事・バリエーション・アニメーション・既存素材の再利用・優先度）は `ASSET_REQUESTS_NEXT.csv` を見てください。
- 共通：MIRAMON WORLD の画風（紺 #1d2b53 の輪郭・セル塗り・明るい色）。**画像に文字・ロゴを入れない**。正式原画（`public/assets/monsters/*.webp`）は上書きしない。
- **実在企業の写真・ロゴ・偽の企業写真はつくらない**（使用許諾がないため）。人物は架空で、特定の団体名・制服ロゴは入れない。
- 新しい UI は今、既存のアートスロット（施設・ミラモン立ち絵）とアイコンで動いています。画像が届いたら `scripts/build-art-slots.mjs` に枠を登録して差し替えます。

| ID | 区分 | 保存先 | 解像度 | 透過 | 描くもの | 優先度 |
|---|---|---|---|---|---|---|
| A-tech | A ミラモンの作業ポーズ | `public/assets/monsters/work/tech_work.webp` | 768x768 | yes | 分析・自動化・IT：データで収穫の時期や必要な量を予測する / 昼に余った電気を大型バッテリーにためる / 浄水の機械を | P1 |
| A-agri | A ミラモンの作業ポーズ | `public/assets/monsters/work/agri_work.webp` | 768x768 | yes | 農業・食料生産：作物の世話をして、収穫を増やす | P1 |
| A-ener | A ミラモンの作業ポーズ | `public/assets/monsters/work/ener_work.webp` | 768x768 | yes | 発電：冷蔵庫を動かす電気を送る（サポート） / 太陽の光で昼にたくさん電気をつくる | P1 |
| A-logi | A ミラモンの作業ポーズ | `public/assets/monsters/work/logi_work.webp` | 768x768 | yes | 輸送・物流：水を送る道すじを整え、むだなく村へ届ける / 配送ルートを工夫して、市場まで運ぶ | P1 |
| A-aqua | A ミラモンの作業ポーズ | `public/assets/monsters/work/aqua_work.webp` | 768x768 | yes | 水の確保・浄水・供給：川のにごった水をろ過して、飲める水にする / 川の流れで、一日中おなじだけ発電する / 水源から水 | P1 |
| A-seed | A ミラモンの作業ポーズ | `public/assets/monsters/work/seed_work.webp` | 768x768 | yes | 品種改良・研究開発：少ない水でも育つ品種で、収穫を増やす / 育てやすい品種を研究して、畑で育てる | P1 |
| A-dro | A ミラモンの作業ポーズ | `public/assets/monsters/work/dro_work.webp` | 768x768 | yes | 調査・点検・精密作業：空から水道管を見回り、もれている所を見つける / 空から畑を調べ、水やりや見回りを手伝う | P1 |
| A-friz | A ミラモンの作業ポーズ | `public/assets/monsters/work/friz_work.webp` | 768x768 | yes | 冷却・冷凍・保存：倉庫を冷やして、野菜が傷まないように守る | P1 |
| A-gear | A ミラモンの作業ポーズ | `public/assets/monsters/work/gear_work.webp` | 768x768 | yes | 機械・設備の製造・修理：こわれた水道管を直して、もれを止める / 風車を組み立てて、夜も風で発電する | P1 |
| A-coin | A ミラモンの作業ポーズ | `public/assets/monsters/work/coin_work.webp` | 768x768 | yes | 資金計画・予算管理：省エネの計画を立てて、電気代と使う量を減らす | P1 |
| A-cure | A ミラモンの作業ポーズ | `public/assets/monsters/work/cure_work.webp` | 768x768 | yes | 医療・健康・衛生：水の安全を調べ、病気のもとを取りのぞく | P1 |
| A-link | A ミラモンの作業ポーズ | `public/assets/monsters/work/link_work.webp` | 768x768 | yes | 通信・情報共有：「昼に使ってね」と伝えて、夕方の電気を昼へずらす / センサーの情報を集めて、もれや汚れをすぐ知らせる  | P1 |
| B-water_flow | B 作業エフェクト | `public/assets/effects/fx_water_flow.webp` | 512x256 | yes | 水が水路を流れるエフェクト | P2 |
| B-cold_sparkle | B 作業エフェクト | `public/assets/effects/fx_cold_sparkle.webp` | 512x256 | yes | 冷気・雪の結晶 | P2 |
| B-crop_grow | B 作業エフェクト | `public/assets/effects/fx_crop_grow.webp` | 512x256 | yes | 作物が伸びる芽 | P2 |
| B-truck_move | B 作業エフェクト | `public/assets/effects/fx_truck_move.webp` | 512x256 | yes | 配送トラックの移動 | P2 |
| B-power_spark | B 作業エフェクト | `public/assets/effects/fx_power_spark.webp` | 512x256 | yes | 電気の流れ・電球が点く | P2 |
| B-repair_spark | B 作業エフェクト | `public/assets/effects/fx_repair_spark.webp` | 512x256 | yes | 修理の火花・歯車 | P2 |
| B-signal_wave | B 作業エフェクト | `public/assets/effects/fx_signal_wave.webp` | 512x256 | yes | 通信の電波 | P2 |
| B-scan_beam | B 作業エフェクト | `public/assets/effects/fx_scan_beam.webp` | 512x256 | yes | ドローンの調査ビーム | P2 |
| B-heal_glow | B 作業エフェクト | `public/assets/effects/fx_heal_glow.webp` | 512x256 | yes | 衛生チェックの光 | P2 |
| C-monitor | C 施設 | `public/assets/facilities/monitor.webp` | 768x768 | yes | センサーで水道管を見張る監視所 | P2 |
| C-grid | C 施設 | `public/assets/facilities/grid.webp` | 768x768 | yes | スマートグリッドの制御室 | P2 |
| C-datahub | C 施設 | `public/assets/facilities/datahub.webp` | 768x768 | yes | 農家・倉庫・市場の情報共有ハブ | P2 |
| C-clinic | C 施設 | `public/assets/facilities/clinic.webp` | 768x768 | yes | 水の衛生チェックをする検査室 | P2 |
| D-guided-frame | D 課題解決ボード | `public/assets/ui/board/guided_question.webp` | 1200x160 | yes | 「A → ？ → C」の問題帯の背景（クリーム色パネル・黄色の空欄） | P3 |
| D-area-icons | D 課題解決ボード | `public/assets/ui/board/area_{1..4}.webp` | 128x128 ×4 | yes | 4エリア（状況／課題／必要な仕事と役割／実行）のアイコン | P3 |
| E-ifnot | E 結果画面 | `public/assets/ui/result/ifnot_empty_slot.webp` | 256x256 | yes | ミラモンがいない空の持ち場（点線の影・？マーク） | P2 |
| F-door | F 現実世界への扉 | `public/assets/ui/discovery/real_world_door.webp` | 1280x400 | no | ゲームの世界から現実の街へつながる扉（ミラモンたちがのぞきこむ） | P1 |
| F-job-water | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_water.webp` | 640x400 | no | 水道の仕事（浄水場で働く人・水道管を直す人） | P2 |
| F-job-health | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_health.webp` | 640x400 | no | 保健所・医療の仕事（水質検査・看護師） | P2 |
| F-job-disaster | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_disaster.webp` | 640x400 | no | 防災・消防の仕事（防災無線・見回り） | P2 |
| F-job-power | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_power.webp` | 640x400 | no | 電気をつくる・送る仕事（発電所・送電線の点検） | P2 |
| F-job-farming | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_farming.webp` | 640x400 | no | 農家の仕事（畑で収穫） | P2 |
| F-job-irrigation | F 現実世界への扉（仕事の種類） | `public/assets/ui/discovery/job_irrigation.webp` | 640x400 | no | 用水路・ため池を管理する仕事 | P2 |
| F-company-cards | F 現実世界への扉（実在企業） | `—` | — | — | 実在企業の写真・ロゴは使用許諾がないため作らない。関連ミラモンの正式原画で表す | — |
| G-village | G 応用ミッション | `public/assets/bg/mission_mountain_village.webp` | 1280x720 | no | 山おくの小さな村とせまい山道、暑い日差し | P2 |
| G-coolbox | G 応用ミッション | `public/assets/items/cool_medicine_box.webp` | 256x256 | yes | 冷やしたまま運ぶくすりの箱（雪の結晶マーク） | P3 |
| H-notebook | H じぶんの解決策 | `public/assets/ui/inquiry/inquiry_notebook.webp` | 640x400 | yes | 主人公とミラモンがノートにアイデアを書く | P3 |
| H-rank0 | H 研究ポイントの称号 | `public/assets/ui/inquiry/rp_rank_0.webp` | 256x256 | yes | 称号バッジ「みならい研究員」（文字なし、星やリボンの数で段階を表す） | P3 |
| H-rank1 | H 研究ポイントの称号 | `public/assets/ui/inquiry/rp_rank_1.webp` | 256x256 | yes | 称号バッジ「研究員」（文字なし、星やリボンの数で段階を表す） | P3 |
| H-rank2 | H 研究ポイントの称号 | `public/assets/ui/inquiry/rp_rank_2.webp` | 256x256 | yes | 称号バッジ「主任研究員」（文字なし、星やリボンの数で段階を表す） | P3 |
| H-rank3 | H 研究ポイントの称号 | `public/assets/ui/inquiry/rp_rank_3.webp` | 256x256 | yes | 称号バッジ「ミラモン博士の助手」（文字なし、星やリボンの数で段階を表す） | P3 |
| I-guidebook | I 図鑑「社会の攻略本」 | `public/assets/ui/zukan/society_guidebook.webp` | 512x384 | yes | ミラモンの仕事が描かれた本（表紙） | P3 |
| I-role-icons | I 図鑑「社会の攻略本」 | `public/assets/ui/roles/role_<monsterId>.webp` | 128x128 ×12 | yes | 12の専門の役割アイコン（分析・自動化・IT、農業・食料生産、発電、輸送・物流、水の確保・浄水・供給、品種改良・研究開発 | P2 |

## ワイヤーフレーム（文字版）
`design/core-redesign/WIREFRAMES_V2.md` を参照（現実世界への扉・じぶんの解決策・講師ツール）。実際の画面のスクリーンショットは `artifacts/screenshots/r01〜r10_*.png`。
