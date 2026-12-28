#!/usr/bin/env npx tsx
/**
 * 論壇劇情共創討論匯出 CLI 腳本（BOARD.md 2026-12-28 新需求）
 *
 * 支援兩種資料來源：
 * 1. 本地 JSON store（預設 data/store.json）：--source data/store.json
 * 2. 遠端／本地 Worker 維運端點：--api https://... --admin-key <ADMIN_EXPORT_KEY>
 *
 * 選項：
 *   --board <boardId>       看板 ID（預設 main_story，傳 all 匯出全看板）
 *   --post <postId>         指定單篇貼文 ID
 *   --tag <tag>             篩選標題或內文含指定標籤／關鍵字之討論串
 *   --format <markdown|json> 輸出格式（預設 markdown）
 *   --out <filePath>        寫入檔案路徑（省略則輸出至 stdout）
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  buildForumDiscussionExportReport,
  formatForumDiscussionExportMarkdown,
  type ExportableForumPost,
  type ExportableForumReply
} from '../src/domain/forum/discussionExport';

interface CliArgs {
  source: string;
  api?: string;
  adminKey?: string;
  board: string;
  post?: string;
  tag?: string;
  format: 'markdown' | 'json';
  out?: string;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    source: 'data/store.json',
    board: 'main_story',
    format: 'markdown'
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const next = argv[i + 1];
    if (flag === '--source' && next) {
      args.source = next;
      i++;
    } else if (flag === '--api' && next) {
      args.api = next;
      i++;
    } else if (flag === '--admin-key' && next) {
      args.adminKey = next;
      i++;
    } else if (flag === '--board' && next) {
      args.board = next;
      i++;
    } else if (flag === '--post' && next) {
      args.post = next;
      i++;
    } else if (flag === '--tag' && next) {
      args.tag = next;
      i++;
    } else if (flag === '--format' && next) {
      args.format = next.toLowerCase() === 'json' ? 'json' : 'markdown';
      i++;
    } else if (flag === '--out' && next) {
      args.out = next;
      i++;
    }
  }
  return args;
}

async function exportFromApi(args: CliArgs): Promise<string> {
  const base = args.api!.replace(/\/+$/, '');
  const url = new URL(`${base}/api/admin/forum/export`);
  url.searchParams.set('boardId', args.board);
  url.searchParams.set('format', args.format);
  if (args.post) url.searchParams.set('postId', args.post);
  if (args.tag) url.searchParams.set('tag', args.tag);

  const key = args.adminKey || process.env.ADMIN_EXPORT_KEY || '';
  if (!key) {
    throw new Error('使用 --api 時必須提供 --admin-key 或環境變數 ADMIN_EXPORT_KEY。');
  }
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${key}` }
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`匯出端點回傳 HTTP ${res.status}: ${text}`);
  }
  return text;
}

function exportFromLocalStore(args: CliArgs): string {
  const resolved = path.resolve(process.cwd(), args.source);
  if (!fs.existsSync(resolved)) {
    throw new Error(`找不到本地資料檔：${resolved}`);
  }
  const raw = JSON.parse(fs.readFileSync(resolved, 'utf-8')) as {
    posts?: Record<string, ExportableForumPost>;
    replies?: Record<string, ExportableForumReply[]>;
  };
  const posts = Object.values(raw.posts ?? {});
  const repliesByPostId = new Map<string, ExportableForumReply[]>(
    Object.entries(raw.replies ?? {})
  );
  const report = buildForumDiscussionExportReport(posts, repliesByPostId, {
    boardId: args.board === 'all' ? undefined : args.board,
    postId: args.post,
    tag: args.tag,
    format: args.format
  });
  return args.format === 'json'
    ? JSON.stringify(report, null, 2)
    : formatForumDiscussionExportMarkdown(report);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const output = args.api ? await exportFromApi(args) : exportFromLocalStore(args);
  if (args.out) {
    const outPath = path.resolve(process.cwd(), args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, 'utf-8');
    console.error(`已匯出至 ${outPath}`);
  } else {
    process.stdout.write(`${output}\n`);
  }
}

main().catch((err) => {
  console.error(`[export_story_discussions] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
