// Step 2 (A案 Workers 改寫): copy src/server/web/bbs.html into dist/ so the
// Workers Static Assets binding can serve it at /bbs (see src/worker.ts).
// Runs as the tail of `npm run build:web`. Zero emoji (AGENTS.md).
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const SRC = path.join(ROOT_DIR, 'src', 'server', 'web', 'bbs.html');
const DEST = path.join(ROOT_DIR, 'dist', 'bbs.html');

if (!fs.existsSync(path.join(ROOT_DIR, 'dist'))) {
  console.error('[ERROR] dist directory not found. Run `expo export` first.');
  process.exit(1);
}
if (!fs.existsSync(SRC)) {
  console.error('[ERROR] bbs.html source not found: ' + SRC);
  process.exit(1);
}
fs.copyFileSync(SRC, DEST);
console.log('[OK] Copied bbs.html to ' + DEST);
