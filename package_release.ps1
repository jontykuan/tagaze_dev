$ErrorActionPreference = "Stop"
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $PSScriptRoot

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  [TAGAZE] 正在打包獨立發行版 (Standalone Package)..." -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan

# 1. Build latest web bundle
Write-Host "`n[1/3] 編譯最新 Web 封包..." -ForegroundColor Yellow
npm run build:web

# 2. Prepare Release Directory
Write-Host "`n[2/3] 收集必要檔案至 TAGAZE_Standalone 目錄..." -ForegroundColor Yellow
$releaseDir = Join-Path $PSScriptRoot "TAGAZE_Standalone"
if (Test-Path $releaseDir) {
    Remove-Item -Recurse -Force $releaseDir
}
New-Item -ItemType Directory -Path $releaseDir | Out-Null

Copy-Item -Recurse (Join-Path $PSScriptRoot "dist") (Join-Path $releaseDir "dist")
Copy-Item (Join-Path $PSScriptRoot "launch_game.bat") $releaseDir
Copy-Item (Join-Path $PSScriptRoot "launch_game.ps1") $releaseDir
# server.js was deleted in the Workers rewrite (step 2); the standalone
# package now ships scripts/serve_dist.js as serve_dist.js instead.
Copy-Item (Join-Path $PSScriptRoot "scripts\serve_dist.js") (Join-Path $releaseDir "serve_dist.js")

$readmeLines = @(
    "=========================================================",
    "  【TAGAZE 塔迦澤】免安裝本機獨立版",
    "=========================================================",
    "",
    "【啟動方式】：",
    "  直接雙擊執行 [launch_game.bat] 即可自動啟動並開啟瀏覽器遊玩！",
    "",
    "【環境說明】：",
    "  1. 本遊戲支援 Node.js 或 Windows 原生環境 (兩者皆可，免安裝任何額外套件)。",
    "  2. 無需配置資料庫，所有存檔自動保存在本機瀏覽器 LocalStorage。",
    "  3. 遊戲進行期間請保留黑色伺服器視窗，結束時直接關閉視窗即可。",
    "",
    "祝您冒險愉快！"
)

$readmePath = Join-Path $releaseDir "使用說明.txt"
[System.IO.File]::WriteAllLines($readmePath, $readmeLines, [System.Text.Encoding]::UTF8)

# 3. Create Zip Archive
Write-Host "`n[3/3] 壓縮成 TAGAZE_Standalone.zip ..." -ForegroundColor Yellow
$zipPath = Join-Path $PSScriptRoot "TAGAZE_Standalone.zip"
if (Test-Path $zipPath) {
    Remove-Item -Force $zipPath
}
Compress-Archive -Path (Join-Path $releaseDir "*") -DestinationPath $zipPath -Force

Write-Host "`n=========================================================" -ForegroundColor Green
Write-Host "  [完成！] 已成功生成發行壓縮檔：" -ForegroundColor Green
Write-Host "  -> $zipPath" -ForegroundColor White
Write-Host "  解壓縮後點擊 [launch_game.bat] 即可遊玩！" -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Green
