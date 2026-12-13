# 代表プラン抜粋（自動生成）

`scripts/digest.py` が CSV から作成します。**既存**＝現行ゲームの式で計算した結果（検証済み・机上）。**提案**＝仮データのモデルで計算した結果です。どちらも児童のプレイテスト結果ではありません。

## 第1ステージ 現行（既存・検証済み）

- 組み合わせ 640 ／ 成功 81 ／ ムダのない成功プラン（最小成功プラン）14

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `water=aqua farm=agri storage=- delivery=logi +friz-logi` | 80 | 90 | 85 |
| `water=aqua farm=agri storage=- delivery=logi +ener-friz` | 85 | 95 | 84 |
| `water=aqua farm=seed storage=- delivery=logi +friz-logi` | 85 | 90 | 93 |
| `water=aqua farm=dro storage=- delivery=logi +friz-logi` | 85 | 94 | 88 |
| `water=aqua farm=tech storage=- delivery=logi +friz-logi` | 90 | 99 | 88 |
| `water=aqua farm=seed storage=- delivery=logi +ener-friz` | 90 | 95 | 92 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `water=aqua farm=agri storage=- delivery=logi +agri-tech` | 80 | 88 | 87 |
| amount | `water=aqua farm=tech storage=- delivery=logi` | 80 | 88 | 88 |
| budget | `water=aqua farm=agri storage=friz delivery=logi +agri-aqua+agri-tech+friz-logi` | 125 | 100 | 85 |
| budget | `water=aqua farm=tech storage=- delivery=logi +agri-aqua+agri-tech+ener-friz+friz-logi` | 125 | 100 | 89 |

## 第2ステージ 現行（既存・検証済み）

- 組み合わせ 72 ／ 成功 24 ／ ムダのない成功プラン（最小成功プラン）4

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `purifier=aqua pipe=- monitor=- route=B` | 55 | 100 | 87 |
| `purifier=tech pipe=- monitor=- route=B` | 60 | 90 | 87 |
| `purifier=cure pipe=logi monitor=- route=B` | 70 | 90 | 88 |
| `purifier=cure pipe=gear monitor=- route=B` | 75 | 95 | 87 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `purifier=cure pipe=- monitor=link route=B` | 70 | 80 | 89 |
| amount | `purifier=cure pipe=- monitor=dro route=B` | 70 | 79 | 89 |
| env | `purifier=aqua pipe=- monitor=- route=A` | 40 | 100 | 75 |
| env | `purifier=aqua pipe=- monitor=link route=A` | 60 | 100 | 75 |

## 第3ステージ 現行（既存・検証済み）

- 組み合わせ 156 ／ 成功 20 ／ ムダのない成功プラン（最小成功プラン）10

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `gen1=aqua gen2=gear storage=- saving=coin` | 70 | 103 | 83 |
| `gen1=ener gen2=gear storage=link saving=-` | 75 | 100 | 88 |
| `gen1=aqua gen2=gear storage=- saving=link` | 75 | 104 | 83 |
| `gen1=ener gen2=gear storage=tech saving=-` | 80 | 100 | 88 |
| `gen1=aqua gen2=ener storage=tech saving=-` | 80 | 100 | 84 |
| `gen1=aqua gen2=gear storage=- saving=tech` | 80 | 109 | 84 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `gen1=aqua gen2=gear storage=- saving=-` | 60 | 92 | 82 |
| amount | `gen1=- gen2=aqua storage=link saving=tech` | 70 | 92 | 86 |
| duplicate | `gen1=aqua gen2=gear storage=tech saving=tech` | 105 | 109 | 84 |
| duplicate | `gen1=aqua gen2=gear storage=link saving=link` | 95 | 104 | 83 |

## 第1ステージ 改善案 v2（提案・仮データ）

- 組み合わせ 4260 ／ 成功 214 ／ ムダのない成功プラン（最小成功プラン）76

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `water=aqua farm=agri storage=- delivery=link support=- +friz-logi` | 95 | 90 | 88 |
| `water=aqua farm=tech storage=- delivery=link support=- +friz-logi` | 95 | 94 | 91 |
| `water=gear farm=agri storage=- delivery=link support=- +friz-logi` | 95 | 90 | 86 |
| `water=gear farm=tech storage=- delivery=link support=- +friz-logi` | 95 | 94 | 89 |
| `water=aqua farm=agri storage=- delivery=logi support=- +friz-logi` | 110 | 90 | 85 |
| `water=aqua farm=agri storage=- delivery=logi support=cure +agri-tech` | 110 | 91 | 88 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `water=aqua farm=dro storage=- delivery=logi support=coin +ener-friz` | 115 | 89 | 87 |
| amount | `water=aqua farm=dro storage=link delivery=logi support=coin +agri-tech` | 115 | 89 | 91 |
| amount+budget | `water=gear farm=dro storage=link delivery=logi support=coin +ener-friz` | 136 | 89 | 86 |
| amount+budget | `water=aqua farm=dro storage=- delivery=logi support=cure +ener-friz` | 140 | 89 | 88 |
| amount+env | `water=aqua farm=agri:wide storage=- delivery=logi support=coin` | 86 | 88 | 74 |
| amount+env | `water=aqua farm=agri:wide storage=- delivery=logi support=coin +agri-tech` | 90 | 88 | 76 |
| amount+env+budget | `water=gear farm=agri:wide storage=friz delivery=link support=coin +ener-friz` | 131 | 85 | 72 |
| amount+env+budget | `water=aqua farm=agri:wide storage=friz delivery=link support=cure +agri-aqua` | 135 | 85 | 76 |
| budget | `water=aqua farm=dro storage=friz delivery=logi support=coin +agri-tech` | 131 | 100 | 88 |
| budget | `water=aqua farm=tech storage=ener delivery=logi support=coin +friz-logi` | 131 | 100 | 87 |
| env | `water=aqua farm=agri:wide storage=- delivery=logi support=coin +ener-friz` | 105 | 100 | 73 |
| env | `water=aqua farm=agri:wide storage=ener delivery=logi support=coin` | 110 | 100 | 73 |
| env+budget | `water=aqua farm=agri:wide storage=ener delivery=logi support=coin +ener-friz` | 131 | 100 | 72 |
| env+budget | `water=gear farm=agri:wide storage=friz delivery=logi support=coin +agri-aqua` | 131 | 100 | 70 |

## 第2ステージ 改善案 v2（提案・仮データ）

- 組み合わせ 648 ／ 成功 177 ／ ムダのない成功プラン（最小成功プラン）50

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `purifier=tech pipe=- monitor=- source=seed route=A +agri-aqua` | 70 | 90 | 82 |
| `purifier=aqua pipe=- monitor=- source=seed route=A +agri-aqua` | 75 | 90 | 82 |
| `purifier=tech pipe=- monitor=- source=seed route=B +agri-aqua` | 85 | 90 | 91 |
| `purifier=tech pipe=- monitor=link source=seed route=A +link-tech` | 85 | 92 | 82 |
| `purifier=aqua pipe=- monitor=- source=seed route=B +agri-aqua` | 90 | 90 | 91 |
| `purifier=aqua pipe=- monitor=link source=seed route=A +link-tech` | 90 | 92 | 82 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `purifier=tech pipe=- monitor=dro source=seed route=A` | 85 | 89 | 82 |
| amount | `purifier=aqua pipe=- monitor=dro source=seed route=A` | 90 | 89 | 82 |
| amount+env | `purifier=tech pipe=logi monitor=dro source=- route=A` | 100 | 89 | 77 |
| amount+env | `purifier=aqua pipe=logi monitor=dro source=- route=A` | 105 | 89 | 77 |
| budget | `purifier=aqua pipe=gear monitor=link source=seed route=B +agri-aqua` | 135 | 100 | 89 |
| budget | `purifier=aqua pipe=gear monitor=link source=seed route=B +link-tech` | 135 | 100 | 89 |
| env | `purifier=aqua pipe=- monitor=link source=friz route=A +agri-aqua` | 95 | 100 | 78 |
| env | `purifier=tech pipe=gear monitor=- source=friz route=A` | 95 | 100 | 76 |
| env+budget | `purifier=aqua pipe=gear monitor=dro source=friz route=A +agri-aqua` | 135 | 100 | 76 |
| env+budget | `purifier=aqua pipe=gear monitor=dro source=friz route=A +link-tech` | 135 | 100 | 76 |
| quality | `purifier=- pipe=gear monitor=link source=seed route=A +agri-aqua` | 85 | 50 | 80 |
| quality | `purifier=- pipe=gear monitor=dro source=seed route=A +agri-aqua` | 95 | 50 | 80 |
| quality+env | `purifier=- pipe=gear monitor=link source=friz route=A` | 80 | 40 | 76 |
| quality+env | `purifier=- pipe=gear monitor=link source=friz route=A +agri-aqua` | 90 | 40 | 76 |

## 第3ステージ 改善案 v2（提案・仮データ）

- 組み合わせ 616 ／ 成功 145 ／ ムダのない成功プラン（最小成功プラン）43

**成功例（費用の安い順に抜粋）**

| プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|
| `gen=-+old:thermal storage=friz saving=tech +ener-tech` | 75 | 104 | 80 |
| `gen=-+aqua storage=link saving=- +aqua-ener+ener-tech` | 80 | 100 | 85 |
| `gen=-+aqua storage=link saving=coin +aqua-ener` | 80 | 100 | 85 |
| `gen=-+aqua storage=link saving=coin +ener-tech` | 80 | 100 | 86 |
| `gen=-+aqua storage=friz saving=link +aqua-ener` | 80 | 100 | 86 |
| `gen=-+aqua storage=friz saving=tech +aqua-ener` | 85 | 100 | 87 |

**失敗例（失敗の型ごとに1〜2件）**

| 型 | プラン | 費用 | 届いた量/充足率 | 環境 |
|---|---|---|---|---|
| amount | `gen=ener+aqua storage=- saving=link +ener-tech` | 90 | 99 | 86 |
| amount | `gen=ener+aqua storage=friz saving=- +ener-tech` | 90 | 99 | 86 |
| amount+env | `gen=ener+old:thermal storage=- saving=link +ener-tech` | 80 | 99 | 78 |
| amount+env | `gen=ener+old:thermal storage=friz saving=- +ener-tech` | 80 | 99 | 78 |
| budget | `gen=aqua+gear storage=friz saving=tech +aqua-ener+ener-tech` | 135 | 169 | 86 |
| budget | `gen=aqua+gear storage=friz saving=link +aqua-ener+ener-tech` | 130 | 145 | 85 |
| env | `gen=aqua+old:thermal storage=friz saving=tech +aqua-ener+ener-tech` | 125 | 169 | 74 |
| env | `gen=aqua+old:thermal storage=friz saving=link +aqua-ener+ener-tech` | 120 | 157 | 73 |
| env+budget | `gen=aqua+old:thermal storage=link saving=tech +aqua-ener+ener-tech` | 130 | 134 | 73 |
| env+budget | `gen=aqua+old:thermal storage=tech saving=link +aqua-ener+ener-tech` | 140 | 134 | 72 |

