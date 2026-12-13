-- 0008：Party 記錄可選的委託 id（commissionId），供適配度查詢優先比對。
ALTER TABLE "Party" ADD COLUMN "commissionId" TEXT;
