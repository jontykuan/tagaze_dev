@echo off
setlocal
cd /d "%~dp0"
title TAGAZE Game Launcher

echo [TAGAZE] Starting Game Server...

where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    if exist server.js (
        node server.js
        goto :EOF
    )
    if exist scripts\serve_dist.js (
        node scripts\serve_dist.js
        goto :EOF
    )
)

echo [TAGAZE] Node.js not detected, switching to native Windows launcher...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launch_game.ps1"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to start game server.
    pause
)
