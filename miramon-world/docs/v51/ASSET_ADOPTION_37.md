# 画像37点の採用状況（v5.1・2026-12-10）

- 結果：37点すべて採用・画面に接続（SHA一致 37/37）。参考のみ・未採用：なし。
- 照合：`design/v51-20261210/pack/ASSET_MANIFEST.csv` の37行と `public/assets/v5/` の実ファイルの SHA-256 を比較（一致 37/37）。
- 37点は静止素材として使い、水・電気・食料の量や接続はUIの別レイヤーで表示しています。
- 37点の一部は生成シートからの切り出し・拡大です（マニフェストの notes のとおり）。新しい手描き原画としては扱いません。場面内の一般の住民を正式NPCの立ち絵としては使っていません。
- タイムトラベル用の画像は追加していません。既存の正式原画 328 ファイルは v5 時点のハッシュと一致（変更 0）。
- 「意図した場面に合っているか」の目視確認は、PCのスクリーンショットで行いました（児童・実機iPadでの確認は未検証）。

| # | 枠ID | 名前 | ファイル | SHA一致 | 表示先 | 状態 |
|---|---|---|---|---|---|---|
| 1 | `v5.s1.site.farm` | 第1 聞きこみ：畑（水が来ない・人手不足） | `public/assets/v5/s1_site_farm.webp` | 一致 | S1 現地調査：畑の場面（S1Field、調べる対象を重ねる） | 採用（画面で参照） |
| 2 | `v5.s1.site.store` | 第1 聞きこみ：倉庫（冷蔵室が小さい） | `public/assets/v5/s1_site_store.webp` | 一致 | S1 現地調査：倉庫の場面 | 採用（画面で参照） |
| 3 | `v5.s1.site.truck` | 第1 聞きこみ：配送センター（トラック1台） | `public/assets/v5/s1_site_truck.webp` | 一致 | S1 現地調査：配送センターの場面 | 採用（画面で参照） |
| 4 | `v5.s1.site.market` | 第1 聞きこみ：市場（形の悪い野菜） | `public/assets/v5/s1_site_market.webp` | 一致 | S1 市場の異変（導入）＋現地調査：市場 | 採用（画面で参照） |
| 5 | `v5.s1.site.home` | 第1 聞きこみ：住民の家（買える量が少ない） | `public/assets/v5/s1_site_home.webp` | 一致 | S1 現地調査：家の場面 | 採用（画面で参照） |
| 6 | `v5.s2.lab` | 第2 水の実験（川・わき水・雨水、浄水の順番） | `public/assets/v5/s2_lab.webp` | 一致 | S2 水の実験室（試料・ビーカーの背景） | 採用（画面で参照） |
| 7 | `v5.s2.network` | 第2 水の道（水源→浄水→タンク→管→家庭・畑・工場） | `public/assets/v5/s2_network.webp` | 一致 | S2 水の道キャンバスの「しくみの説明図」（実際の接続はUIで可変） | 採用（画面で参照） |
| 8 | `v5.s3.grid` | 第3 発電と蓄電（太陽・風・水・電池） | `public/assets/v5/s3_grid.webp` | 一致 | S3 制御室：発電・送電の図 | 採用（画面で参照） |
| 9 | `v5.s3.forecast` | 第3 天気予報とあしたの電気 | `public/assets/v5/s3_forecast.webp` | 一致 | S3 制御室：天気予報カード | 採用（画面で参照） |
| 10 | `v5.boss.s1.vines` | ボス戦の目的：畑・倉庫・市場をふさぐツル | `public/assets/v5/boss_s1_vines.webp` | 一致 | S1 到着のつるイベント＋決戦の目的パネル | 採用（画面で参照） |
| 11 | `v5.boss.s2.river` | ボス戦の目的：にごった川がすみわたる | `public/assets/v5/boss_s2_river.webp` | 一致 | S2 決戦の目的パネル | 採用（画面で参照） |
| 12 | `v5.boss.s3.hospital` | ボス戦の目的：嵐の中で病院の電気を守る | `public/assets/v5/boss_s3_hospital.webp` | 一致 | S3 決戦の目的パネル | 採用（画面で参照） |
| 13 | `v5.research.news` | 投資の調べ学習：ニュースを読むコインモン | `public/assets/v5/research_news.webp` | 一致 | 投資の調べ学習（ケース調査）のバナー | 採用（画面で参照） |
| 14 | `v5.mission.tech.r` | 専門ミッションの場面：センサーの記録から異常を見つけよう | `public/assets/v5/mission/tech.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 15 | `v5.mission.tech.e` | 専門ミッションの場面：2つのグラフの関係を読もう | `public/assets/v5/mission/tech.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 16 | `v5.mission.agri.r` | 専門ミッションの場面：畑に合う作物を植えよう | `public/assets/v5/mission/agri.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 17 | `v5.mission.agri.e` | 専門ミッションの場面：限られた水で収穫を計画しよう | `public/assets/v5/mission/agri.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 18 | `v5.mission.ener.r` | 専門ミッションの場面：昼の電気を夜に回そう | `public/assets/v5/mission/ener.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 19 | `v5.mission.ener.e` | 専門ミッションの場面：天気予報で発電の組み合わせを選ぼう | `public/assets/v5/mission/ener.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 20 | `v5.mission.logi.r` | 専門ミッションの場面：届ける順番を決めよう | `public/assets/v5/mission/logi.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 21 | `v5.mission.logi.e` | 専門ミッションの場面：2台のトラックで分けて運ぼう | `public/assets/v5/mission/logi.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 22 | `v5.mission.aqua.r` | 専門ミッションの場面：どろ水をきれいにする順番 | `public/assets/v5/mission/aqua.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 23 | `v5.mission.aqua.e` | 専門ミッションの場面：3つの地区に水を分けよう | `public/assets/v5/mission/aqua.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 24 | `v5.mission.seed.r` | 専門ミッションの場面：土地に合うタネを選ぼう | `public/assets/v5/mission/seed.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 25 | `v5.mission.seed.e` | 専門ミッションの場面：病気に負けない植え方 | `public/assets/v5/mission/seed.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 26 | `v5.mission.dro.r` | 専門ミッションの場面：空から水路のもれを見つけよう | `public/assets/v5/mission/dro.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 27 | `v5.mission.dro.e` | 専門ミッションの場面：バッテリー内で見回るルート | `public/assets/v5/mission/dro.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 28 | `v5.mission.friz.r` | 専門ミッションの場面：食べ物を正しく保存しよう | `public/assets/v5/mission/friz.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 29 | `v5.mission.friz.e` | 専門ミッションの場面：売れ残りを捨てない計画 | `public/assets/v5/mission/friz.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 30 | `v5.mission.gear.r` | 専門ミッションの場面：止まった機械の原因をさぐろう | `public/assets/v5/mission/gear.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 31 | `v5.mission.gear.e` | 専門ミッションの場面：修理の優先順位 | `public/assets/v5/mission/gear.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 32 | `v5.mission.coin.r` | 専門ミッションの場面：予算の使い道を決めよう | `public/assets/v5/mission/coin.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 33 | `v5.mission.coin.e` | 専門ミッションの場面：目的に合うお金の計画 | `public/assets/v5/mission/coin.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 34 | `v5.mission.cure.r` | 専門ミッションの場面：薬を必要なところへ | `public/assets/v5/mission/cure.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 35 | `v5.mission.cure.e` | 専門ミッションの場面：停電の夜、病院の電気をどう使う？ | `public/assets/v5/mission/cure.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 36 | `v5.mission.link.r` | 専門ミッションの場面：電波を届けるアンテナの場所 | `public/assets/v5/mission/link.r.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
| 37 | `v5.mission.link.e` | 専門ミッションの場面：だれに、どの情報を、いつ届ける？ | `public/assets/v5/mission/link.e.webp` | 一致 | 専門ミッション画面：考える手順では左上の絵、「やってみよう」では背景の帯（MissionSim） | 採用（画面で参照） |
