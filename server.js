const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

let PORT = 8081;

// Locate dist folder (supports both same directory ./dist and parent ../dist)
let DIST_DIR = path.join(__dirname, 'dist');
if (!fs.existsSync(DIST_DIR) && fs.existsSync(path.join(__dirname, '..', 'dist'))) {
  DIST_DIR = path.join(__dirname, '..', 'dist');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

if (!fs.existsSync(DIST_DIR)) {
  console.error(`[錯誤] 找不到打包目錄: ${DIST_DIR}`);
  console.error(`請確認 dist 資料夾是否存在。`);
  process.exit(1);
}

function startServer(portToTry) {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURIComponent(req.url.split('?')[0]);
    if (reqPath === '/' || reqPath === '') {
      reqPath = '/index.html';
    }

    let filePath = path.join(DIST_DIR, reqPath);

    // Fallback to index.html for SPA routing if file does not exist
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`伺服器錯誤: ${err.code}`);
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`[提示] Port ${portToTry} 已被佔用，自動切換至 Port ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error(`[伺服器異常]`, err);
    }
  });

  server.listen(portToTry, () => {
    const url = `http://localhost:${portToTry}`;
    console.log(`=========================================================`);
    console.log(`  [TAGAZE] 塔迦澤 - 獨立本機免資料庫遊戲伺服器已啟動`);
    console.log(`=========================================================`);
    console.log(`  > 遊戲網址: ${url}`);
    console.log(`  > 模式: 100% 本機離線記憶體/LocalStorage 模式 (免 DB)`);
    console.log(`  > 提示: 正在為您自動開啟瀏覽器...`);
    console.log(`  > 測試期間請勿關閉此視窗 (按 Ctrl+C 可停止伺服器)`);
    console.log(`=========================================================\n`);

    // Auto open browser on Windows
    const openCmd = process.platform === 'win32' ? `start ${url}` : `open ${url}`;
    exec(openCmd, (err) => {
      if (err) {
        console.log(`[提示] 自動開啟瀏覽器失敗，請手動複製網址到瀏覽器: ${url}`);
      }
    });
  });
}

startServer(PORT);
