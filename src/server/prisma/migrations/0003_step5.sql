-- Migration 0003 (A 案第 5 步：路由移植——論壇／信件／聊天)
--
-- 對照 src/server/db/fileDb.ts 的 StoredPost / StoredReply / StoredMail
-- 形狀，0001 的 ForumPost / ForumReply / ChatMessage 缺欄位：
-- 1. ForumPost 補 authorName、pushCount、booCount 與拍賣欄位
--    （auctionItemId、auctionItemName、startingBid、buyoutPrice、
--    currentHighestBid、highestBidderId、highestBidderName）。
--    reputationMin 即 StoredPost.reputationRequired，不另加欄位。
-- 2. ForumReply 補 authorName。
-- 3. ChatMessage 補 senderName（domain ChatMessage 有 senderName，
--    0001 只有 senderId）。
-- 4. 新增 StoredMail 表：fileDb 的信件（拍賣退款／得標憑證）是
--    characterId 直掛的獨立信件，與 MailMessage / UserMail（種子
--    系統信，見 gameData routes）不同系統，不共用表。
-- 注意：ForumPost.authorId / ForumReply.authorId 有 FK 指向
-- Character，但 NPC／系統作者（char_foca、NP05004、system）並非
-- Character 列；本地 D1 實測會強制 FK，0004 已移除這兩個 FK
--（與第 3 步 Party.leaderId 刻意不用 FK 的做法一致）。
-- 套用方式（只限本地，遠端由部署時套用同一檔）：
--   npx wrangler d1 execute tagaze --local --file=src/server/prisma/migrations/0003_step5.sql

ALTER TABLE "ForumPost" ADD COLUMN "authorName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "ForumPost" ADD COLUMN "pushCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ForumPost" ADD COLUMN "booCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ForumPost" ADD COLUMN "auctionItemId" TEXT;
ALTER TABLE "ForumPost" ADD COLUMN "auctionItemName" TEXT;
ALTER TABLE "ForumPost" ADD COLUMN "startingBid" INTEGER;
ALTER TABLE "ForumPost" ADD COLUMN "buyoutPrice" INTEGER;
ALTER TABLE "ForumPost" ADD COLUMN "currentHighestBid" INTEGER;
ALTER TABLE "ForumPost" ADD COLUMN "highestBidderId" TEXT;
ALTER TABLE "ForumPost" ADD COLUMN "highestBidderName" TEXT;

ALTER TABLE "ForumReply" ADD COLUMN "authorName" TEXT NOT NULL DEFAULT '';

ALTER TABLE "ChatMessage" ADD COLUMN "senderName" TEXT NOT NULL DEFAULT '';

CREATE TABLE "StoredMail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "rewardSilver" INTEGER NOT NULL DEFAULT 0,
    "rewardItemId" TEXT,
    "rewardItemQty" INTEGER,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isClaimed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "StoredMail_characterId_idx" ON "StoredMail"("characterId");
