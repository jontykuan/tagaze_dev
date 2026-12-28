# 階段四 4-2：`npm run test:unit` 全量失敗釐清報告（2026-12-28）

執行指令：`npm run test:unit`（Node v22.11.0 `--experimental-sqlite`，共 312 檔 / 1193 項）。
初跑結果：291 檔通過（1161 項），21 檔失敗（32 項）。

---

## 一、本批已修復至全綠（3 檔 / 7 項）

| 檔案 | 原失敗原因 | 處置 |
| :--- | :--- | :--- |
| `src/server/mcp/mcpRoute.test.ts` | 舊工具數斷言 `35`（新增 `game_reply_board` 後為 `36`） | 已更新為 `36` |
| `tests/server/auctionListingCirculation.test.ts` | Mock 缺 `getCompletedActs` / `getCharactersForUser` | 已補齊 mock |
| `tests/server/forumRestAuth.test.ts` | Mock 缺新查詢方法且舊測驗預期 `authorId: 'char_spoof'` 回 `200`（cover26 改嚴格拒冒名 `403`） | 已補齊 mock 並改驗 `403` 防冒名＋正常請求 `200` |

---

## 二、待續修分類清單（18 檔 / 25 項）

### A. 舊 Fastify `x-stir-token`／未驗證 `characterId` 旁路測試（3 檔 / 3 項）
因 cover26 強制移除 `x-stir-token` 任意放行與未驗證 query `characterId` 旁路，以下舊 Fastify 整合測試需改帶有效 Bearer token：
1. `src/server/forum_auction_escrow.test.ts`（1 項）
2. `src/server/player_interaction_perspective.test.ts`（1 項）
3. `src/server/standalone_bbs.test.ts`（1 項）

### B. 歷史數值／文案／結構調整導致之過期期望（6 檔 / 8 項）
1. `tests/domain/barbaryNecklaceQuest.test.ts`（1 項）：押金由 5,000 調整為 2,000（cover23/24）
2. `tests/domain/commissionMinMembersData.test.ts`（1 項）：委託總數與 `minMembers` 階梯調整（F/E 單人開放）
3. `tests/domain/mentorAndStanceSidequests.test.ts`（2 項）：獎勵數值調整
4. `src/domain/story/storyChoiceExecutor.test.ts`（1 項）：獎勵銀幣由 1000 改為 250
5. `src/domain/story/chapter1_epilogue.test.ts`（1 項）：`mail_stir_awakening` 密信文案依失憶定案修訂
6. `src/data/scripts/larch_conversion.test.ts`（1 項）：章節數已由 47 擴充
7. `src/mobile/store/prologue_ux_flow.test.ts`（1 項）：支線改依序章／綠洲／森林分階段解鎖，非全部寫死「完成序章」

### C. 舊客戶端 `terminalStore.handleStoryChoice` 測試（6 檔 / 12 項）
K 2026-12-16 裁決劇情 choices 全移 MCP 伺服器端，前端改純觀戰唯讀後，舊前端支線推進測試（`barbary_sidequest.test.ts`、`couple_sidequest.test.ts`、`foca_sidequest.test.ts`、`mumu_sidequest.test.ts`、`new_sidequests_integration.test.ts`、`story_multitask_resilience.test.ts`）仍呼叫已唯讀化的前端 `terminalStore.handleStoryChoice`，需遷移至 `executeStoryChoice` / MCP 路徑或標記淘汰。

### D. 既有領域邏輯待確認（2 檔 / 2 項）
1. `src/domain/mission/regional_commissions.test.ts`（1 項）
2. `src/server/engine/tickScheduler.test.ts`（1 項）：敗北後 `completed` / `restUntil` 行為待核對最新 `TickScheduler` 規格。
