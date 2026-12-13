@echo off
rem MIRAMON WORLD をこのパソコンの中だけで動かす（インターネットには送信しません）
chcp 65001 >nul
cd /d "%~dp0game"
echo MIRAMON WORLD を起動します → http://localhost:8765/
echo 終わるときは、この黒い画面を閉じてください。
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8765/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1" -Root "%~dp0game" -Port 8765
pause
