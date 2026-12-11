import { compileLarchFileToToml } from '../src/data/scripts/larch_to_quest_toml';
import * as path from 'path';

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: tsx scripts/larch_to_quest_toml.ts <input_larch.json> [output_quest.toml]');
    process.exit(1);
  }

  const inputPath = args[0];
  const outputPath = args[1] || inputPath.replace(/\.json$/i, '.toml');

  console.log(`[LARCH_COMPILER] 正在編譯 Larch JSON: ${inputPath} -> ${outputPath}`);
  try {
    compileLarchFileToToml(inputPath, outputPath);
    console.log(`[LARCH_COMPILER] 編譯成功！(100% Validated & Zero-Emoji Clean)`);
  } catch (err) {
    console.error(`[LARCH_COMPILER_ERROR] 編譯失敗:`, err);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
