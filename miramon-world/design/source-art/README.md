# source-art — ChatGPT に渡す既存オリジナル画像

新しいイラスト（進化形・ちびキャラ・表情・ポーズ・カード絵など）を ChatGPT で作るときに、**顔・配色・衣装を変えないための参考画像**です。
`node scripts/pack-source-art.cjs` で再生成できます（`public/assets/` の最新画像から作り直します）。

| ファイル | 内容 |
|---|---|
| `characters_sheet.png` | 主人公（男女・全身／探索ちび 正面・背面・横）、ミラ博士、NPC 11人の一覧（名前・ファイル名つき） |
| `monsters_sheet.png` | ミラモン12体の第1形態＋正式採用済みの進化形（テックギア）。番号・属性・第2形態名つき |
| `places_sheet.png` | 建物6種（3/4見下ろし）とタイトル背景（色調の基準） |
| `miramon_source_art.zip` | 上の3枚＋各キャラクター・ミラモン・建物の元画像（WebP 透過）一式 |

## 使い方
1. ChatGPT に `miramon_source_art.zip` の中の該当キャラ画像（または一覧シート）を添付する。
2. `ASSET_REQUESTS.md` の該当項目の「ChatGPT への指示」をそのまま貼る。
3. できた画像を指定のパスに保存 → `npm run assets:scan`（自動で画面に反映）。

注意：一覧シートの文字はこのシート専用です。ゲーム用の画像には文字・数字を入れないでください。
