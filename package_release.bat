@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title TAGAZE Package Release Tool

echo =========================================================
echo   [TAGAZE] 正在執行自動打包...
echo =========================================================
echo.

where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    node scripts\package_release.js
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -Command "& { npm run build:web; if (Test-Path 'TAGAZE_Standalone') { Remove-Item 'TAGAZE_Standalone' -Recurse -Force }; New-Item -ItemType Directory -Path 'TAGAZE_Standalone' | Out-Null; Copy-Item 'dist' 'TAGAZE_Standalone\dist' -Recurse; Copy-Item 'launch_game.bat' 'TAGAZE_Standalone\'; Copy-Item 'launch_game.ps1' 'TAGAZE_Standalone\'; Copy-Item 'scripts\serve_dist.js' 'TAGAZE_Standalone\serve_dist.js'; Set-Content -Path 'TAGAZE_Standalone\使用說明.txt' -Value '雙擊 launch_game.bat 即可遊玩！' -Encoding UTF8; if (Test-Path 'TAGAZE_Standalone.zip') { Remove-Item 'TAGAZE_Standalone.zip' -Force }; Compress-Archive -Path 'TAGAZE_Standalone\*' -DestinationPath 'TAGAZE_Standalone.zip' -Force; Write-Host '打包完成：TAGAZE_Standalone.zip' -ForegroundColor Green }"
)

if %ERRORLEVEL% EQU 0 (
    echo.
    echo =========================================================
    echo   [成功] 打包完成！發行檔位於：TAGAZE_Standalone.zip
    echo   解壓縮到任意電腦點擊 [launch_game.bat] 即可遊玩！
    echo =========================================================
    echo.
    pause
) else (
    echo.
    echo [異常] 打包過程發生錯誤，請檢查錯誤訊息。
    pause
)
