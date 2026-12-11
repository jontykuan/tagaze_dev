$Host.UI.RawUI.WindowTitle = "TAGAZE Game Launcher"
Set-Location $PSScriptRoot

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  [TAGAZE] 塔迦澤 - 正在啟動本機遊戲伺服器..." -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan

# 1. Try Node.js if available
$hasNode = Get-Command node -ErrorAction SilentlyContinue
if ($hasNode) {
    # Standalone package ships serve_dist.js at the root; the repo keeps it
    # under scripts/. (server.js was deleted in the Workers rewrite, step 2.)
    if (Test-Path "serve_dist.js") {
        node serve_dist.js
        exit
    }
    if (Test-Path "scripts\serve_dist.js") {
        node scripts\serve_dist.js
        exit
    }
}

# 2. Native Windows .NET HttpListener Fallback (Zero Dependency)
Write-Host "`n[原生引擎] 正在使用 Windows 內建微型 Web 伺服器啟動遊戲..." -ForegroundColor Yellow

$distPath = Join-Path $PSScriptRoot "dist"
if (-not (Test-Path $distPath)) {
    Write-Host "[錯誤] 找不到 dist 資料夾，請確認遊戲檔案完整！" -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit 1
}

$port = 8081
$started = $false

while (-not $started -and $port -lt 8100) {
    try {
        $listener = New-Object System.Net.HttpListener
        $listener.Prefixes.Add("http://localhost:$port/")
        $listener.Start()
        $started = $true
    } catch {
        $port++
    }
}

if (-not $started) {
    Write-Host "[錯誤] 無法啟動本機連接埠，請檢查權限或防火牆。" -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit 1
}

$url = "http://localhost:$port/"
Write-Host "=========================================================" -ForegroundColor Green
Write-Host "  [TAGAZE] 遊戲已順利啟動！" -ForegroundColor Green
Write-Host "  > 遊戲網址: $url" -ForegroundColor White
Write-Host "  > 提示: 正在為您開啟瀏覽器..." -ForegroundColor Yellow
Write-Host "  > 測試期間請勿關閉此視窗 (按 Ctrl+C 可停止伺服器)" -ForegroundColor Gray
Write-Host "=========================================================`n" -ForegroundColor Green

Start-Process $url

$mimeMap = @{
    ".html" = "text/html; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".woff" = "font/woff"
    ".woff2"= "font/woff2"
    ".ttf"  = "font/ttf"
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $req = $context.Request
        $res = $context.Response

        $rawPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
        if ($rawPath -eq "/" -or [string]::IsNullOrEmpty($rawPath)) {
            $rawPath = "/index.html"
        }

        $relPath = $rawPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
        $filePath = Join-Path $distPath $relPath

        if (-not (Test-Path $filePath -PathType Leaf)) {
            $filePath = Join-Path $distPath "index.html"
        }

        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
        $contentType = $mimeMap[$ext]
        if (-not $contentType) { $contentType = "application/octet-stream" }

        try {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $res.ContentType = $contentType
            $res.ContentLength64 = $bytes.Length
            $res.OutputStream.Write($bytes, 0, $bytes.Length)
        } catch {
            $res.StatusCode = 500
        } finally {
            $res.OutputStream.Close()
        }
    }
} finally {
    $listener.Stop()
}
