-- Migration 0005 (A 案第 6 步：Durable Objects——投票治理、結算報告、隊伍成立設定、快照與轉生旗標、物品流通旗標)
--
-- 對照 src/server/prisma/schema.prisma：
-- 1. Party 補 governanceMode：隊長出發前設定的隨機事件處置方式
--    （captain_dictate 獨斷／party_vote 全員投票），預設 party_vote。
-- 2. Party 補 maxMembers／recruitmentMode／isReady／divisionVersion
--    （K 2026-12-11 10:38／10:44 定案）：成立時隊長設定人數上限
--    （最低＝委託下限，最高 8）與招募方式（open／approval_required）；
--    isReady 為滿員（達 maxMembers）且全員按準備完成時寫入端算一次
--    寫成的出發準備旗標，供第 7 步 Cron 查詢；divisionVersion 為
--    分工版本號（待機室協調擴充空間，分工一改舊 ready 失效）。
-- 3. 新增 CommissionReport 表：委託結束後由 GameRoom DO 在結算時寫入
--    一筆詳細報告（完整每 tick 拆分、投票紀錄、結算），進行中不寫入。
-- 4. Character 補 snapshotVisible／rebirthCount／rebirthQuestUnlocked
--    （K 2026-12-11 10:38 定案）：快照預設開啟可關閉；轉生只留旗標，
--    不建機制（數字見 schema.prisma 註解）。
-- 5. items_static（MasterItemRecord）補流通旗標 auctionable／mailable／
--    sellableToShop／droppable／storable／boundOnAcquire／acquisition
--    （K 2026-12-11 10:38 定案；不要 tradeable／giftable）。
-- 6. Party 補 lastMemberWaitStartedAt；新增 PartyMessage（隊內訊息記錄）
--    與 DivisionProposal（結構化分工提案）表（K 2026-12-11 10:52 定案）。
--    提案即套用為當前分工；適配度機制未定案，回傳只留 fitSummary 擴充點，
--    不另建欄位。
-- 修正（K 2026-12-11 10:38）：簡要 log 改為委託現況快照（當前標記數量、
-- 自己與隊伍成員狀態），10:16 的「每 tick 一行」定義作廢，
-- last_seen_tick 指標不再需要；故本檔不建 MissionSession.briefLogsJson
-- 欄位（初版曾有，已於未提交前移除；本地 D1 以 DROP COLUMN 清除）。
-- 注意：本檔為手寫 SQL（0002–0004 同為手寫前例）。未以
-- prisma migrate diff 產出；套用後請以 sqlite_master 對照 schema.prisma
-- 確認變更皆落地。
-- 套用方式（只限本地，遠端由部署時套用同一檔）：
--   npx wrangler d1 execute tagaze --local --file=src/server/prisma/migrations/0005_step6.sql

ALTER TABLE "Party" ADD COLUMN "governanceMode" TEXT NOT NULL DEFAULT 'party_vote';

ALTER TABLE "Party" ADD COLUMN "maxMembers" INTEGER NOT NULL DEFAULT 8;

ALTER TABLE "Party" ADD COLUMN "recruitmentMode" TEXT NOT NULL DEFAULT 'open';

ALTER TABLE "Party" ADD COLUMN "isReady" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Party" ADD COLUMN "divisionVersion" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "Party" ADD COLUMN "lastMemberWaitStartedAt" TEXT;

CREATE TABLE IF NOT EXISTS "PartyMessage" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "partyId" TEXT NOT NULL,
  "characterId" TEXT NOT NULL,
  "authorName" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "PartyMessage_partyId_idx" ON "PartyMessage"("partyId");
ALTER TABLE "PartyMessage" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'chat';
ALTER TABLE "PartyMessage" ADD COLUMN "payloadJson" TEXT;

CREATE TABLE IF NOT EXISTS "DivisionProposal" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "partyId" TEXT NOT NULL,
  "proposerCharacterId" TEXT NOT NULL,
  "proposerName" TEXT NOT NULL,
  "divisionJson" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "DivisionProposal_partyId_idx" ON "DivisionProposal"("partyId");
ALTER TABLE "DivisionProposal" ADD COLUMN "fitSummaryJson" TEXT;

ALTER TABLE "Character" ADD COLUMN "snapshotVisible" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "Character" ADD COLUMN "rebirthCount" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Character" ADD COLUMN "rebirthQuestUnlocked" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "items_static" ADD COLUMN "auctionable" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "items_static" ADD COLUMN "mailable" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "items_static" ADD COLUMN "sellableToShop" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "items_static" ADD COLUMN "droppable" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "items_static" ADD COLUMN "storable" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "items_static" ADD COLUMN "boundOnAcquire" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "items_static" ADD COLUMN "acquisition" TEXT NOT NULL DEFAULT 'any';

CREATE TABLE IF NOT EXISTS "CommissionReport" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "missionSessionId" TEXT NOT NULL,
  "partyId" TEXT NOT NULL,
  "destination" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "reportJson" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CommissionReport_missionSessionId_key" UNIQUE ("missionSessionId")
);
CREATE INDEX IF NOT EXISTS "CommissionReport_partyId_idx" ON "CommissionReport"("partyId");
