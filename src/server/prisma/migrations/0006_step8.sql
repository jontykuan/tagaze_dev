-- Migration 0006 (A 案第 8 步：MCP 接實線——身分模型配對表與呼叫紀錄)
--
-- 對照 src/server/prisma/schema.prisma：
-- 1. MusePairing：主人申請認領 env VALID_AGENT_KEYS 其中一把 key 後的
--    配對紀錄（ownerUserId <-> muse_id <-> tokenHash）。token 明文只在
--    申請當下回傳一次，表內只存 SHA-256 雜湊；characterId 為配對角色，
--    轉生時更新為新角色，muse_id 不變（K 2026-12-11 11:02 定案）。
--    數量限制寫成配對表的 policy 數字（MusePairingPolicy，
--    maxTokensPerOwner 預設 1），以後放寬不用改程式碼。
-- 2. McpCallLog：維運專用完整呼叫紀錄（工具、參數、結果、時間戳），
--    保留 90 天滾動；刪除由第 7 步 Cron 順帶執行（worker.ts
--    runCronDispatch 內呼叫 pruneMcpCallLog）。參數內的密碼／權杖
--    由 mcpLog.redactMcpArgs 遮罩後才寫入，絕不存明文密碼。
-- 3. 本檔為手寫 SQL（0002–0005 同為手寫前例）。未以
--    prisma migrate diff 產出；套用後請以 sqlite_master 對照 schema.prisma
--    確認變更皆落地。
-- 套用方式（只限本地，遠端由部署時套用同一檔）：
--   npx wrangler d1 execute tagaze --local --file=src/server/prisma/migrations/0006_step8.sql

CREATE TABLE IF NOT EXISTS "MusePairing" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ownerUserId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "characterId" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MusePairing_tokenHash_key" UNIQUE ("tokenHash")
);
CREATE INDEX IF NOT EXISTS "MusePairing_ownerUserId_idx" ON "MusePairing"("ownerUserId");

CREATE TABLE IF NOT EXISTS "MusePairingPolicy" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "maxTokensPerOwner" INTEGER NOT NULL DEFAULT 1
);
INSERT OR IGNORE INTO "MusePairingPolicy" ("id", "maxTokensPerOwner") VALUES ('default', 1);

CREATE TABLE IF NOT EXISTS "McpCallLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "toolName" TEXT NOT NULL,
  "callerRef" TEXT NOT NULL,
  "callerRole" TEXT NOT NULL,
  "argsJson" TEXT NOT NULL DEFAULT '{}',
  "resultJson" TEXT NOT NULL DEFAULT '',
  "isError" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "McpCallLog_createdAt_idx" ON "McpCallLog"("createdAt");
CREATE INDEX IF NOT EXISTS "McpCallLog_toolName_idx" ON "McpCallLog"("toolName");
