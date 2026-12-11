import fs from 'fs';
import path from 'path';

// 1x1 transparent PNG base64
const dummyPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const dummyPngBuffer = Buffer.from(dummyPngBase64, 'base64');

const outputDir = path.join(process.cwd(), 'src/mobile/assets');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(path.join(outputDir, 'bubble_happy.png'), dummyPngBuffer);
fs.writeFileSync(path.join(outputDir, 'bubble_alert.png'), dummyPngBuffer);
fs.writeFileSync(path.join(outputDir, 'parchment_bg.png'), dummyPngBuffer);

console.log('Seeded asset PNGs to src/mobile/assets/');
