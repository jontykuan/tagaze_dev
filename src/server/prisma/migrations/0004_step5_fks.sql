-- Migration 0004 (A 案第 5 步：路由移植——移除會誤擋的 FK)
--
-- 背景：wrangler 本地 D1 會強制 FK（實測：ForumReply authorId='system'
-- 寫入時報 SQLITE_CONSTRAINT_FOREIGNKEY）。但以下參照在執行期永遠
-- 不指向 D1 內的列，FK 只會誤擋合法寫入：
-- - ForumPost.authorId / ForumReply.authorId：NPC 與系統作者
--  （char_foca、NP05004、system、char_veteran_1 等）不是 Character 列。
-- - CharacterActProgress.actId：QuestAct 主表從未灌入 D1（靜態種子
--   只活在 SEEDED_QUEST_ACTS）；characterId 亦同理改為應用層參照，
--   與 Fastify（fileDb／repo 皆無 FK）語意一致。
-- - CharacterSkill.characterId：同上（trainSkill 對任意 characterId
--   皆成功，見 repository.ts）。
-- - UserMail.characterId / mailId：種子系統信 id（ML00001／ML00003）
--   是 MasterMail id，不在 MailMessage 表內。
-- 做法：SQLite 無法直接 DROP CONSTRAINT，故重建表（新表無 FK，欄位與
-- 索引不變）再搬資料。保留的 FK：ForumReply.postId → ForumPost（回覆
-- 一律對應真實貼文）、MissionSession.partyId → Party、Character.userId
-- → User（Worker 建角時已驗證帳號存在，第 4 步）。
-- 前例：第 3 步 Party.leaderId 刻意不用 FK（應用層查表）。
-- 套用方式（只限本地，遠端由部署時套用同一檔）：
--   npx wrangler d1 execute tagaze --local --file=src/server/prisma/migrations/0004_step5_fks.sql

-- ForumPost：去掉 authorId → Character 的 FK。
CREATE TABLE "ForumPost_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT '',
    "mainBoard" TEXT NOT NULL,
    "subBoard" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "postType" TEXT NOT NULL,
    "reputationMin" INTEGER NOT NULL DEFAULT 0,
    "reputationBounty" INTEGER NOT NULL DEFAULT 0,
    "pushCount" INTEGER NOT NULL DEFAULT 0,
    "booCount" INTEGER NOT NULL DEFAULT 0,
    "auctionItemId" TEXT,
    "auctionItemName" TEXT,
    "startingBid" INTEGER,
    "buyoutPrice" INTEGER,
    "currentHighestBid" INTEGER,
    "highestBidderId" TEXT,
    "highestBidderName" TEXT,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "ForumPost_new" ("id", "authorId", "authorName", "mainBoard", "subBoard", "title", "content", "postType", "reputationMin", "reputationBounty", "pushCount", "booCount", "auctionItemId", "auctionItemName", "startingBid", "buyoutPrice", "currentHighestBid", "highestBidderId", "highestBidderName", "isLocked", "createdAt") SELECT "id", "authorId", "authorName", "mainBoard", "subBoard", "title", "content", "postType", "reputationMin", "reputationBounty", "pushCount", "booCount", "auctionItemId", "auctionItemName", "startingBid", "buyoutPrice", "currentHighestBid", "highestBidderId", "highestBidderName", "isLocked", "createdAt" FROM "ForumPost";
DROP TABLE "ForumPost";
ALTER TABLE "ForumPost_new" RENAME TO "ForumPost";

-- ForumReply：去掉 authorId → Character 的 FK，保留 postId → ForumPost。
CREATE TABLE "ForumReply_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL,
    "bidAmount" INTEGER,
    "escrowLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ForumReply_postId_fkey" FOREIGN KEY ("postId") REFERENCES "ForumPost" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "ForumReply_new" ("id", "postId", "authorId", "authorName", "content", "bidAmount", "escrowLocked", "createdAt") SELECT "id", "postId", "authorId", "authorName", "content", "bidAmount", "escrowLocked", "createdAt" FROM "ForumReply";
DROP TABLE "ForumReply";
ALTER TABLE "ForumReply_new" RENAME TO "ForumReply";

-- CharacterActProgress：去掉 characterId → Character 與 actId → QuestAct 的 FK。
CREATE TABLE "CharacterActProgress_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "actId" TEXT NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" DATETIME
);
INSERT INTO "CharacterActProgress_new" ("id", "characterId", "actId", "isCompleted", "completedAt") SELECT "id", "characterId", "actId", "isCompleted", "completedAt" FROM "CharacterActProgress";
DROP TABLE "CharacterActProgress";
ALTER TABLE "CharacterActProgress_new" RENAME TO "CharacterActProgress";
CREATE UNIQUE INDEX "CharacterActProgress_characterId_actId_key" ON "CharacterActProgress"("characterId", "actId");

-- CharacterSkill：去掉 characterId → Character 的 FK。
CREATE TABLE "CharacterSkill_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1
);
INSERT INTO "CharacterSkill_new" ("id", "characterId", "skillId", "level") SELECT "id", "characterId", "skillId", "level" FROM "CharacterSkill";
DROP TABLE "CharacterSkill";
ALTER TABLE "CharacterSkill_new" RENAME TO "CharacterSkill";

-- UserMail：去掉 characterId → Character 與 mailId → MailMessage 的 FK。
CREATE TABLE "UserMail_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "mailId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isClaimed" BOOLEAN NOT NULL DEFAULT false,
    "claimedAt" DATETIME
);
INSERT INTO "UserMail_new" ("id", "characterId", "mailId", "isRead", "isClaimed", "claimedAt") SELECT "id", "characterId", "mailId", "isRead", "isClaimed", "claimedAt" FROM "UserMail";
DROP TABLE "UserMail";
ALTER TABLE "UserMail_new" RENAME TO "UserMail";
