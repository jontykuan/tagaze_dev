import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
// node:sqlite（Node 24 內建）不能用靜態 import：本倉 vitest 2.1.9 的
// Vite 解析器會把 `node:sqlite` 當套件路徑解析而失敗；改以執行期
// require 載入，繞過靜態解析，執行期仍走 Node 內建模組。
//（與 d1Store.test.ts 同一做法。）
const require = createRequire(process.cwd() + '/package.json');
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import { D1Store } from '../db/d1Store';
import type { McpExecutorDeps } from './executor';

/**
 * [STEP8] MCP 測試隔離做法：不用開發用的本地 D1（.wrangler/state 內的
 * SQLite 檔），改用 node:sqlite 的 :memory: 資料庫，上面套同一份
 * migration SQL（0001–0007），再以最小轉接器冒充 D1Database。
 * 測試全程不碰 .wrangler、data/store.json 與任何 Cloudflare 資源。
 */

const MIGRATION_FILES = [
  '0001_init.sql',
  '0002_step4.sql',
  '0003_step5.sql',
  '0004_step5_fks.sql',
  '0005_step6.sql',
  '0006_step8.sql',
  '0007_incident_commission.sql',
  '0008_party_commission_id.sql',
  '0009_sso_tickets.sql',
  '0010_mission_departure_snapshots.sql'
];

export function createTestD1(): D1Database {
  const sqlite: DatabaseSyncType = new DatabaseSync(':memory:');
  for (const file of MIGRATION_FILES) {
    const sql = fs.readFileSync(path.join(process.cwd(), 'src/server/prisma/migrations', file), 'utf8');
    sqlite.exec(sql);
  }
  const fake = {
    prepare(query: string) {
      const stmt = sqlite.prepare(query);
      let params: unknown[] = [];
      const bound = {
        bind(...values: unknown[]) {
          params = values;
          return bound;
        },
        async run() {
          const info = stmt.run(...(params as never[]));
          return { success: true, meta: { changes: info.changes } };
        },
        async all<T>() {
          return { results: stmt.all(...(params as never[])) as T[] };
        },
        async first<T>() {
          const row = stmt.get(...(params as never[])) as T | undefined;
          return row ?? null;
        }
      };
      return bound;
    }
  };
  return fake as unknown as D1Database;
}

export function createTestStore(): D1Store {
  return new D1Store(createTestD1());
}

export const TEST_BOARDS: McpExecutorDeps['boards'] = [
  { id: 'announcements', name: '官方公告', isUnderground: false },
  { id: 'main_story', name: '任務劇情', isUnderground: false },
  { id: 'owners_chat', name: '主人們的聊天版', isUnderground: false },
  { id: 'stir_underground', name: '斯提爾', isUnderground: true }
];

/**
 * [STEP9] MCP 測試專用密鑰值（只在測試行程內使用，絕不進生產程式碼）。
 * 與 fileDb 種子測試帳號共用同一組測試 pepper／secret。
 */
export const TEST_AUTH_SALT = 'tagaze-test-salt';
export const TEST_AUTH_SECRET = 'tagaze-test-secret';

/**
 * 測試用 deps：sendChat 只寫 D1（不連 ChatHub DO、不走冷卻計時器；
 * 冷卻與廣播由 worker live 驗證覆蓋）。
 */
export function makeTestDeps(store: D1Store): McpExecutorDeps {
  return {
    store,
    authSalt: TEST_AUTH_SALT,
    authSecret: TEST_AUTH_SECRET,
    boards: TEST_BOARDS,
    sendChat: async ({ channelId, senderId, senderName, content }) => {
      const message = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        channelId,
        senderId,
        senderName,
        content,
        timestamp: new Date().toISOString()
      };
      await store.addChatMessage(message);
      return { message };
    }
  };
}

/** 解析 executor 回傳的 JSON 文字（content[0].text）。 */
export function parseResult(res: { content: Array<{ text: string }> }): any {
  return JSON.parse(res.content[0].text);
}
