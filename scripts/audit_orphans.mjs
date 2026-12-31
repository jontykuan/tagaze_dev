import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const REGISTRY_PATH = path.join(ROOT, 'docs', 'ops', 'ORPHAN_REGISTRY.md');

const ENTRYPOINT_ROOTS = new Set([
  'src/worker.ts',
  'src/server/index.ts',
  'src/mobile/App.tsx',
  'App.tsx'
]);

const VALID_STATUSES = new Set(['WIRED', 'PENDING_WIRE', 'DEPRECATED']);

function toPosix(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/');
}

function isTestOrDeclFile(fileName) {
  return (
    /\.(test|spec)\.(ts|tsx)$/.test(fileName) ||
    /\.d\.ts$/.test(fileName) ||
    fileName === 'testUtils.ts'
  );
}

function walkProdFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkProdFiles(full, out);
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !isTestOrDeclFile(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\r\n]*/g, '');
}

function extractSpecifiers(source) {
  const clean = stripComments(source);
  const specs = [];
  const patterns = [
    /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(clean)) !== null) {
      if (m[1]) specs.push(m[1]);
    }
  }
  return specs;
}

function resolveRelativeImport(fromFile, spec, knownFilesSet) {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    path.join(base, 'index.js'),
    path.join(base, 'index.jsx')
  ];
  if (spec.endsWith('.js')) {
    const noExt = base.slice(0, -3);
    candidates.push(`${noExt}.ts`, `${noExt}.tsx`);
  }
  for (const candidate of candidates) {
    const rel = toPosix(candidate);
    if (knownFilesSet.has(rel)) return rel;
  }
  return null;
}

function buildImportCounts() {
  const prodFiles = walkProdFiles(SRC_DIR);
  const relFiles = prodFiles.map(toPosix).sort();
  const knownFilesSet = new Set(relFiles);
  const prodImportCount = new Map(relFiles.map((f) => [f, 0]));

  const scannerSources = [...prodFiles];
  const rootApp = path.join(ROOT, 'App.tsx');
  if (fs.existsSync(rootApp)) {
    scannerSources.push(rootApp);
  }

  for (const absFile of scannerSources) {
    const fromRel = toPosix(absFile);
    const content = fs.readFileSync(absFile, 'utf8');
    const seenTargets = new Set();
    for (const spec of extractSpecifiers(content)) {
      const targetRel = resolveRelativeImport(absFile, spec, knownFilesSet);
      if (targetRel && targetRel !== fromRel && !seenTargets.has(targetRel)) {
        seenTargets.add(targetRel);
        prodImportCount.set(targetRel, (prodImportCount.get(targetRel) ?? 0) + 1);
      }
    }
  }

  return { relFiles, prodImportCount };
}

function parseRegistry(mdText) {
  const entries = new Map();
  const errors = [];
  const lines = mdText.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cols = line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    if (cols.length < 3) continue;
    const rawPath = cols[0].replace(/^`|`$/g, '').trim();
    const rawStatus = cols[1].replace(/^`|`$/g, '').trim();
    const reason = cols[2].trim();

    if (!rawPath || rawPath === 'Path' || /^-+$/.test(rawPath)) continue;
    if (!VALID_STATUSES.has(rawStatus)) {
      errors.push(`Line ${i + 1}: invalid status "${rawStatus}" for ${rawPath}`);
      continue;
    }
    if (entries.has(rawPath)) {
      errors.push(`Line ${i + 1}: duplicate registry entry for ${rawPath}`);
      continue;
    }
    entries.set(rawPath, { path: rawPath, status: rawStatus, reason });
  }

  return { entries, errors };
}

function main() {
  const verifyMode = process.argv.includes('--verify-registry');
  const { relFiles, prodImportCount } = buildImportCounts();

  const zeroImporters = relFiles.filter(
    (f) => !ENTRYPOINT_ROOTS.has(f) && (prodImportCount.get(f) ?? 0) === 0
  );

  if (!verifyMode) {
    console.log(
      JSON.stringify(
        {
          totalProdFiles: relFiles.length,
          entrypointRoots: [...ENTRYPOINT_ROOTS],
          zeroImporterCount: zeroImporters.length,
          zeroImporters
        },
        null,
        2
      )
    );
    return;
  }

  if (!fs.existsSync(REGISTRY_PATH)) {
    console.error(`[ERROR] Registry not found: ${toPosix(REGISTRY_PATH)}`);
    process.exit(1);
  }

  const registryText = fs.readFileSync(REGISTRY_PATH, 'utf8');
  const { entries, errors } = parseRegistry(registryText);

  const unclassified = zeroImporters.filter((f) => !entries.has(f));
  const brokenWired = [];
  for (const [relPath, entry] of entries.entries()) {
    if (entry.status === 'WIRED') {
      const count = prodImportCount.get(relPath) ?? 0;
      if (count < 1) {
        brokenWired.push({ path: relPath, prodImportCount: count });
      }
    }
  }

  const hasFailure =
    errors.length > 0 || unclassified.length > 0 || brokenWired.length > 0;

  console.log(
    JSON.stringify(
      {
        totalProdFiles: relFiles.length,
        zeroImporterCount: zeroImporters.length,
        registryEntryCount: entries.size,
        unclassifiedOrphanCount: unclassified.length,
        brokenWiredCount: brokenWired.length,
        parseErrorCount: errors.length
      },
      null,
      2
    )
  );

  if (errors.length > 0) {
    console.error('[REGISTRY PARSE ERRORS]');
    for (const err of errors) console.error(`  - ${err}`);
  }
  if (unclassified.length > 0) {
    console.error('[UNCLASSIFIED ORPHANS]');
    for (const f of unclassified) console.error(`  - ${f}`);
  }
  if (brokenWired.length > 0) {
    console.error('[BROKEN WIRED ENTRIES (prodImportCount < 1)]');
    for (const item of brokenWired) {
      console.error(`  - ${item.path} (prodImportCount=${item.prodImportCount})`);
    }
  }

  if (hasFailure) process.exit(1);
}

main();
