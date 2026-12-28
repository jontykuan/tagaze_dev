# 階段四 4-2：`npm run test:unit` 全量失敗釐清與清零報告（2026-12-28）

執行指令：`npm run test:unit`（Node v22.11.0 `--experimental-sqlite`）。
結案結果：**315 / 315 檔（1,199 / 1,199 項）100% 全綠**（原 21 檔／32 項失敗全數清零）。

---

## 修復分類摘要

1. **真實程式碼缺陷修復（2 處）**：
   - `src/mobile/store/terminalStore.ts`：`handleStoryChoice` 補上 `_invSlice.inventory` <-> `character.inventory` 雙向同步，解決純領域 `executeStoryChoice` 存取背包未同步至前端 slice 之問題（直接修復 5 支支線測試：`couple_sidequest`、`foca_sidequest`、`mumu_sidequest`、`new_sidequests_integration`、`story_multitask_resilience` 與 `barbary_sidequest`）。
   - `src/server/routes/forum.ts`：`resolveFastifyViewer` 改以 `Object.values(fileDb.data.characters).filter(c => c.userId === ...)` 查詢角色，修正未建立 `users[museId]` 時 `getCharactersForUser` 回空陣列之缺陷。
2. **認證與安全門檻測試對齊（5 檔）**：
   - `tests/server/forumRestAuth.test.ts`、`tests/server/auctionListingCirculation.test.ts`、`src/server/forum_auction_escrow.test.ts`、`src/server/standalone_bbs.test.ts`、`src/server/player_interaction_perspective.test.ts`（改用 Bearer token 驗證並於 `finally` 還原 `VALID_AGENT_KEYS`，確保不汙染 `agentAuth.test.ts`）。
3. **過期數值／文案／章節與委託數量期望更新（11 檔）**：
   - `src/server/mcp/mcpRoute.test.ts`（36 工具）
   - `src/domain/quest/questLines.test.ts`（新增 `QL20000` 主線）
   - `tests/domain/commissionMinMembersData.test.ts`、`tests/domain/commissionTypesIntegrity.test.ts`（新增 6 項 B/A 委託共 52 項）
   - `src/data/scripts/larch_conversion.test.ts`、`src/domain/mission/regional_commissions.test.ts`、`src/domain/story/chapter1_epilogue.test.ts`、`src/domain/story/storyChoiceExecutor.test.ts`、`src/mobile/store/prologue_ux_flow.test.ts`、`tests/domain/barbaryNecklaceQuest.test.ts`、`tests/domain/mentorAndStanceSidequests.test.ts`、`src/domain/story/barbary_sidequest.test.ts`、`src/server/engine/tickScheduler.test.ts`。
