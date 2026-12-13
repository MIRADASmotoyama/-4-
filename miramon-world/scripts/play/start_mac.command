#!/bin/bash
# MIRAMON WORLD をこのパソコンの中だけで動かす（インターネットには送信しません）
cd "$(dirname "$0")/game" || exit 1
PORT=8765
echo "MIRAMON WORLD を起動します → http://localhost:$PORT/"
echo "終わるときは、この画面を閉じてください。"
( sleep 1.5; open "http://localhost:$PORT/" ) &
if command -v python3 >/dev/null 2>&1; then exec python3 -m http.server $PORT --bind 127.0.0.1
else echo "python3 が見つかりません。README の「うまく動かないとき」を見てください。"; read -r; fi
