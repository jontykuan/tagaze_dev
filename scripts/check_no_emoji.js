const fs = require('fs');
const path = require('path');

const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/u;

const TARGET_DIRS = ['src', 'scripts'];
let hasError = false;

function scanDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.json')) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n');
      lines.forEach((line, lineNum) => {
        if (EMOJI_REGEX.test(line)) {
          console.error('[EMOJI_HOOK_REJECT] 禁止包含 Emoji: ' + fullPath + ':' + (lineNum + 1));
          console.error('  > 違規行: ' + line.trim());
          hasError = true;
        }
      });
    }
  }
}

console.log('[Hook] 正在執行全專案零 Emoji 檢查 (Zero-Emoji Hook)...');
TARGET_DIRS.forEach(d => {
  const full = path.join(__dirname, '..', d);
  if (fs.existsSync(full)) {
    scanDir(full);
  }
});

if (hasError) {
  console.error('\n[HOOK REJECTED] 檢測到程式碼中含有 Emoji 符號，已拒絕構建/提交！請立即修正後再試。');
  process.exit(1);
} else {
  console.log('[Hook] 零 Emoji 檢查通過！(100% Clean)');
}
