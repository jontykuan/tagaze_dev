-- Migration 0002 (A 案第 4 步：持久化抽換)
--
-- 對照 schema.prisma 的三處修正：
-- 1. User 新增 passwordHash：0001 的 User 沒有密碼欄位，auth 路由無法登入。
--    舊帳號全刪、不遷移（K 2026-12-11 定案），本欄只存新註冊帳號的雜湊。
-- 2. Character 新增 extraJson：StoredCharacter 除純量欄位外的全部內容
--    以 JSON 文字存放（見 schema.prisma Character.extraJson 註解）。
-- 3. 刪除 Character_userId_key 唯一索引：執行期允許每帳號最多 3 名角色
--   （routes/character.ts 上限檢查），@unique 會讓第 2 名角色寫入失敗。
--    改為一般索引，查詢 getCharactersForUser 用。
-- 套用方式（只限本地，遠端由部署時套用同一檔）：
--   npx wrangler d1 execute tagaze --local --file=src/server/prisma/migrations/0002_step4.sql

ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';

ALTER TABLE "Character" ADD COLUMN "extraJson" TEXT NOT NULL DEFAULT '{}';

DROP INDEX "Character_userId_key";

CREATE INDEX "Character_userId_idx" ON "Character"("userId");
