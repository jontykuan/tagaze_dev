const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const RELEASE_DIR = path.join(ROOT_DIR, 'TAGAZE_Standalone');
const ZIP_PATH = path.join(ROOT_DIR, 'TAGAZE_Standalone.zip');

console.log('=========================================================');
console.log('  [TAGAZE] 正在打包獨立發行版 (Standalone Package)...');
console.log('=========================================================\n');

// 0. Zero-Emoji Pre-build Validation Hook
console.log('[0/4] 執行 Zero-Emoji 靜態代碼攔截檢查 (Pre-build Hook)...');
execSync('node scripts/check_no_emoji.js', { cwd: ROOT_DIR, stdio: 'inherit' });

// 1. Build latest web bundle
console.log('\n[1/4] 編譯最新 Web 封包...');
execSync('npm run build:web', { cwd: ROOT_DIR, stdio: 'inherit' });

// 2. Prepare Release Directory
console.log('\n[2/3] 收集必要檔案至 TAGAZE_Standalone 目錄...');
if (fs.existsSync(RELEASE_DIR)) {
  fs.rmSync(RELEASE_DIR, { recursive: true, force: true });
}
fs.mkdirSync(RELEASE_DIR, { recursive: true });

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

copyRecursiveSync(path.join(ROOT_DIR, 'dist'), path.join(RELEASE_DIR, 'dist'));
fs.copyFileSync(path.join(ROOT_DIR, 'launch_game.bat'), path.join(RELEASE_DIR, 'launch_game.bat'));
fs.copyFileSync(path.join(ROOT_DIR, 'launch_game.ps1'), path.join(RELEASE_DIR, 'launch_game.ps1'));
// server.js was deleted in the Workers rewrite (step 2); the standalone
// package now ships scripts/serve_dist.js as serve_dist.js instead.
fs.copyFileSync(path.join(ROOT_DIR, 'scripts', 'serve_dist.js'), path.join(RELEASE_DIR, 'serve_dist.js'));

const readmeContent = `=========================================================
  【TAGAZE 塔迦澤】免安裝本機獨立版
=========================================================

【啟動方式】：
  直接雙擊執行 [launch_game.bat] 即可自動啟動並開啟瀏覽器遊玩！

【環境說明】：
  1. 本遊戲支援 Node.js 或 Windows 原生環境 (兩者皆可，免安裝任何額外套件)。
  2. 無需配置資料庫，所有存檔自動保存在本機瀏覽器 LocalStorage。
  3. 遊戲進行期間請保留黑色伺服器視窗，結束時直接關閉視窗即可。

祝您冒險愉快！
`;

fs.writeFileSync(path.join(RELEASE_DIR, '使用說明.txt'), readmeContent, 'utf-8');

// 3. Create Zip Archive
console.log('\n[3/3] 壓縮成 TAGAZE_Standalone.zip ...');
if (fs.existsSync(ZIP_PATH)) {
  fs.rmSync(ZIP_PATH, { force: true });
}

if (process.platform === 'win32') {
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${RELEASE_DIR}\\*' -DestinationPath '${ZIP_PATH}' -Force"`, {
    cwd: ROOT_DIR,
    stdio: 'inherit'
  });
}

console.log('\n=========================================================');
console.log('  [完成！] 已成功生成發行壓縮檔：');
console.log(`  -> ${ZIP_PATH}`);
console.log('  解壓縮後點擊 [launch_game.bat] 即可遊玩！');
console.log('=========================================================\n');
