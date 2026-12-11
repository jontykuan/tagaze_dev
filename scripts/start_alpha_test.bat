@echo off
rem ========================================================
rem   TAGAZE - Alpha External Test Launcher
rem   Pure ASCII runner to prevent Windows codepage garble (CP950/CP936/UTF8)
rem ========================================================
title TAGAZE Alpha Test Launcher
cd /d "%~dp0\.."

node scripts\start_alpha_test.js
if %errorlevel% neq 0 (
  echo.
  echo [ERROR] Launcher exited with error code %errorlevel%.
  pause
)
