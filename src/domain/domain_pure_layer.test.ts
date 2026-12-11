import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Slice 43 (Specifier): Pure Domain Layer Zero Server Imports Gate', () => {
  const domainDir = path.resolve(__dirname);

  function scanFiles(dir: string, fileList: string[] = []): string[] {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        scanFiles(fullPath, fileList);
      } else if (file.endsWith('.ts') && !file.endsWith('.test.ts')) {
        fileList.push(fullPath);
      }
    }
    return fileList;
  }

  it('guarantees zero domain production code imports from server layer', () => {
    const tsFiles = scanFiles(domainDir);
    const violatingFiles: Array<{ file: string; match: string }> = [];

    for (const filePath of tsFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (/from\s+['"][^'"]*server\//.test(line) || /import\s+.*['"][^'"]*server\//.test(line)) {
          violatingFiles.push({
            file: `${path.relative(domainDir, filePath)}:${index + 1}`,
            match: line.trim()
          });
        }
      });
    }

    expect(violatingFiles).toEqual([]);
  });
});
