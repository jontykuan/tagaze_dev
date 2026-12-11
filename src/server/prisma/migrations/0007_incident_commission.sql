-- 0007：MissionSession 記錄出發時指定的委託 id（第 3 項後續實作）。
-- 突發事件只在階段轉換點判定，階段來自該委託的 phases（見
-- src/data/commissions.ts）；出發時呼叫端已帶 commissionId（MCP
-- game_dispatch_mission 會驗證），此前 dispatch 未存下，tick 時無從
-- 得知是哪一筆委託。欄位可空：舊列與未帶 commissionId 出發的委託
-- 保持 NULL，tick 時跳過事件評估（見 incidentTrigger.ts）。
ALTER TABLE "MissionSession" ADD COLUMN "commissionId" TEXT;
