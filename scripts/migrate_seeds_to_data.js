const fs = require('fs');
const path = require('path');

const srcSeedsDir = path.resolve(__dirname, '../src/server/db/seeds');
const targetDataDir = path.resolve(__dirname, '../src/data');

if (!fs.existsSync(targetDataDir)) {
  fs.mkdirSync(targetDataDir, { recursive: true });
}

const files = fs.readdirSync(srcSeedsDir).filter(f => f.endsWith('.ts'));

for (const file of files) {
  const srcPath = path.join(srcSeedsDir, file);
  const dstPath = path.join(targetDataDir, file);
  let content = fs.readFileSync(srcPath, 'utf8');

  // Replace ../../domain/ with ../domain/
  content = content.replace(/\.\.\/\.\.\/domain\//g, '../domain/');

  fs.writeFileSync(dstPath, content, 'utf8');
  console.log(`[Copied] ${file} -> src/data/${file}`);
}

// Create src/data/index.ts
const indexContent = `/**
 * TAGAZE Shared Master Data Tier
 * Single Source of Truth for static game definitions
 */
export * from './storyActs';
export * from './regionsAndTowns';
export * from './facilitiesAndNpcs';
export * from './commissions';
export * from './items';
export * from './skills';
export * from './mails';
export * from './friends';
export * from './incidents';
`;

fs.writeFileSync(path.join(targetDataDir, 'index.ts'), indexContent, 'utf8');
console.log('[Created] src/data/index.ts');
