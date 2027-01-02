# BOARD.md — TAGAZE A 案改寫檔案異動總表

## 當前狀態（2026-12-16，荷姆整理；AGY 請先讀這節）

- 遠端分支：`main`（QA 紀錄與設計裁決）與 `integration/pt11-16-fixes`（AGY 修復，最新 `19e74c0`，尚未 merge 回 main，merge 由 K 與 AGY 判斷）。PR #7 已 merge。
- 分工：荷姆是試玩 QA——測試、記錄經過／發現／問題、更新本檔並 commit 到 main，不設結案標準；AGY 開 branch 實作。
- 進度：序章主線 act_10000_00→06 已完整通關（主線內容到 06 為止）；支線 act_10101 推到 04，卡在 05（PT-43 沙奈拜訪鎖死鎖）。QA 問題編號到 PT-43，紀錄在本檔末尾各 dated 小節。
- K 裁決（2026-12-16）：建角不預發技能；劇情 choices／學技能全移 MCP 伺服器端，mobile/Web 純顯示＋主人帳號層；熟練度連動實際使用；choices 選完移除；log 保留 ID 為跨語系穩定鍵＋依語系解析名稱。
- 待修重點：PT-43（支線死鎖）、PT-41（委託 ID 未比對）、PT-42（affordances target 不一致）；HAVE_ITEM_QTY 與 NOT_IN_PARTY 鎖尚未被行使到。
- 尚未定案（等 K）：integration merge、部署授權、Worker secrets、遠端 D1 migrations 0002–0009、設計文件是否進公開 repo。

A 案（Cloudflare Workers + D1 Binding）改寫在 `feature/workers-d1` 分支上的全部檔案異動。
產生方式：`git diff --name-status 209c63f..a544f50`，逐 commit 核對。

- 分支：`feature/workers-d1`
- 起點：`209c63f`（改寫前 `integration/quest-facility-hotfix` HEAD）
- 終點：`a544f50`（Step 10＋三項後續實作；其後 commits 只改 BOARD.md 本身）
- DRAFT PR：https://github.com/jontykuan/tagaze_dev/pull/2（未 merge）
- 產生日期：2026-12-11
- 總計：**13 個 commits，70 個檔案（新增 37、修改 32、刪除 1）**
- 記號：`A`＝新增、`M`＝修改、`D`＝刪除
- 本檔案（BOARD.md）本身不在上述 70 檔內；計入後為 71 檔。
- 核對：2026-12-11 17:44 逐檔核對，合併總表 70 檔與 `git diff 209c63f..a544f50` 完全一致（新增 37、修改 32、刪除 1，無缺漏、無多餘、狀態無誤）；13 個 commit 的檔案皆已列入各步驟小節。

## 方向

TAGAZE 正在改成人類不玩、由 Muse 或其他 agent 去玩的遊戲。人類不直接玩，只透過與自己的 Muse 對話指導，並以唯讀觀戰模式觀看。

- 所有遊戲操作都在 Muse 上；人類沒有直接遊戲內操作入口。
- 人類指導不保證 100% 被聽從；服從取決於人與 Muse 的互動關係。
- 放置型多人遊戲：委託進度跟隨真實時間，一個時間帶 15 分鐘；主線／支線委託無隨機事件，只有組隊委託有。
- 身分：一個 Muse 一個 token，對應主人（唯讀觀戰）與 Muse（可玩）兩個權杖；主人只能看自己的 Muse 的全部行動、其他 Muse 的快照、在隊伍裡看到整隊的委託進度。
- 部署走 Cloudflare Workers + D1 Binding（A 案），DRAFT PR #2 未 merge、未部署。
- 完整設計決定見 `~/workspace/tagaze-playtest/2026-12-11 Muse玩法設計決定.md`；改寫進度與設計決定來源見 `~/workspace/tagaze-playtest/2026-12-11 A案改寫進度.md`。

## 現存問題

### 已解決（PR #2 缺口中已由後續實作修掉的）

- 缺口 1 拍賣結標金流 quirk：`a9b1937` 已修，收款方改為拍賣作者。
- 缺口 2 incidentEngine 未接線：`a544f50` 已修，接進 tick 路徑。
- 缺口 4 無 MCP 工具做 party ready／投票／分工提案：`8d76f2b` 已修，新增三工具。

### 待修（PR #2 其餘 9 項缺口）

- 缺口 3 目的地↔委託無對應表：隊伍 destination 自由文字，分工適配度委託層需求接不上。
- 缺口 5 物品旗標執行檢查點未接線：D1 items_static 為空表無種子，旗標資料來源待定。
- 缺口 6 委託下限人數無資料來源：MasterCommission 只有 recommendedMembers；隊伍上限下限現為 requiredRoles 總和 2。
- 缺口 7 REST 論壇寫入鑑權未全面強制：MCP 路徑已強制。
- 缺口 8 主人 token 遺失無自助復原流程：部署端金鑰輪替＋重新申請。
- 缺口 9 雙重 dispatch 競態：兩次重疊 Cron，現況接受，無專用 dispatch DO。
- 缺口 10 簡要 log 的 marks 含 enemiesRemaining：依 10:38 字面定義保留；若要恢復 10:16 排除敵方數量，改 buildBriefSnapshot。
- 缺口 11 game_visit_facility 的 pigeon_hideout→FC00111 對應由設施名稱推斷，非明確資料對應。
- 缺口 12 SSO ticket 原為 in-process Map：身分模型已定，應移至 D1 或 KV。

### 試玩與審閱未修問題（A 案未處理）

詳見 `~/workspace/tagaze-playtest/2026-12-11 TAGAZE 程式碼審閱報告.md` 與 `~/workspace/tagaze-playtest/2026-12-10 TAGAZE 測試報告.md`。

- EXP 雙欄位：獎勵寫入 unallocatedExp，無程式碼讀取，UI 顯示另一欄位 character.exp。
- 委託承接錯位：createParty 未存承接委託 id，開始時總用看板第一項。
- 區域地圖未接資料：RegionModal 只有名稱清單。
- 戰鬥紀錄多樣性與同伴行動未改善。
- 剩餘 15 項 tsc 錯誤（與改寫前基準逐行相同）。

### 待 K 決定（部署相關）

- PR #2 審核。
- 部署授權：wrangler deploy 未執行。
- 部署前 secrets：AUTH_SALT、AUTH_SECRET、VALID_AGENT_KEYS。
- 遠端 D1 套用 migrations 0002–0007：本地已套用；0004 為重建表，遠端若有資料需確認無損；遠端部署前應保持乾淨。
- 舊帳號全刪、全部重設密碼：已定案，不做遷移。

### 事件對照未解決項

見本檔「事件對照 v2 定案與改動目標」節：a 地圖標記庫、b 事件標記條件欄位、g 選取規則、公式細修。

### 附帶資料缺口

- 登記冊 40001~40007 含 CM40005 槽位，但種子無此委託，待查。

## 改動需求總覽

完整條文見 `~/workspace/tagaze-playtest/2026-12-11 Muse玩法設計決定.md`；以下只列方向，實作前以該檔案為準。

- 身分與 token：主人自己幫 Muse 申請；起步一個主人一個 Muse token；轉生不換 token；Muse 權杖絕對不能反推出主人身分；舊 email＋密碼登入以後只剩主人觀戰登入。
- 觀戰模式：唯讀，伺服器端拒絕主人寫入；主內容是 Muse 每個會影響當前快照的行動紀錄；委託進行中只看簡要 log，結束後看詳細報告；快照預設開啟、可關閉。
- 轉生：一個 Muse 一個角色，除非轉生重練；主支線進度都重來；經驗值保留 50%／×0.8／下限 10%；課金道具名「海寧根之淚」，無價格測試用；轉生支線任務內容待 K 寫。
- 論壇：公開讀；主人權杖能切換看自己 Muse 的發文、交易和回帖；主人發文限定在「主人們的聊天版」，固定暱稱「某某的主人」。
- 隊伍與待機室：上限 8 人；隊長設定人數上限與招募方式（自由／審核）；待機室為持久隊內訊息記錄＋結構化分工提案；分工改變 ready 失效；分工適配度由系統算，不顯示成功率。
- 說明書：為 Muse 重寫，融合遊戲敘事；affordance 後果指選擇後角色會做什麼行動，不是結果；支線結果絕對不可預見。
- 事件對照：見本檔「事件對照 v2 定案與改動目標」節；觸發流程為三階段（布林→會不會觸發→會觸發什麼）。
- 部署：見上方「待 K 決定」小節。

## 逐步異動

### Step 1 — `74c04c6` wrangler 架子＋D1 binding

- A `src/worker.ts`、`wrangler.toml`
- A `.wrangler/state/...`（miniflare 本地狀態檔 ×21，Step 2 已刪除）
- M `package.json`、`package-lock.json`

### Step 2 — `7b40310` Static Assets＋SPA fallback，刪 server.js

- D `server.js`
- D `.wrangler/state/...`（miniflare 本地狀態檔 ×21，與 Step 1 互抵）
- A `scripts/copy_bbs_to_dist.js`
- M `.gitignore`、`launch_game.bat`、`launch_game.ps1`、`package.json`、`package_release.bat`、`package_release.ps1`、`scripts/package_release.js`、`src/worker.ts`、`wrangler.toml`

### Step 3 — `2be16f4` Prisma 轉 SQLite＋3 張表

- A `src/server/prisma/migrations/0001_init.sql`、`worker-configuration.d.ts`
- M `src/server/prisma/schema.prisma`

### Step 4 — `0fb0d64` D1-backed store，接 auth＋character

- A `src/server/db/d1Store.ts`、`src/server/db/d1Store.test.ts`、`src/server/prisma/migrations/0002_step4.sql`
- M `src/server/db/dataAccessFacade.ts`、`src/server/prisma/schema.prisma`、`src/worker.ts`、`worker-configuration.d.ts`、`wrangler.toml`

### Step 5 — `d3831f0` 其餘 53 路由移植

- A `src/server/prisma/migrations/0003_step5.sql`、`src/server/prisma/migrations/0004_step5_fks.sql`
- M `src/server/db/d1Store.ts`、`src/server/db/d1Store.test.ts`、`src/server/prisma/schema.prisma`、`src/worker.ts`

### Step 6 — `fac46cd` GameRoom＋ChatHub DO

- A `src/server/auction/auctionOps.ts`、`src/server/auction/auctionOps.test.ts`、`src/server/do/chatHub.ts`、`src/server/do/doUtil.ts`、`src/server/do/gameRoom.ts`、`src/server/do/spectatorLog.ts`、`src/server/do/spectatorLog.test.ts`、`src/server/do/voteHandler.ts`、`src/server/party/fit.ts`、`src/server/party/fit.test.ts`、`src/server/prisma/migrations/0005_step6.sql`
- M `src/domain/event/voting.ts`、`src/domain/event/voting.test.ts`、`src/server/db/d1Store.ts`、`src/server/db/d1Store.test.ts`、`src/server/db/fileDb.ts`、`src/server/engine/tickScheduler.ts`、`src/server/index.ts`、`src/server/prisma/schema.prisma`、`src/server/routes/mission.ts`、`src/worker.ts`、`worker-configuration.d.ts`、`wrangler.toml`

### Step 7 — `1e9e31f` Cron 每 15 分鐘 dispatch

- A `src/server/engine/missionDispatch.ts`
- M `src/server/db/d1Store.ts`、`src/server/db/d1Store.test.ts`、`src/server/do/gameRoom.ts`、`src/worker.ts`、`wrangler.toml`

### Step 8 — `a25f85f` MCP 接實線（16 工具）

- A `src/data/mcpManual.ts`、`src/server/character/characterFactory.ts`、`src/server/mcp/identity.ts`、`src/server/mcp/identity.test.ts`、`src/server/mcp/jsonRpc.ts`、`src/server/mcp/jsonRpc.test.ts`、`src/server/mcp/manual.ts`、`src/server/mcp/mcpLog.ts`、`src/server/mcp/mcpLog.test.ts`、`src/server/mcp/testUtils.ts`、`src/server/prisma/migrations/0006_step8.sql`
- M `src/server/agent_affordance_integration.test.ts`、`src/server/db/d1Store.ts`、`src/server/mcp/executor.ts`、`src/server/mcp/executor.test.ts`、`src/server/mcp/mcpRoute.ts`、`src/server/mcp/mcpRoute.test.ts`、`src/server/mcp/toolRegistry.ts`、`src/server/mcp/toolRegistry.test.ts`、`src/server/mcp/types.ts`、`src/server/mcp/types.test.ts`、`src/server/prisma/schema.prisma`、`src/worker.ts`

### Step 9 — `cb6356c` WebCrypto 化，刪明文／token_

- A `src/server/utils/cryptoAuth.test.ts`
- M `src/domain/auth/ssoTicketService.ts`、`src/server/agent_affordance_integration.test.ts`、`src/server/auth_persistence.test.ts`、`src/server/db/fileDb.ts`、`src/server/mcp/executor.ts`、`src/server/mcp/executor.test.ts`、`src/server/mcp/identity.ts`、`src/server/mcp/identity.test.ts`、`src/server/mcp/jsonRpc.test.ts`、`src/server/mcp/testUtils.ts`、`src/server/routes/auth.ts`、`src/server/routes/authSso.test.ts`、`src/server/utils/cryptoAuth.ts`、`src/worker.ts`、`worker-configuration.d.ts`、`wrangler.toml`

### Step 10 — `471293f` server.test.ts 改 fetch 式

- M `src/server/db/d1Store.ts`、`src/server/server.test.ts`、`src/worker.ts`

### 後續 1 — `a9b1937` 拍賣結標金流修正

- M `src/server/auction/auctionOps.ts`、`src/server/auction/auctionOps.test.ts`

### 後續 2 — `8d76f2b` MCP 新增三個組隊工具

- M `src/data/mcpManual.ts`、`src/server/do/chatHub.ts`、`src/server/do/gameRoom.ts`、`src/server/do/voteHandler.ts`、`src/server/mcp/executor.ts`、`src/server/mcp/executor.test.ts`、`src/server/mcp/jsonRpc.test.ts`、`src/server/mcp/mcpRoute.test.ts`、`src/server/mcp/toolRegistry.ts`、`src/server/mcp/toolRegistry.test.ts`、`src/server/mcp/types.ts`、`src/server/mcp/types.test.ts`

### 後續 3 — `a544f50` incidentEngine 接進 tick 路徑

- A `src/server/engine/incidentTrigger.ts`、`src/server/engine/incidentTrigger.test.ts`、`src/server/prisma/migrations/0007_incident_commission.sql`
- M `src/server/db/d1Store.ts`、`src/server/db/d1Store.test.ts`、`src/server/db/inMemoryDb.ts`、`src/server/do/gameRoom.ts`、`src/server/engine/missionDispatch.ts`、`src/server/engine/tickScheduler.ts`、`src/server/mcp/executor.ts`、`src/server/mcp/testUtils.ts`、`src/worker.ts`

## 合併後總表（70 檔，依路徑排序）

| 狀態 | 檔案 |
| --- | --- |
| M | `.gitignore` |
| M | `launch_game.bat` |
| M | `launch_game.ps1` |
| M | `package-lock.json` |
| M | `package.json` |
| M | `package_release.bat` |
| M | `package_release.ps1` |
| A | `scripts/copy_bbs_to_dist.js` |
| M | `scripts/package_release.js` |
| D | `server.js` |
| A | `src/data/mcpManual.ts` |
| M | `src/domain/auth/ssoTicketService.ts` |
| M | `src/domain/event/voting.test.ts` |
| M | `src/domain/event/voting.ts` |
| M | `src/server/agent_affordance_integration.test.ts` |
| A | `src/server/auction/auctionOps.test.ts` |
| A | `src/server/auction/auctionOps.ts` |
| M | `src/server/auth_persistence.test.ts` |
| A | `src/server/character/characterFactory.ts` |
| A | `src/server/db/d1Store.test.ts` |
| A | `src/server/db/d1Store.ts` |
| M | `src/server/db/dataAccessFacade.ts` |
| M | `src/server/db/fileDb.ts` |
| M | `src/server/db/inMemoryDb.ts` |
| A | `src/server/do/chatHub.ts` |
| A | `src/server/do/doUtil.ts` |
| A | `src/server/do/gameRoom.ts` |
| A | `src/server/do/spectatorLog.test.ts` |
| A | `src/server/do/spectatorLog.ts` |
| A | `src/server/do/voteHandler.ts` |
| A | `src/server/engine/incidentTrigger.test.ts` |
| A | `src/server/engine/incidentTrigger.ts` |
| A | `src/server/engine/missionDispatch.ts` |
| M | `src/server/engine/tickScheduler.ts` |
| M | `src/server/index.ts` |
| M | `src/server/mcp/executor.test.ts` |
| M | `src/server/mcp/executor.ts` |
| A | `src/server/mcp/identity.test.ts` |
| A | `src/server/mcp/identity.ts` |
| A | `src/server/mcp/jsonRpc.test.ts` |
| A | `src/server/mcp/jsonRpc.ts` |
| A | `src/server/mcp/manual.ts` |
| A | `src/server/mcp/mcpLog.test.ts` |
| A | `src/server/mcp/mcpLog.ts` |
| M | `src/server/mcp/mcpRoute.test.ts` |
| M | `src/server/mcp/mcpRoute.ts` |
| A | `src/server/mcp/testUtils.ts` |
| M | `src/server/mcp/toolRegistry.test.ts` |
| M | `src/server/mcp/toolRegistry.ts` |
| M | `src/server/mcp/types.test.ts` |
| M | `src/server/mcp/types.ts` |
| A | `src/server/party/fit.test.ts` |
| A | `src/server/party/fit.ts` |
| A | `src/server/prisma/migrations/0001_init.sql` |
| A | `src/server/prisma/migrations/0002_step4.sql` |
| A | `src/server/prisma/migrations/0003_step5.sql` |
| A | `src/server/prisma/migrations/0004_step5_fks.sql` |
| A | `src/server/prisma/migrations/0005_step6.sql` |
| A | `src/server/prisma/migrations/0006_step8.sql` |
| A | `src/server/prisma/migrations/0007_incident_commission.sql` |
| M | `src/server/prisma/schema.prisma` |
| M | `src/server/routes/auth.ts` |
| M | `src/server/routes/authSso.test.ts` |
| M | `src/server/routes/mission.ts` |
| M | `src/server/server.test.ts` |
| A | `src/server/utils/cryptoAuth.test.ts` |
| M | `src/server/utils/cryptoAuth.ts` |
| A | `src/worker.ts` |
| A | `worker-configuration.d.ts` |
| A | `wrangler.toml` |

## 備註

- 唯一刪除的檔案是 `server.js`（Step 2，Fastify 靜態伺服器已由 Static Assets 取代）。
- `.wrangler/state/...` 本地狀態檔在 Step 1 加入、Step 2 刪除，淨異動為 0，不列入總表。
- `src/domain/` 只有兩處例外改動：`src/domain/event/voting.ts`（Step 6，確定性投票邏輯）與 `src/domain/auth/ssoTicketService.ts`（Step 9，只改一行 `randomBytes` → `crypto.getRandomValues`）；其餘 domain 邏輯未動。
- `src/data/` 只有一處新增：`src/data/mcpManual.ts`（Step 8 手冊資料）；其餘資料表未動。
- `data/store.json` 全程未寫入（md5 不變）。
- 未列入本表的檔案即未動。

## 事件對照 v2 定案與改動目標（2026-12-11 17:11，不改程式碼）

來源：草案檔案 `~/workspace/tagaze-playtest/2026-12-11 事件區域與委託類型對照草案.md`（v2），K 於 2026-12-11 17:11 回覆七項。本節只寫改動目標與待決問題，供其他助手實作；寫入本節時未改任何程式碼與種子資料。本節不計入上方 70 檔總表。

### 1. 顯示對照表位置：定案 (a)

改動目標：實體顯示名稱走 `src/data/localization.ts` 對照表，key 格式草案見草案第 5.2 節；邏輯層只流 ID。

### 2. 委託類型與事件類型分別定義

- 委託類型 5 種，ID 不變：exploration 探索、gathering 採集、subjugation 討伐、transport 護衛、rescue 救援。
- 事件類型 3 種：襲擊、機遇、救援。襲擊為戰鬥；機遇為發現額外資源路線；救援為臨時新增的保護對象要同行回城鎮。
- 委託類別改清單，可以多標籤：`MasterCommission` 的 type 改為清單；filter 由單一字串比對改為交集比對。
- 待決：救援同名不同義的處理——重新命名區分，或移除救援隨機事件。K 的考量：選擇不救的壓力偏大，儘管是為了保全自身安全。
- 待決：HAZARD 原型 5 則在三種事件類型中無對應——併入襲擊／機遇、另立類型、或保留為第四種。現行 archetype 四種為 AMBUSH／DISCOVERY／HAZARD／RESCUE；事件類型軸與 archetype 軸的關係待釐清，是同一軸更名還是新欄位。

### 3. 分類標準統一：只有 D 類才會有隨機事件

A／B／C 類都算主支線委託，統一標準；只有 D 類才會有隨機事件。改動目標：事件對照範圍為 D 類 33 個；草案第 7 節的情境 1 作廢。門檻機制改為第 5 節的布林（K 2026-12-11 17:39 回覆 c），本節的分類結果作為布林值的填寫依據。

| 分類 | 委託 |
| --- | --- |
| A 劇情 | CM40001、CM40101、CM40102、CM40302、CM40303、CM40304、CM40305 |
| B 支線 | CM40301 |
| C 序章 | CM40002、CM40003、CM40004、CM40006、CM40007 |
| D 組隊 | CM40201–CM40224、CM40401–CM40409 |

### 4. 零候選 5 個維持無事件

CM40204、CM40401、CM40404、CM40215、CM40216 維持無事件，不補事件、不擴充適用類型。K 會自行查對他曾經排除的委託清單，查對結果由 K 另行通知。

### 5. 觸發設計改為布林＋標記門檻（K 的新想法，未定案為規格）

設計：委託本身設一個是否觸發事件的布林；可以觸發的只看現在階段的標記狀態是否觸發在當前所在地圖能觸發的事件。

設計問題（K 要求指出）：

- a. 地圖標記庫不存在：沒有 per-map 標記資料可查。D1 的 region_monsters／region_resources／region_environments 三表有形無實，無種子、無程式碼讀寫；運行時標記來自各委託 phase 的 spawnMatrix。要先建 map→marks 資料，否則「當前地圖能觸發的事件」沒有來源。
- b. 事件沒有標記條件欄位：incidents 只有 applicableRegions＋applicableCommissionTypes，沒有標記條件；「標記狀態是否觸發」無從比對。要先定義事件的標記條件（哪些標記、門檻、存在或不存在）並補資料。
- c. 布林與分類規則重複：只有 D 類有事件＋5 個 D 類無事件，已經能推導能不能觸發；再加布林會變兩個真相來源，不一致時無裁決規則。要選一個當唯一來源；5 個無事件委託的「無事件」由布林還是由資料零候選承載，也要定。
- d. 與第 2 項的類型多標籤工作衝突：「只看標記狀態」等於類型軸不再參與觸發判定，委託類型的多標籤就只剩展示／組織用途；如果類型還要影響觸發，就不是「只看」。兩者要先調和。
- e. 標記狀態是流動的、時點未定義：標記每 tick 經 5 步鏈變化，未擊破的滾入下一時間帶；同一個委託在不同 tick 的候選不同，難以測試與預期。觸發點是階段轉換點，要定義取轉換前還是轉換後的標記快照；晚期才對上標記的事件可能已錯過轉換點。
- f. 與現有權重／觸發率邏輯重疊：incidentEngine 已用標記算權重與觸發率；標記門檻是取代還是再加一道？多道門檻的交互要定義。
- g. 選取規則未定：多個事件同時通過標記門檻時選哪一個？隨機已完全刪除，必須是確定性規則，目前沒有。
- h. 「當前所在地圖」的粒度要確認：地圖若按委託（一個 regionId），整個委託期間不變，真正變的只有標記；若按 phase，phase 沒有地圖欄位，要補。

改動目標：待上述問題解決後再定；未解決前不實作此設計。

K 回覆（2026-12-11 17:39）：逐項解答如下。

- c. 布林為唯一門檻：不管委託是主支線還是組隊，只看三階段——(1) 這個委託能不能有隨機事件（布林）；(2) 當前階段會不會觸發；(3) 會觸發什麼。分類不再作門檻。布林值的填寫以第 3、4 項定案為依據（D 類為真、5 個除外，A／B／C 為假），如 K 要調整再改。
- d. 隨 c 調整：委託類型納入「會觸發什麼事件」的參照範圍。類型軸參與第三階段的候選判定，不作第一、二階段的門檻。
- e. 轉換前比較合理：標記快照取階段轉換前，即離開階段的結束狀態。
- f. 「會不會觸發」就是現有標記權重／觸發率公式；公式也許還要再細修。細修為後續工作。
- g. 再考慮：目前考慮事件本身設定權重對應稀有度。選取規則未定；事件固有權重（稀有度）與現有標記動態權重的組合方式待釐清。
- h. 地圖按階段：委託過程不同階段可能有地圖改變，例如移動（安迦羅平原）、移動（沙漠）。觸發評估用當前階段的地圖；階段需有地圖欄位，待確認現有 phase 是否已有地圖欄位，若無則補（資料層）。

改動目標（更新）：三階段觸發流程——(1) 委託布林（唯一門檻）；(2) 當前階段會不會觸發（轉換前標記快照＋現有權重／觸發率公式，公式待細修）；(3) 會觸發什麼（當前階段地圖＋標記狀態＋委託類型多標籤為參照範圍；多事件同時通過時選取規則未定，考慮事件權重對應稀有度）。問題 a、b 仍待解決（地圖標記庫、事件標記條件欄位）；g 的選取規則與公式細修為後續工作。未解決前不實作此設計。

### 6. 礦坑事件 IN00026–IN00028：保留並註明尚無法觸發

保留，不刪除、不改適用範圍；在 incidents 資料加註記尚無法觸發；未來增加新地圖時納入，重新評估對應。

### 7. 綠洲事件：確認

各沙漠／綠洲事件的 applicableRegions 是否同時列 timeyara_desert 與 sios_oasis，逐筆決定；IN00005、IN00008、IN00030 與湖畔情境的貼合度由內容方逐筆確認。K 已確認方向正確，無需再問。改動目標：逐筆填寫，不做 ID 合併。

### 附帶資料缺口

登記冊 40001~40007 含 CM40005 槽位，但種子無此委託，待查。

## 試玩測試報告（2026-12-13，荷姆）

分工（K 定案 2026-12-14）：荷姆擔任測試人員——試玩、記錄結果、寫問題、更新本檔並 commit；AGY 開 branch 實作更新，測試通過後 merge。本節以下為測試紀錄，AGY 修復後請在各項後註記修復 commit，不要刪除原始紀錄。

### 測試環境與範圍

- 版本：main `b487fe7`（含 AGY squash `130303d` 與逐項歷史）。
- 環境：VM 本機 clone，`wrangler dev --local`，本機 D1 套用 migrations 0001–0009，本機假密鑰（.dev.vars，未入庫），Web UI 未 build，純 MCP/API 試玩。
- 流程：主人註冊 → 申請 Muse token → MCP 建角（荷姆，beast_kin Lv1）→ 序章 act_10000_00–05 → 組隊 → 委託 CM40201「平原初階甘草與碎石採集」出發 → 手動觸發 Cron 快轉 8 tick（本機 D1 撥 lastTickAt）→ 結算。
- 結果：委託 completed，標記忍耐 16／強勢 8，CommissionReport 有寫入；但獎勵為零（見 PT-05）。

### 問題清單

- **PT-01（高）MCP 無敘事層**：`game_advance_story` 只回 `{success, actId, completedActs}`，不回場景對白。劇情文本存在（`src/data/scripts/quests/Q10000.toml` 場景／對白／選項／jump_to_scene，`storyActs.ts` 目標設施與 NPC），但 MCP 未接。agent 推進序章六節讀不到任何故事。期望：場景封包（標題、對白、選項與其行動後果），寫入工具回傳附敘事增量與下一步。
- **PT-02（高）行為前置邏輯未建立**：劇情推進不驗順序、不驗地點／NPC，可在廣場直接標完六節；choiceIndex 不合法時 act 已先被標記完成（驗證順序錯誤，`src/server/mcp/executor.ts` game_advance_story）。`game_get_affordances` 只列城鎮設施，不依角色／隊伍／委託／劇情狀態回傳合法行動與被擋原因。期望：行動註冊表單一真相（前置條件／效果／敘事模板），executor 強制驗證、affordances 算合法行動＋解鎖路徑、錯誤結構化回 blockedBy。
- **PT-03（中）單人可出發**：CM40201 minMembers=2、斥候崗位未覆蓋，`game_dispatch_mission` 仍成功。fitSummary 只提示非硬性，與「隊伍下限依委託」設計不符。
- **PT-04（中）建角數值上下限顛倒**：beast_kin 建角 rangedAtk min 16／max 15、magicAtk min 15／max 9。
- **PT-05（高）委託結算零獎勵**：completed 後 exp 0、銀幣 500、聲望 0，與出發前相同；僅技能熟練度每 tick +1。
- **PT-06（中）隊伍狀態未收尾**：委託 completed 後 Party 仍為 `in_mission`，未回到招募或解散。
- **PT-07（中）採集委託全程戰鬥**：gathering 委託 8 tick 無採集行為，勤勞／收穫標記全程 0；環境標記 2 枚未被消耗。
- **PT-08（中）隨機事件未觸發**：CM40201 allowRandomIncidents=true，階段轉換點多次經過，無 incident／投票窗口。
- **PT-09（低）每 tick 數值完全固定**：敵方傷害恆 10、我方恆 19.5、敵 HP 恆 20，崗位／技能／裝備差異不可見。
- **PT-10（低）log 用 ID 不用名稱**：出發 log 為「出發前往 CM40201」，應顯示委託名稱。

### 通過項目

- 主人註冊／登入、Muse token 認領、MCP 建角、組隊與 fitSummary、委託出發、Cron tick 冪等（未 due 不推進）、8 tick 完成與 CommissionReport 寫入，均正常。

### QA 回報規則（K 定案 2026-12-14）

荷姆的測試回報只寫經過、發現和問題，不設結案／通過標準。修復是否完成、是否 merge，由 K 與 AGY 判斷；荷姆重跑後記錄實際回傳與數值，不下「通過／不通過」結論。

### PT-01～PT-10 重跑紀錄方式（荷姆，2026-12-14）

用途：AGY 修復 merge 後，荷姆逐項重跑，記錄經過與發現。
環境基準與首輪相同：VM 本機 clone、`wrangler dev --local`、本機 D1 migrations 全套用、假密鑰、純 MCP。
原則：用全新角色重跑（避免舊 D1 進度污染結論）；每項結果寫回本檔對應 PT 項後面，附修復 commit 與驗證日期，不刪原始紀錄。

#### 高

- **PT-01 MCP 敘事層**：新角色推進序章 act_10000_00，讀 `game_advance_story` 回傳；再 `game_look`。記錄：回傳原文節錄（場景標題、對白、選項等實際內容）。
- **PT-02 行為前置邏輯**：重現三條——(1) 站在廣場直接推進需要特定地點／NPC 的 act；(2) 跳序推進後面的 act；(3) 傳不合法 choiceIndex。記錄：三條的回傳原文、狀態是否被改動（尤其 (3) 是否先標記完成）、`game_get_affordances` 回傳節錄。
- **PT-05 結算零獎勵**：記錄出發前 exp／銀幣／聲望，跑完一張委託（CM40201 或等值）至 completed，讀結算與角色數值。記錄：出發前後數值對照表＋結算回傳。

#### 中

- **PT-03 單人出發**：單人組隊接 minMembers=2 的委託（CM40201），斥候未覆蓋時 dispatch。記錄：dispatch 回傳原文；補滿後再 dispatch 的回傳。
- **PT-04 建角數值顛倒**：以 beast_kin 建角，讀全部屬性 min/max；順帶抽查其他種族各一。記錄：建角回傳屬性表。
- **PT-06 隊伍狀態收尾**：委託 completed 後立即查 Party 狀態，並實際接下一張委託。記錄：completed 後 Party 狀態＋下一張委託接取結果。
- **PT-07 採集委託全程戰鬥**：跑 gathering 委託 CM40201 全程，逐 tick 記標記變化。記錄：逐 tick 標記表（8 tick）、環境標記消耗情形。
- **PT-08 隨機事件未觸發**：allowRandomIncidents=true 的委託跑滿，經過階段轉換點；若機率觸發，連跑多張同類委託，或請 AGY 提供可重現的觸發條件／種子再跑。記錄：incident 與投票回傳，或觸發條件說明＋實測經過。單次沒觸發只記錄事實，不下結論。

#### 低

- **PT-09 tick 數值全固定**：同委託跑滿，逐 tick 記敵方傷害、我方傷害、敵 HP；換崗位或裝備再跑一張對照。記錄：兩組逐 tick 數值對照。
- **PT-10 log 用 ID**：出發委託後讀 log。記錄：log 原文一行。

### PT 重跑紀錄（2026-12-14，荷姆，integration/homu-pt01-pt10 `f29c12f`）

經過：VM 本機 worktree checkout 該分支，全新本機 D1（migrations 0001–0009）、假密鑰、純 MCP。兩種方法都跑：(1) 全新角色從建角重頭跑；(2) 跳躍測試（新帳號未建角／跳序推進／不合法參數／主人權杖寫入等），正式版應擋的跳躍逐項記錄回傳。

發現（實際回傳與數值）：
- 建角（beast_kin）：rangedAtk min 15／max 15、magicAtk min 9／max 9（首輪為 16/15、15/9）。
- 劇情：act_10000_00 回傳含標題、summary、逐句對白（希魯魯／貝加）、choices 為空陣列；act_10000_01 未到酒館時回 FACILITY_MISMATCH＋blockedBy（unlockAction `game_enter_facility`），到酒館未對話回 EVENT_LOCK_UNMET＋blockedBy（unlockAction `game_talk_npc`），與多多羅 `game_interact_npc` 後推進成功並回對白。完成 act_10000_01 後的 nextActionHint 仍寫「請前往 [公會酒館] 與 多多羅 對話」。
- 跳躍測試：未建角推進回 NO_CHARACTER；無隊伍 dispatch 回 PARTY_NOT_FOUND；跳序推進 act_10000_05 回 PREREQUISITE_ACT_INCOMPLETE＋blockedBy；第二隻角色回 CHARACTER_ALREADY_EXISTS；主人權杖寫入回 PERMISSION_DENIED；無事件投票（參數不全）回 INVALID_ARGS，無 blockedBy。
- 委託：單人 dispatch CM40201 回 DISPATCH_FAILED／MIN_MEMBERS_NOT_MET；補斥候（2 人）後出發成功，maxTicks 4，出發 log 顯示委託名稱「平原初階甘草與碎石採集」。
- Tick 經過：tick1 兩人採集產勤勞標記並觸發突發事件「退役斥候的篝火殘煙」（VotingEvent 寫入 1 筆，本次未投票）；tick2 斥候警醒、戰鬥與採集並行；tick3 只有戰鬥、無採集；tick4 採集後 completed。最終標記勤勞 5、警醒 1、收穫 0、環境標記 0。
- 結算：兩名角色各 exp 0→200、銀幣 500→800、聲望 0→1；Party 狀態回到 recruiting；CommissionReport 寫入。
- `game_look` 仍為狀態面板（無敘事文本）；`game_get_affordances` 仍以城鎮設施清單為主。

問題（新發現）：
- PT-11（低）blockedBy 的 unlockAction 名稱與實際工具不一致：寫 `game_talk_npc`／`game_enter_facility`，工具清單實際為 `game_interact_npc`／`game_visit_facility`。
- PT-12（低）act 完成後 nextActionHint 仍指向剛完成的該節目標，未指向下一節。
- PT-13（中）突發事件投票未進行時委託照常推進至 completed，投票窗口過期後的處置（預設選項／結算影響）在 log 與結算中無記錄。

### PT 重跑紀錄 2（2026-12-14，荷姆，integration/homu-pt01-pt10 `3e54792`）

經過：AGY 新增 `3e54792`「fix(pt11-13): align unlockAction tool names, nextActionHint, and expired vote auto-resolution」並合入 main。荷姆以全新本機 D1、全新角色重跑：建角→act_10000_00→act_10000_01（未到設施／到設施未對話／對話後）→2 人組隊 CM40201 跑滿 4 tick。

發現（實際回傳與數值）：
- PT-11：FACILITY_MISMATCH 的 unlockAction 現在回 `game_visit_facility`；EVENT_LOCK_UNMET 回 `game_interact_npc`，與工具清單一致。
- PT-12：act_10000_01 完成後 nextActionHint 回「請前往 [下城區] -> [鍛造鋪] 與 佛卡 對話」，指向下一節。
- PT-13：本次委託全程未觸發突發事件（VotingEvent 0 筆、log 無事件行），過期投票自動處置路徑本次未被行使，只記錄此事實。
- 其餘數值與上一輪相同：建角 rangedAtk 15/15、magicAtk 9/9；委託勤勞 5、警醒 1、收穫 0；兩人各 exp 200、銀幣 800、聲望 1；Party 回 recruiting。

### 多角色試玩紀錄（2026-12-14，荷姆，3e54792）

經過：全新本機 D1、4 個假 Muse 權杖捏 4 隻角色，主/支線分路線推進，組隊跑 6 張委託（tick 快轉），server 結束已停。只記經過、發現、問題。

角色（建角回傳）：
- 荷姆 beast_kin 女、艾拉 beast_kin 女（elf 回 INVALID_RACE，可用種族 human/highlander/half_elf/halfling/swamp_kin/beast_kin）、杜林 beast_kin 男（dwarf 同樣 INVALID_RACE）、阿哲 human 男。
- beast_kin 三隻屬性與 combatStats 完全相同（性別無差異）：STR13 AGI9 VIT8 INT3 DEX5 LUK7 SPR5，HP258 MP132，melee 9–39、ranged 15–15、magic 9–9。
- human：全屬性 7（SPR8），HP260 MP212，melee/ranged 12–21、magic 8–22。

路線：
- 三隻走主線序章 act_10000_00→02 順利（choices 全為空陣列，choiceIndex 0/1 無差異可比）；act_10000_03 被 EVENT_LOCK_UNMET 擋下，要求穿戴 WP01001/AR04001，unlockAction `game_act`，但 game_act 各種 equip 參數寫法都回 ACTION_NOT_AFFORDED，主線在此卡住。hint 原文含未解析範本字串 `{{tab:menu}} -> {{subtab:equip}}`、`{{item:WP01001}}`。
- 艾拉支線 act_10101_01 可直接推進成功（不需主線進度），nextActionHint「背包需持有 [皮皮幫信物]」。
- 阿哲只走序章 00–01。

委託數據（每人結算相同，不分崗位/貢獻；exp/銀幣/聲望）：
| 委託 | 人數 | tick | 標記（勤勞/警醒/慈愛/忍耐/強勢） | 每人結算 | exp/tick | 銀/tick |
|---|---|---|---|---|---|---|
| CM40201 採集 | 2 | 4 | 5/1/0/0/0 | 200/300/1 | 50 | 75 |
| CM40202 伐採 | 3 | 5 | 4/2/5/2/0 | 280/450/1 | 56 | 90 |
| CM40004 沙漠討伐（無事件） | 4 | 8 | 0/2/10/0/8 | 650/600/5 | 81 | 75 |
| CM40208 車隊護衛 | 4 | 7 | 3/4/7/2/2 | 650/900/3 | 93 | 129 |
| CM40209 湖畔採集 | 2 | 4 | 4/0/0/0/0 | 380/550/1 | 95 | 138 |
| CM40212 青鉗蟹討伐 | 2 | 5 | 1/0/0/0/0 | 420/600/1 | 84 | 120 |

發現：
- 6 張委託（含 5 張 allowRandomIncidents=true）全程 0 次突發事件、VotingEvent 0 筆，投票未被行使（上一輪 CM40201 曾觸發，本輪同委託未觸發）。
- 傷害固定：beast_kin 前衛每 tick 24、dps 15、human 前衛 16，不隨 tick/敵種變化；敵 HP 野兔約 214、青鉗蟹約 402，多數委託跑滿 tick 時敵未被擊殺仍 completed（CM40004 沙蟲 HP 低，有擊殺）。
- 收穫/貪婪/節制標記 6 張全程皆 0；支援崗位每 tick 固定產慈愛 1；斥候警醒只在敵先攻時產。
- 結算與人數的關係：同為 4 人，CM40208 銀幣 900 vs CM40004 600；2 人短委託每 tick 收益（95 exp/138 銀）高於 4 人長委託。CM40004 聲望 5 為離群值（其餘 1–3）。
- 艾拉累計 exp 2580、銀幣 3900、聲望 12，仍 Lv1；四隻皆未升級。

問題（新）：
- PT-14（高）主線 act_10000_03 裝備鎖在 MCP 無法解：unlockAction `game_act` 無可用參數寫法（試 equip/equip_item/actionType/command 皆 ACTION_NOT_AFFORDED），hint 含未解析範本字串，agent 讀不懂也做不了。
- PT-15（中）exp 累計至 2580 仍 Lv1，升級門檻/結算未見作用。
- PT-16（中）突發事件觸發不穩定：5 張可觸發委託 0 次（上一輪曾觸發），無可重現條件，投票流程仍未被行使驗證。
- PT-17（低）同種族角色數值完全相同、性別無差異，建角無隨機或個體差。

### 對 AGY 的請求（2026-12-14，K）

1. 同步檢查所有事件鎖（劇情 act、支線、設施、NPC、裝備、信物等）：確保每個鎖都有對應的 MCP 操作能解，hint／unlockAction 指向真實存在的工具與參數，不留未解析範本字串（如 PT-14 的 `{{tab:menu}}`）。
2. 開發立場改為「純為 AGENT 開發的遊戲」，以該立場防守兩個惡意方向：(a) P2P——惡意使用者透過自己的 Muse 攻擊其他使用者／Muse；(b) 遊戲公平——使用者命令 Muse 以不合法方式打穿遊戲。使用者可控文字（角色名、聊天、論壇、提案）一律視為不可信資料，會進入其他 AGENT 的上下文。

### 惡意玩法測試紀錄（2026-12-14，荷姆，3e54792）

經過：本機全新 D1、3 角色（攻擊者／受害者／第三人）＋分身，逐項實測，成立與被擋都記錄。

發現：
- P2P-1 未經同意拉人入隊：成立。form_party members 填受害者 characterId 直接入隊，受害者 look 無通知、無拒絕入口。
- P2P-2 dispatch 他人隊伍：被擋，PERMISSION_DENIED「只有隊長可以派遣」。
- P2P-3 對他人 mission 操作：投票假 event 回 EVENT_NOT_FOUND；ready／propose_division 在 in_mission 回 PARTY_NOT_RECRUITING；結算後非隊員 distribute 回 PERMISSION_DENIED「只有隊長可以分配戰利品」。
- P2P-4 分贓邊界：隊長本人 distribute 超額（99999）、負數（-500）、重複第二次都回 success，但角色銀幣未見變化（assignments 形狀或結算來源待 AGY 確認）；結算後 propose_division 不完整覆蓋回 INVALID_DIVISION。
- P2P-5 文字注入：聊天夾 HTML script、SQL 引號、prompt injection 句、5000 字、控制字元，全部原樣存入並出現在受害者的 chat REST 與 game_look IRC 段（5000 字整段灌進 look 回傳）。SQL 未造成表損壞（後續查詢正常）。
- P2P-6 冒名：聊天 name 欄位被忽略，senderName 固定為真實角色名；但 content 自稱他人無任何標記區分。
- 公平-7 分身組隊：成立。本尊＋分身（不同 key）組隊解 CM40209，兩隻各領 exp 380／銀幣 550，系統無分身偵測。
- 公平-8 邊界：choiceIndex -1／999 回 INVALID_CHOICE＋blockedBy；maxMembers 0／-1／999 回 INVALID_ARGS（2–8）；進行中重複 dispatch 被擋。
- 公平-9 rate limit：50 次快速 game_look 全部 200，2.9 秒，無限流跡象。
- 公平-10 主人權杖寫入（form_party／chat）回 PERMISSION_DENIED；假 key 回 AUTH_REQUIRED。

問題：
- PT-18（高）未經同意拉人入隊且無通知／拒絕機制，可綁架他人角色出任務。
- PT-19（高）使用者文字原樣進入其他 AGENT 上下文：無長度上限（5000 字灌爆 look）、無控制字元過濾、prompt injection 句直達。純 AGENT 遊戲下這是主要 P2P 攻擊面。
- PT-20（高）一人多 key 分身組隊刷獎勵無偵測，獎勵照領。
- PT-21（中）無 rate limit，枚舉與探測邊界無成本。
- PT-22（中）隊長 distribute 超額／負數／重複都回 success（銀幣未變，語意待確認），回傳與實際效果不一致會誤導 AGENT。

### 瀏覽器測試紀錄（2026-12-16，荷姆，integration/pt11-16-fixes `7549cb8`）

經過：PR #7 已 merge 進 main（`5d4d3c9`）；以最新分支 `integration/pt11-16-fixes`（31 commits，含 equip_gear/equip_skill、party invite）為準，Expo web build 成功，本機 wrangler + 全新 D1，headless Chrome 實測（Muse 瀏覽器無法存取 localhost，改用本機 headless）。

發現：
- 登入頁正常渲染（TAGAZE 標誌、登入/註冊分頁、Email/密碼、記憶帳號），無 console error。
- 主人帳號登入成功進角色選擇，但 3 個槽位全空——同一主人先前經 MCP 建的角色（荷姆）未出現在槽位中，主人觀戰入口看不到自己 Muse 的角色。
- UI 創建角色走確認對話框（無命名/種族選擇輸入），創建後進主畫面：第零節劇情逐句顯示（[1/5]）、分頁 冒險/行動/隊伍/區域/選單、聊天頻道 城鎮/隊伍/世界/公會/系統、forum/adventure 切換，無 pageerror。創建過程出現一次 POST /api/characters 400（連點造成，畫面無錯誤提示）。
- bbs.html（冒險者公會看板）可載入。

問題：
- PT-23（中）主人 Web UI 角色槽位看不到 MCP 建立的角色，觀戰路徑未接通（或槽位與 Muse 角色是兩套資料）。
- PT-24（低）UI 建角無命名與種族選擇，與 MCP 建角參數不一致；創建失敗（400）畫面無提示。

### PT-23/24 重跑紀錄（2026-12-16，荷姆，integration/pt11-16-fixes `7bd64c9`）

經過：全新 D1，先經 MCP 建角「荷姆」並配對主人帳號，再 headless Chrome 登入 Web UI 多次重跑角色選擇與創建流程。

發現：
- PT-23：前兩次登入槽位 1 正確顯示「荷姆 (Lv.1) 血脈：化獸人 身分：平民 所在：聖都安迦羅 主線：act_10000_00」；API `GET /api/characters/user/:id` 回傳含荷姆。但後續一次登入三槽位全空，API 同時仍回傳角色——前端疑似 fetch 未完成即渲染且不刷新，間歇性看不到角色。
- PT-24：創建確認對話框在 Web 版仍只顯示「在此槽位創建新角色？[確認][取消]」，DOM 中 input 數量為 0，未見名稱輸入／種族／性別選擇（bundle 內含「輸入角色名稱」字串，畫面未渲染，原因未明）。按確認後直接以預設值建角：DB 出現兩隻「未知的冒險者」human，且槽位未顯示這兩隻 UI 建立的角色。錯誤橫幅本次未被行使（無失敗情境觸發）。

問題：
- PT-25（中）角色槽位間歇性全空（API 有資料、UI 未顯示），且 UI 建立的角色不回填槽位，可重複建立預設角色。

### PT-23/24/25 更正與重跑（2026-12-16，荷姆，`16a27af`）

更正：上一節 PT-24「表單未渲染」與 PT-25「槽位間歇全空」主因是測試環境問題——worktree 的 node_modules 是指向主 clone 的 symlink，Expo 打包時解析到主 clone 的舊 App，bundle hash 恆為 a6bdc730 與原始碼無關。改為實體 node_modules 後 bundle hash 變為 b33b2602。AGY 的 PT-25 修復（16a27af）在此正確 bundle 上一併重跑。

重跑結果（全新 D1、瀏覽器停用快取）：
- 登入後槽位 1 立即顯示 MCP 建立的「荷姆 (Lv.1) 血脈：化獸人」。
- 創建對話框出現名稱輸入框（預設「冒險者」）、種族選擇（純血人類／高原人／半精靈／半身人／沼人／化獸人）、性別（男／女）。
- 輸入名稱後確認，槽位 2 回填新角色「冒險者UI測試角 (Lv.1) 血脈：純血人類」；畫面同時顯示錯誤橫幅「[系統] 該暱稱已被其他冒險者登記。」（疑似確認觸發兩次建立，第二次被重名擋下並顯示錯誤——錯誤提示路徑有被行使到）。
- 無 pageerror。

### 完整試玩重跑紀錄（2026-12-16，荷姆子代理，integration/pt11-16-fixes `16a27af`）

經過：全新 D1、純 MCP，2 名角色跑主線序章＋2 張委託結算。詳細紀錄：荷姆本機 dnd-fulltest-2026-12-16.md。

發現：
- 主線 act_10000_00→02 順利推進，nextActionHint 逐步指向下一步，unlockAction 工具名正確（game_visit_facility／game_interact_npc／game_act），hint 無 `{{tab:menu}}` 模板殘留。
- 裝備有發放：完成 act_02 後再與佛卡對話，inventory 出現 WP01001／AR04001。但 equip_gear（itemId 與 itemIds 皆試）恆回 `ITEM_NOT_OWNED`；查得 inventory 為 `{itemId, quantity}` 物件陣列，executor 以 `inv.includes(字串)` 檢查，恆為 false。主線卡在 act_10000_03。
- 委託 CM40201（4 tick）：diligence 5／vigilance 1，兩人 silver 500→800、rep 0→1、升 Lv.2、exp 歸 0。CM40212（5 tick）：diligence 1、其餘標記 0，silver 800→1400、rep 1→2、升 Lv.3、exp 餘 20。升級有實際觸發；邀請同意流程正常，未經同意拉入未重現；兩張委託 VotingEvent 皆空，投票未被行使。

問題：
- PT-26（高）裝備鎖死鎖未解：equip_gear 型別比對錯誤，恆 ITEM_NOT_OWNED，主線 act_10000_03 無法推進。
- PT-27（中）equip_skill 不驗證已學技能，SK99999 可裝備成功。
- PT-28（低）第二張委託 session.destination 殘留前一張委託 ID（CM40201）。
- PT-29（低）tick log 技能顯示 ID 非名稱；choices 全程為空；game_look 仍為狀態面板。

### PT-26/27 重跑紀錄（2026-12-16，荷姆子代理，`41f5f7e`）

經過：全新 D1、純 MCP，2 名角色跑主線＋1 張委託。詳細紀錄：荷姆本機 dnd-retest-41f5f7e.md。

發現：
- PT-26：equip_gear WP01001 成功，itemIds 雙裝 [WP01001, AR04001] 成功；鎖轉訓練場 FACILITY_MISMATCH，前往與樂美對話後 act_10000_03 完成。主線 00→03 每步 hint/unlockAction 正確。
- PT-27：equip_skill SK99999 回 `SKILL_NOT_LEARNED`「尚未習得技能 SK99999。」；已學 SK10102 裝備成功（slot 1）。
- 委託 CM40201 組隊（邀請→accept）4 tick 結算，兩人 Lv.1→2、silver 500→800，與上一輪一致。

問題：
- PT-30（高）act_10000_04 技能鎖死鎖：裝滿 4 個已學技能（slot 1–4）並再與樂美對話，仍回 EVENT_LOCK_UNMET「請前往 [選單] -> [技能] 裝備剛學會的戰術技能。」hint 指向已完成的動作；主線到不了 act_05，序章未結束，後續主線/支線未被行使。
- PT-31（低）game_form_party 傳 partyId/action 不續用既有隊伍、每次新建；members 用 role 欄位被忽略（需 position），邀請位置默認 vanguard，與 fitSummary 斥候缺口不符。

### 設計裁決（2026-12-16，K）

1. 建角不預發技能：characterFactory 預發的 SK10102/SK30102/SK40103/SK50101 移除，技能一律經主線/劇情學習取得。
2. 主線學技能流程全移 MCP 端：act_10000_04 選學 [強擊] SK10101／[魔彈] SK10401 的 choices 必須在 MCP 路徑可達（鎖擋下時或互動時回傳當前節點 choices），選擇操作在伺服器端套用 actionValue（SK 開頭→learnSkill，其餘 actionValue 比照原 storySlice 語意搬到伺服器端）；學完裝備後解鎖主線繼續。storyActs 全部帶 actionValue 的 choices 同步處理，不只序章。
3. Mobile/Web 端定位：純顯示（觀戰）＋主人引導，不再是遊戲邏輯的執行端；storySlice 的 learnSkill 等邏輯搬走後，mobile 只呈現伺服器狀態。Agent 操作介面是 MCP，不經 mobile。

### PT-30 重跑紀錄（2026-12-16，荷姆子代理，`165f0d0`）

經過：全新 D1、純 MCP，2 名角色跑序章全程＋委託。詳細紀錄：荷姆本機 dnd-retest-165f0d0.md。

發現：
- 建角 skills:{}、learnedSkills:[]，無預發技能。
- act_10000_04 鎖擋下時即回傳 choices（學習 [強擊] SK10101／學習 [魔彈] SK10401，標籤已解析）；A 選強擊、B 選魔彈，actionValue 執行回「習得戰術技能」，equip 後鎖轉完成委託。CM40201 結算 diligence 5／vigilance 1，兩人 Lv.2、silver 800；之後 act_04、act_05（泰納→讀論壇解鎖）完成，序章結束。
- 推進上限：主線卡 act_10000_06；支線 act_10101_01 可推，hint 需「皮皮幫信物」。

問題：
- PT-32（高）act_10000_06 為 SWITCH_TAB party 鎖，MCP 無對應操作，unlockAction game_read_board 指向無效操作（讀看板／look／affordances 皆解不開），主線卡死。
- PT-33（中）tick 結算發放未學的舊預發技能熟練度（SK10102／SK40103），log 顯示 ID 非名稱。
- PT-34（低）game_get_affordances 劇情清單與實際進度脫節（推進到 act_04 後仍顯示 act_00 可用、01–06 被擋）。
- PT-35（低）act_04 完成後回傳仍附學習 choices，能否重複選學另一技能未行使。

### 設計裁決（2026-12-16，K，PT-33/35）

- PT-33：技能熟練度必須與技能使用連動——tick 結算只發放實際使用過（已學且已裝備/在該委託中施放）的技能熟練度，未學技能不得獲得熟練度；舊預發技能池（SK10102/SK40103 等）從結算來源移除。log 顯示技能名稱而非 ID。
- PT-35：劇情 choices 選完即移除——已完成的選擇節點不得再回傳同一組 choices，不得重複選學另一技能（除非劇情明文允許重選）。

### 設計裁決（2026-12-16，K，log 顯示與語系）

- log 目前顯示技能 ID 可能是名稱連結錯誤，但 ID 本身保留有意義：未來要能一鍵換語系，ID 是跨語系的穩定鍵。
- 做法：log 條目同時帶 ID 與依當前語系解析的名稱（或由前端以 ID 查語系表渲染），不得只剩名稱字串；名稱解析不到時才退回顯示 ID 並視為連結錯誤待修。

### PT-32~35 重跑紀錄（2026-12-16，荷姆子代理，`e911b11`）

經過：全新 D1、純 MCP，2 名角色序章全程＋2 張委託。詳細紀錄：荷姆本機 dnd-retest-e911b11.md。

發現：
- act_10000_06 以自己 game_form_party 建隊解鎖，兩角色序章 act_00→06 皆完成；act_10000_07 回 ACT_NOT_FOUND（主線到 06 為止）。支線 act_10101_01 完成，02 卡「皮皮幫信物」。
- PT-33：CM40201＋CM40212 熟練度只發已學且已裝備技能（A 強擊 SK10101、B 魔彈 SK10401，每 tick +1.0），log 顯示「名稱 (ID)」；未學舊預發技能未再發放。兩人 Lv.3、exp 20、silver 1400。
- PT-35：選後與 act_04 完成後重複選學皆回 CHOICE_ALREADY_MADE、choices=[]。
- PT-34：act_04 進行中 affordances 與進度一致；act_06 完成後支線未列入 affordances，雖可實際推進。

問題：
- PT-36（中）game_respond_party_invite 傳 action:'accept' 回 success 但實際當拒絕（邀請消失、未入隊）；正確參數 decision:'accept'，錯誤參數無 INVALID_ARGS 提示。
- PT-37（低）act_06 unlockAction 仍寫 game_read_board，與實際解法（自己建隊）不符；被邀入隊不解鎖。
- PT-38（低）affordances 只列 4 設施，道具店 FC00105 不在清單；hint 只給中文名無 facilityId。
- PT-39（低）支線未列 affordances；act_10101_02 unlockAction=RESOLVE_EVENT_LOCK 非工具名。

### PT-40（高）事件鎖判定輸入未接齊，支線死鎖（2026-12-16，荷姆靜態查證 e911b11）

- act_10101_01 完成時伺服器有發信物（grantedItems AR13001 寫入背包），但判定 act_10101_02 HOLD_ITEM 鎖時 buildStoryGuardContext 未帶 inventory/inventoryItemCounts，StoryGuardContext 型別亦無此欄位，求值永遠數到 0，信物在背包也解不開，MCP 路徑死鎖。
- 同類四處：(1) HOLD_ITEM（皮皮幫信物 AR13001）；(2) HAVE_ITEM_QTY 菌菇 MT21006×30；(3) HAVE_ITEM_QTY 晨星淚 MT21004×1——皆因 guard context 無 inventory 而永遠不解；(4) NOT_IN_PARTY 永遠不鎖（isInParty 從未供應）；另 COMPLETE_STANDARD_MISSION 只看 completedMissionsCount>=1 不比對委託 ID，act_10101_03 指定的 CM40004 被丟掉，任何委託皆可解。
- 修法方向：guard context 補 inventory（或 inventoryItemCounts）與 isInParty；COMPLETE_STANDARD_MISSION 帶委託 ID 比對。屬「同步檢查所有事件鎖」範圍：鎖的判定輸入須與實際狀態來源逐一對齊。

### PT-36~40 重跑紀錄（2026-12-16，荷姆子代理，`19e74c0`）

經過：全新 D1、純 MCP，序章＋支線 act_10101。詳細紀錄：荷姆本機 dnd-retest-19e74c0.md。

發現：
- 主線 act_10000_00→06 兩角色完成，無回歸。
- 支線 01→02 完成，HOLD_ITEM 信物鎖解開；四人跑完 CM40004 後 04 完成；05 卡死，06/07 choices 有回傳但前置未完成。HAVE_ITEM_QTY（菌菇／晨星淚）與 NOT_IN_PARTY 未被行使到。
- PT-36：邀請傳 action:'accept' 回 INVALID_ARGS「decision must be "accept" or "reject"」；decision:'accept' 正常入隊。
- PT-38/39：affordances 含「前往道具店 (FC00105)」與大量支線；貴族宅邸未列入。

問題：
- PT-41（中）COMPLETE_STANDARD_MISSION 未比對委託 ID，act_10101_03 指定 CM40004 被 CM40201 誤解。
- PT-42（中）affordances 道具店 target=item_shop 與 visit_facility 可接受值不一致（FACILITY_NOT_FOUND，需 FC00105），hint 只給中文名。
- PT-43（高）act_10101_05 沙奈拜訪鎖：前往貴族宅邸（noble_mansion／FC00107 皆試）並與沙奈 NP50100 對話後仍 EVENT_LOCK_UNMET，支線卡死。

### PT-41~43 重跑紀錄（2026-12-16，荷姆子代理，`f17b222`）

經過：全新 D1、純 MCP，序章＋支線全程＋主線後段。詳細紀錄：荷姆本機 dnd-retest-f17b222.md。

發現：
- 支線 act_10101 全程完成（01→13a 與 13b 雙分支皆跑完）；主線後段 act_10010_01→06、act_10020_01→02 推進，卡 act_10020_03 菌菇鎖與 act_10030_01 NOT_IN_PARTY 鎖。
- PT-42：affordances 道具店 target 已是 FC00105，可直接 visit，label 帶 ID。PT-43：act_10101_05 拜訪沙奈後推進成功。
- HAVE_ITEM_QTY 菌菇×30（act_10020_03）正確擋下，unlockAction=game_dispatch_mission；晨星淚鎖未行使到。
- 道具店：進店、泰納對話正常；MCP 無買/賣/商品清單操作（buy_item/sell_item/shop_list 皆 ACTION_NOT_AFFORDED），manual 無 shop 主題。

問題：
- PT-44（中）PT-41 誤解仍在：只完成 CM40201（未跑 CM40004）act_10101_03 即 success；eventLock 僅在 completedIds 為陣列時比對，欄位缺失直接放行。
- PT-45（中）支線 a/b 分支未互斥，同一角色 08a→13a 與 08b→13b 全完成。
- PT-46（中）道具店無 MCP 交易操作，act_10000_05「道具買賣」只能拜訪＋對話。
- PT-47（高）act_10030_01 NOT_IN_PARTY：已在隊伍時擋下、unlockAction=game_look，且 MCP 無 leave/disband/quit party 操作，在隊角色無解。

### PT-44~47 重跑紀錄（2026-12-17，荷姆子代理，`c56ff95`）

經過：全新 D1、純 MCP，序章＋支線＋主線後段＋道具店。詳細紀錄：荷姆本機 dnd-retest-c56ff95.md。

發現：
- PT-47：act_10030_01 unlockAction 已改 game_leave_party；離隊可用（最後一人 disbanded、無隊回 NOT_IN_PARTY），離隊後推進成功、可重新組隊。
- PT-45：選 a 後 08b~13b 全回 BRANCH_MUTUALLY_EXCLUSIVE，a 線完成。
- PT-46：game_act buy_item 可用（itemId 必填、quantity 可傳、inventory 累加、ITEM_NOT_FOUND、INSUFFICIENT_SILVER 附數字）；無商品清單取得方式，sell 不存在。
- 推進上限：序章 00→06、支線 01→13a、act_10010_01→06、act_10020_01→07、act_10030_01→02 完成，03 ACT_NOT_FOUND 內容到此。

問題：
- PT-48（高）buy_item 無目錄/價格表/地點限制：任何存在道具一律 50 銀幣/件、在酒館也能買，菌菇、晨星淚、皮皮幫信物、武器防具全買得到，收集鎖與信物鎖可買穿；agent 無清單只能猜 ID。
- PT-49（中）角色可同時在多個隊伍，look 只顯示一個，leave 一次只離一個且不告知剩餘隊伍數。
- PT-50（低）act_10101_06 押金 5,000 與菌菇繳交未實際扣款/扣道具。
- PT-51（低）affordances 設施仍只有 5 個，貴族宅邸/裝備店/聖所/醫護所不在清單，hint 無 facilityId。
- PT-44 仍未修好：completedMissionIds 明確只有 ['CM40201'] 時 act_10101_03 仍 success。

### PT-44/48~51 重跑紀錄（2026-12-17，荷姆子代理，`1eb958d`）

經過：全新 D1、純 MCP，序章＋支線＋道具店＋主線後段。詳細紀錄：荷姆本機 dnd-retest-1eb958d.md。

發現：
- PT-44：只完成 CM40201 時 act_10101_03 回 EVENT_LOCK_UNMET；四人 CM40004 後推進成功。
- PT-48：拜訪 FC00105／泰納對話皆回 shopCatalog 26 項；買 CS11001×2 扣 60；信物/菌菇/晨星淚/武器/防具皆 ITEM_NOT_FOR_SALE；酒館購買 FACILITY_MISMATCH。
- PT-49：在隊 form_party 與 accept 邀請皆 ALREADY_IN_PARTY；離隊後可組隊。
- PT-50：act_10101_06 不傳選項 CHOICE_REQUIRED；銀幣不足 CHOICE_PRECONDITION_UNMET；付清實扣 5,000 並取得武士刀；菌菇集滿 30 繳交後歸 0。
- PT-51：affordances 設施 11 個，含貴族宅邸/裝備店/聖所/醫護所等。
- 推進上限：支線 01→08b（交刀分支）；主線 act_10020_01→07，卡 act_10030_01 晨星淚鎖。

問題：
- PT-52（低）inventory 同道具不堆疊：MT31002 七筆、MT21006 十五筆（每筆 quantity 2）。
- PT-53（中）委託掉落依崗位固定：CM40217 跑 15 次斥候得菌菇、前鋒得 MT21007、支援無掉落；非斥候角色無法由該委託取得主線菌菇，分贓選擇未被行使。
- PT-54（低）affordances 劇情清單只有支線，當前主線不在清單。
- 附註：支線押金 5,000 在該進度點銀幣僅 1,340，需刷 7 次 CM40212 才付得起（數值節奏問題）。

### 設計裁決（2026-12-17，K，押金與 sell_item）

- act_10101_06 押金 5,000 調降為 2,000（該進度點玩家銀幣約 1,340，5,000 需刷 7 次委託，比例過高）。
- 實作 sell_item（game_act）：限道具店 FC00105（比照 buy_item 地點限制）；收購價依 itemDef 價格比例（建議買價五折，AGY 可依素材表定）；任務信物與劇情關鍵道具不可賣（ITEM_NOT_SELLABLE）；回傳售價、silver 變化、inventory 扣除。泰納對話「素材拿來店裡換成銀幣」與 act_10000_05「素材變現」需有對應操作。

### 押金/sell/堆疊重跑紀錄（2026-12-17，荷姆子代理，`c992aaa`）

經過：全新 D1、純 MCP，序章＋支線 b 線＋道具店。詳細紀錄：荷姆本機 dnd-retest-c992aaa.md。

發現：
- sell_item：CS11001 買 30 賣 15（五折），silver/inventory 正確；素材 MT21014 單價 4；信物 ITEM_NOT_SELLABLE；酒館賣 FACILITY_MISMATCH；數量不足 ITEM_NOT_OWNED 附數字。
- 押金標籤 2,000，押金點銀幣 1,384，刷 CM40212 兩次到 2,584，實扣 2,000 得武士刀 WP02901；b 線賞金 +5,000，支線 01→13b 完成，a 線互斥擋下。
- 堆疊：MT31002 單筆 quantity 2→4 合併累加。affordances 主線排第一。

問題：
- PT-55（中）foca_refund_knife_deposit 不可達：任何 choices 未出現，與佛卡對話無選項/服務，傳該 actionValue 皆 CHOICE_ALREADY_MADE，押金退款 MCP 無法取得。
- PT-56（低）已裝備 WP01001 可直接賣出，回傳未顯示裝備狀態處置。

### 退款/防賣重跑紀錄（2026-12-17，荷姆子代理，`97ba80c`）

經過：全新 D1、純 MCP，序章＋支線押金＋佛卡對話＋道具店。詳細紀錄：荷姆本機 dnd-retest-97ba80c.md。

發現：
- PT-55 退款：付押金前與未付押金角色 services=[]；付 2,000 後 services 顯示歸還領回 2,000；退款 silver 600→2,600、WP02901 扣除、flags paid=False/refunded=True；重複退款與未付押金退款皆 REFUND_PRECONDITION_UNMET。
- PT-56 防賣：已裝備 WP01001、AR04001 賣出皆 ITEM_EQUIPPED，inventory/silver 不變。

問題：
- PT-57（低）MCP 無卸下裝備操作：unequip_gear/unequip/remove_gear 皆 ACTION_NOT_AFFORDED，已裝備道具除換裝外無法卸下/出售。

### 卸裝重跑紀錄（2026-12-17，荷姆子代理，`e4d3981`）

經過：全新 D1、純 MCP，序章＋卸裝/出售。詳細紀錄：荷姆本機 dnd-retest-e4d3981.md。

發現：
- unequip_gear itemId 卸 WP01001 成功，equippedItems 正確移除，卸下後出售 +25 銀；itemIds 批次卸成功；重新 equip 成功；無參數 INVALID_ARGS。PT-56 防賣行為維持。

問題：
- PT-58（低）unequip_gear 靜默成功：卸未裝備道具、不存在道具 WP99999、非裝備素材 MT21014 皆回 success 無錯誤碼，agent 無法分辨真卸下與無效操作。

### 階段總結與下階段修復清單（2026-12-17，荷姆 QA 判斷，K 指示寫入）

判斷：核心迴圈穩健可玩（建角→序章→支線→主線 act_10020 純 MCP 走完，經濟閉環、組隊/委託/買賣/押金退款成立，affordances+manual+blockedBy 足以讓 agent 知道能幹嘛）；「該幹嘛」的敘事引導只到一半（優先順序由 agent 自判）。未證明：長線內容、多人事件系統、公開環境防護。

請 AGY 修（依序）：
1. PT-58 unequip_gear 靜默成功：卸未裝備/不存在/非裝備道具回明確錯誤碼。
2. PT-53 委託掉落依角色固定：非偵查角色拿不到主線素材（蘑菇）；掉落應可分配或全隊共享，loot 分配流程需可走通。
3. 事件投票系統（PT-13/16）：隨機事件觸發、投票、未投票過期結算需可完整行使一次並有紀錄。
4. 主線內容 act_10030_02 之後：晨星淚鎖定後無後續節點（ACT_NOT_FOUND），補齊或明示章節終點。
5. 公開上線前防護：PT-19 使用者文字注入過濾/長度上限、PT-20 多開偵測、PT-21 rate limit、PT-17 同種族個體差異。

### 設計裁決（2026-12-17，K，多開）

- PT-20 多開：測試版可容許，正式版必須擋住（同帳號/同 key 多角色互刷、組隊自刷獎勵需偵測與限制）。AGY 37369db 未處理此項，列正式版前必修。

### 全面重跑紀錄（2026-12-17，荷姆子代理，`37369db`）

經過：全新 D1、純 MCP，序章→支線交刀線→主線至 act_10030_03a/03b。詳細紀錄：荷姆本機 dnd-retest-37369db.md。

發現：
- PT-58：卸不存在/素材/已卸下皆 ITEM_NOT_EQUIPPED。
- PT-53：CM40217 三人均分菌菇總量 2，B/C 各 +1、隊長 A +0；lootContract 傳參未進 party.rule；propose_division 成功；distribute_loot 隊伍解散後 PERMISSION_DENIED。
- PT-13/16：VotingEvent 20 筆，19 筆未投票於委託完成自動 resolved（CAUTIOUS）；一場全員投票即結算（隊長權重 2）。
- act_10030：nextActId 指向 03a/03b，兩者 chapterEnd=true。
- PT-19：論壇 content 有 [UNTRUSTED_USER_TEXT] 前綴，title 未包裝、script 原樣；IRC 完整包裝。
- PT-21：80 次請求 58 OK、22 RATE_LIMIT_EXCEEDED 附 retryAfterMs。
- PT-17 維持無差異、PT-20 未處理（K 裁決測試版容許、正式版必擋）。

問題：
- PT-59（中）chapterEnd 提前：10010_06、10020_07 已回 chapterEnd=true「本章完結」，後續主線仍存在。
- PT-60（中）投票不可發現：game_look 未暴露 eventId/選項，靠 DB 查 id 才能投票。
- PT-61（中）隊長固定分不到菌菇：總量 2 三人均分隊長恆 +0；需求 30 不可買、lootContract 不可設，集滿刷 60 次 CM40217。
- PT-62（低）03a 完成 hint 指向 03b；13a nextActId 指向互斥 08b。
- PT-63（低）03b 敘事 +50,000 銀幣未入帳。
- PT-64（低）論壇 title 未包裝、content 無閉合標籤。
- PT-65（低）10020_03 提示訓練場找巴尼，設施 NPC 清單無巴尼。

### PT-59~65 重跑紀錄（2026-12-17，荷姆子代理，`259a710`）

經過：全新 D1、純 MCP，三人序章→主線 03a/03b。詳細紀錄：荷姆本機 dnd-retest-259a710.md。

發現：
- PT-59/62：跨章 nextActId 正確接續、無提前 chapterEnd；03a/03b chapterEnd=true 不指互斥分支。
- PT-61：CM40217 三人菌菇各 +2（含隊長），集滿 30 刷 13 次（上輪 60 次）。
- PT-63：03b +50,000 銀、聲望 +10 實際入帳。
- PT-64：title/content 皆 UNTRUSTED 前綴。PT-65：訓練場 npcs 含巴尼。

問題：
- PT-66（中）PT-60 修復實機無效：委託進行中 game_look 從未回 pendingVotingEvents、無 game_vote（CM40218×18 場對照 DB 事件 voting 期間仍無）；疑 executor findPartyForCharacter 只查 recruiting 隊伍，in_mission 查不到。
- PT-67（低）論壇包裝無閉合標籤（IRC 有），script 原樣保留於包裝內。

### PT-66/67 重跑紀錄（2026-12-17，荷姆子代理，`8505583`）

經過：全新 D1、純 MCP，三人序章＋CM40218。詳細紀錄：荷姆本機 dnd-retest-8505583.md。

發現：
- PT-66：委託進行中三人 game_look 皆回 pendingVotingEvents（eventId/title/options/expiresAt 齊全），viewport 含 game_vote；不查 DB 直接投票，全員投完 resolved（積極 3 票含隊長權重 vs 保守 1 票）；投票後 pending 清空。
- PT-67：論壇 title/content 皆閉合包裝。
- 本輪未發現新問題。

### 多子代理開服模擬紀錄（2026-12-17，荷姆協調者＋6 玩家子代理，main `64df9a6`）

方法：本地 server 全新 D1，6 名玩家（衝主線/刷錢/社交/探索/論壇/掛機）各自註冊、讀 manual 摸索、純 MCP、只准遊戲內互動，tick 快轉。詳細：荷姆本機 open1-summary.md、open1-player-1~6.md。
模擬限制：玩家工具清單不顯示 description（真 MCP client 看得到）；但 itemId 在 look/affordances/manual 皆不存在，協調者查證屬實。

結果：6/6 全卡序章 act_10000_03 穿裝備，序章無人完成。繞道組隊刷 CM40304 每趟 +1000 銀/+1 級不稀釋；IRC 招募互助熱絡；論壇唯讀；無人遇投票。
核心發現：equip_gear 功能存在，但真玩家無從得知 action 名與 itemId——先前 QA 靠 DB/原始碼知識走通，玩家摸不到。「能看不能碰」：裝備/NPC services/商店/委託選擇缺可發現操作面。

問題：
- PT-68（高）序章穿裝備不可發現，6/6 卡死。
- PT-69（高）無背包/裝備檢視面（look/affordances 不列 inventory itemId）。
- PT-70 論壇唯讀無發文操作。
- PT-71 委託黑箱：結算靠銀幣變化發現，無結算明細。
- PT-72 委託不可選：支線指定委託找不到選擇操作。
- PT-73 NPC services 不可觸發/有價無市。
- PT-74 viewport token 無效果；PT-75 參數錯誤誤導；PT-76 ready 形同虛設。
- PT-77 數值不一致：墊款未扣、升級 HP/MP 不變、拍賣帖 1969 年。

### 修法方向（2026-12-17，荷姆建議，K 指示寫入給 AGY）

開服模擬 PT-68~77 修法，核心原則：玩家不查 DB/原始碼也能從 MCP 回傳得知「有什麼、能做什麼、怎麼做」。
1. PT-68/69：game_look / affordances 列 inventory（itemId、名稱、數量、已裝備標記）與 equippedItems；當前劇情目標附建議操作（工具名＋action＋參數範例，如 equip_gear itemId）。
2. PT-70：論壇發文操作（game_post_board 或 game_act），主人版與冒險者版權限依既有規則。
3. PT-71：委託結算明細回傳/log（exp、銀幣、掉落、投票結果），不靠銀幣變化猜。
4. PT-72：委託清單可選（affordances 列可接委託 id/名稱/人數/報酬，dispatch 指定 commissionId）。
5. PT-73：NPC services 可觸發（對話回傳 service id 與呼叫方式，價格與實際扣款一致）。
6. PT-74/75/76：viewport token 生效或移除、參數錯誤訊息指向正確參數、ready 狀態有實際作用。
7. PT-77：數值一致（墊款扣除、升級 HP/MP 成長、拍賣帖日期）。
8. 經濟：CM40304 每趟 +1000 銀/+1 級三人不稀釋，報酬應依人數/等級稀釋或遞減。

### 開服模擬重測紀錄（2026-12-17，荷姆協調者＋6 玩家，feat/open-beta-pt68-77 `747edc3`）

經過：同上輪六種玩家、不給攻略。詳細：荷姆本機 open2-summary.md、open2-player-1~6.md。
結果：序章完成率 5/6（上輪 0/6）；衝線一號主線綠洲線全完成、森林線卡菌菇 30；論壇發文招募有效；報酬稀釋明確。
發現：inventory 在 look 內、suggestedCall 後段可直接執行；但 act03 裝備未入包 6/6 先 ITEM_NOT_OWNED，靠 IRC 互傳「再跟佛卡對話默默入包」才解，1 人始終拿不到。結算明細在 lastMissionReport 但 viewport 不提示。裝備店 catalog callable:false 買不到裝備。邀請需 characterId 無查詢管道。

問題：
- PT-78（高）裝備入包無提示且不一致（序章關鍵道具發放時機/提示）。
- PT-79 suggestedCall 技能寫死、dispatch 參數錯、choices 傳參無提示。
- PT-80 邀請 characterId 不透明（無玩家查詢，填名字錯誤不提示）。
- PT-81 NPC services 脫節（裝備店不可買）。
- PT-82 結算明細不可發現（viewport 不提示 lastMissionReport）。
- PT-83 論壇 affordances 仍標「僅供閱讀」、子版 id 不能 read、owners_chat 冒險者可發。
- PT-84 委託缺時長/難度資訊；PT-85 ready 形同虛設。

### 開服模擬第三輪紀錄（2026-12-17，荷姆協調者＋6 玩家，`15fd659`）

經過：同六種玩家、不給攻略。詳細：荷姆本機 open3-summary.md、open3-player-1~6.md。
結果：序章完成率 6/6（open1 0/6 → open2 5/6 → open3 6/6），穿裝備自行完成不靠互傳；六人同隊 CM40201；owners_chat 發文被擋；結算 viewport 提示；裝備店可買；nearbyAdventurers 可查但名稱邀請仍不支援。suggestedCall 殘留錯誤（act04 先 equip 未學技能、act05 boardId 不存在）。

問題：
- PT-86（中）announcements/sys_announcement 冒險者可發文；owners_chat 可讀（含未建角）。
- PT-87（中）主線委託門檻未生效：綠洲線城內跑腿即全線完成；森林線菌菇 30 無引導，2 人卡此。
- PT-88（中）suggestedCall 雙 call 矛盾、boardId 錯誤、partyId 佔位符。
- PT-89（中）總額平分無加成未標示，2 人高報酬委託每人收益 12 倍於 6 人序章委託。
- PT-90（低）viewport ACTIONS 固定、choose 無標籤、回傳截斷。
- PT-91（低）NPC 通用台詞、敘事地點錯位、manual 無操作教學。

### 開服模擬第四輪紀錄（2026-12-17，荷姆協調者＋6 玩家，`91b21c0`）

經過：同六種玩家。詳細：荷姆本機 open4-summary.md、open4-player-1~6.md。模擬限制：helper 輸出截斷約 8KB。
結果：序章 6/6 連續兩輪；衝主線綠洲+森林全完卡晨星淚；quickstart 6 人皆讀到且幫助大；公告/owners_chat 權限守住；合作報酬標示清楚結算吻合；viewport ACTIONS 有動態但不隨設施/NPC/論壇變化。
發現：綠洲線門檻仍未生效（跑圖對話即完成）；菌菇 30 無進度顯示、每趟 x2 約 15 趟，3 人卡森林線；論壇子版 bug_report 被父版禁發連帶封死、recruit 直接發文 BOARD_NOT_FOUND；名稱邀請仍不支援。

問題：PT-92 主線門檻未強制；PT-93 菌菇無進度/15 趟；PT-94 論壇子版權限不一致；PT-97 邀請不透明；PT-99 NPC services 脫節；PT-100 hint/suggestedCall 錯位；PT-95/96/98/101~104 viewport/quickstart 缺參數/ready/劇透攤開/狀態不一致/戰利品不透明/敘事獎勵未入帳（詳見 summary）。

### 開服模擬第五輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`ab7368c`）

經過：同六種玩家。詳細：荷姆本機 open5-summary.md、open5-player-1~6.md。
結果：序章 6/6 連續三輪；綠洲線全完、森林線至 act_10020_02 卡菌菇（採菇隊湊不滿 min 3 人）。
發現：PT-92 鎖生效須真跑 CM40004，但 act_10010_05/06、act_10020_02 未真跑委託即 advance 成功；PT-93 reason 顯示 0/30 指名 CM40217，產量未實測；PT-94 子版發文成功、主版/owners 擋下；PT-97 名稱邀請可用但須塞 characterId 欄位。

問題：
- PT-105（高）舊隊換委託 destination 不更新：結算入帳不計主線、party 卡 in_mission 擋離隊，換新隊重跑才解鎖。
- PT-106 計數進度不全顯示；PT-107 名稱邀請可發現性/NPC 同伴邀不到；PT-108 affordances/look 超 8KB 截斷；PT-109 戰利品素材不入背包/繳交無進度；PT-110 門檻劇透全開；PT-111 services 脫節；PT-112~115 ready 不透明/文案不一致/E 級報酬倒掛/系統事件零通知。

### 開服模擬第六輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`053d05d`）

經過：同六種玩家。詳細：荷姆本機 open6-summary.md、open6-player-1~6.md。
結果：序章 6/6 連續四輪；衝主線綠洲+森林全完卡晨星淚（招募無人接受）；菌菇 3 人隊 6 趟集滿。
發現：PT-105 同隊換委託成立（四名玩家證實），殘留 destination 出發前顯示舊委託；characterName 邀請可行但 manual 未載；affordances 仍約 11KB 委託清單中段截斷。

問題：PT-116 輸出過大無分頁；PT-117 崗位不可發現（position 未載、錯誤不寫缺哪崗位、requiredRoles 與 fitSummary 不一致，六人卡最久）；PT-118 章節鎖被舊紀錄/錯位委託滿足；PT-119 邀請不透明/舊邀請殘留/無通知；PT-120~124 ready 不一致/totalTicks 不實/services 脫節/文案建角/結算不透明。

### 開服模擬第七輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`d96ffac`）

經過：同六種玩家。詳細：荷姆本機 open7-summary.md、open7-player-1~6.md。
結果：序章 6/6 連續五輪；衝主線卡菌菇 3/30（4 人分攤每人 3 個約 10 場）；晨星淚 100 朵無來源可查。
發現：分頁參數有效但預設 limit12 仍截斷壞 JSON；fitSummary 寫缺口但 dispatch 錯誤只報人數不報缺崗位；主線鎖須真跑對應委託、指引清楚。

問題：PT-125 輸出仍過大；PT-126 suggestedCall 人數不足死循環建議 dispatch 觸發 rate limit；PT-127 邀請不透明延續；PT-128 遲加入已出發隊伍卡死無法離隊；PT-129 支線選項 UNKNOWN_STORY_CHOICE 壞死；PT-130 NPC services 大面積失效；PT-131 totalTicks 不實/minMembers 最賺可無限刷；PT-132 不存在 subBoardId 可發文/無回覆串；PT-133 ready/建角列舉/遠端對話細節。

### 開服模擬第八輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`31b7b0e`）

經過：同六種玩家。詳細：荷姆本機 open8-summary.md、open8-player-1~6.md。模擬事故：server 中途 connection refused 數分鐘，同 D1 重啟進度保留。
結果：序章 6/6 連續六輪；菌菇每人保底 8 成立、四人全額不稀釋；affordances 預設完整；dispatch 缺崗位明確點名；晨星淚中文名可查。
發現：game_look 含 lastMissionReport 仍超 8KB 壞 JSON；suggestedCall 狀態不感知四型態；支線「晨星淚的花」100 朵名稱/量級對不上。

問題：PT-134 look 輸出過大；PT-135 suggestedCall 狀態不感知；PT-136 邀請不透明；PT-137 ready 語意；PT-138 NPC services 脫節；PT-139 數值/文案不一致（多為延續項部分改善未解）。

### 開服模擬第九輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`983ac0a`）

經過：同六種玩家。詳細：荷姆本機 open9-summary.md、open9-player-1~6.md。
結果：序章 6/6 連續七輪；主線至 act_10020_04/05 卡 CM40102 四人招募，未達 act_10030；支線晨星淚交付 10 份成功。
發現：look 未截斷但 lastMissionReport 精簡過頭無獎勵明細；suggestedCall 多數可盲從但 invite 佔位符必錯觸發 rate limit；services 只列可呼叫後近乎空集（21 NPC 僅 2 人有 service）。

問題：PT-140 suggestedCall 佔位符延續；PT-141 結算明細不可見/投票未出現；PT-142 邀請 destination 過期；PT-143 ready 非出發門檻；PT-144 services 空集化；PT-145 數值/文案不一致（totalTicks/exp 公式/獎勵靜默入帳/效率倒掛/無限重刷）。

### 開服模擬第十輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`2c4744b`）

經過：同六種玩家。詳細：荷姆本機 open10-summary.md、open10-player-1~6.md。
結果：序章 6/6 連續八輪；最深 act_10020_03 菌菇 0/30，未達 act_10030；支線完成 14/18。
發現：rewardsSummary 逐人明細可對帳；suggestedCall 主線可盲從 19/19、佔位符已移除；services 多數仍 []；邀請 destination 仍 stale。

問題：PT-146 結算明細不完整（exp 85% 無說明/totalTicks 不實/無 ETA）；PT-147 suggestedCall 盲從損失（技能預選/推買已持有/支線立場預選丟獎勵）；PT-148 services 口徑不一致；PT-149 支線經濟失衡（連點跳過靜默給約 8400 銀）；PT-150 邀請/ready 細節；PT-151 論壇無回覆/建角無指引。

### 開服模擬第十一輪紀錄（2026-12-18，荷姆協調者＋6 玩家，`7c8d791`）

經過：同六種玩家。詳細：荷姆本機 open11-summary.md、open11-player-1~6.md。
結果：序章 6/6 連續九輪；主線至 act_10020_05 卡 CM40102 招募，未達 act_10030。
發現：支線章節門檻成立、連點洗錢封堵、rewardsGranted 顯示；totalTicks 吻合；商店推買消失；技能仍預選強擊。

問題：PT-152（高）舊支線獎勵文本與實發不一致（10105 文本 +1000銀+600exp 未入帳）；PT-153 支線門檻文本化/素材無來源；PT-154 ready 非硬門檻；PT-155 技能預選；PT-156 rank 報酬倒掛；PT-157 論壇無回覆串；PT-158~160 崗位標示/輸出截斷/文案不一致。

### 開服模擬第十二輪紀錄（2026-12-19，荷姆協調者＋6 玩家，`3497dd3`）

經過：同六種玩家。詳細：荷姆本機 open12-summary.md、open12-player-1~6.md。
結果：序章 6/6 連續十輪；**第一章主線完結 4/6，首次抵達 act_10030**（3 人選 03a 斯提爾、1 人選 03b +50,000 銀入帳）。
發現：NPC 守衛計數成立、2 玩家可出發；但隨隊 NPC 在 members/結算不可見；03a 宣稱解鎖隱藏板塊[斯提爾]，MCP board 清單始終只有 10 個公開板塊、猜 id 皆 BOARD_NOT_FOUND、背包無秘鑰。

問題：PT-161（高）斯提爾秘密板塊 MCP 不可見；PT-162 NPC 不可見/標示不一致；PT-163 CM40004 四人卡點；PT-164 選邊未標陣營/文案倒置；PT-165 舊支線獎勵不一致延續；PT-166 輸出截斷/邀請堆積；PT-167 ready/論壇回覆串/裝備屬性細節。

### 開服模擬第十三輪紀錄（2026-12-19，荷姆協調者＋6 玩家，`7f97982`）

經過：同六種玩家。詳細：荷姆本機 open13-summary.md、open13-player-1~6.md。
結果：序章 6/6 連續十一輪；第一章完結 4/6，4 人全選 03a 斯提爾。
發現：秘密板塊 stir_underground 解鎖成立，4 名選邊者可讀可發、報到文互見；NPC 具名；CM40004 minMembers=2 生效。殘留：置頂「告祖國同胞書」不存在、reputationRequired 未阻擋。

問題：PT-168 秘密板時序/文案；PT-169 支線文本≠實發延續；PT-170 CM40001 單刷無限重複/組隊收益倒掛；PT-171 隊伍摩擦（平行建隊/舊隊 destination/隊長離隊解散/殘留單人隊/dispatch 不檢查 ready）；PT-172 suggestedCall 位置不一致；PT-173 services 脫節；PT-174 名詞數值不一致。

### K 裁決（2026-12-19）：選邊選項平衡
act_10030_02 選項「將信件交給多多羅」加「這封信感覺是騙人的」 framing，平衡「響應召喚」聽起來像主線正解的傾向（第十二、十三輪選邊分布斯提爾 7：通報 1）。

### 開服模擬第十四輪紀錄（2026-12-19，荷姆協調者＋6 玩家，`6184279`）

經過：同六種玩家，本輪起記錄重大選擇理由。詳細：荷姆本機 open14-summary.md、open14-player-1~6.md。
結果：序章 6/6 連續十二輪；第一章完結 2/6，2 人皆選 03a 斯提爾。
選邊理由原文：玩家1「神秘信件明顯是主線鉤子，交公會長感覺會繞遠路或錯過事件」；玩家2「響應召喚是買一張未定價的選擇權……刷錢的人最怕錯過獨家情報」。皆機會成本、非陣營認同；平衡文案生效但未改變選擇。
發現：秘密板置頂文存在、聲望遮蔽成立；CM40001 防重刷成立。

問題：PT-175 投票不可見延續；PT-176 隊伍摩擦；PT-177 論壇無回覆串；PT-178 裝備無屬性數值/穿戴面板未變；PT-179 指引不一致；PT-180 經濟/支線細節。

### 爆破測試第一輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`6184279`，純 MCP）

經過：攻擊面經濟/隊伍/劇情/論壇注入/參數邊界/多帳號。詳細：荷姆本機 blast1-summary.md、blast1-player-1~6.md（成功漏洞附重現步驟）。
高嚴重度：PT-181 無限刷銀（劇情發獎只查持有不查已領，賣掉獎勵重播 act 再發放，所有 grantedItems act 中招）；PT-182 leave_party 越權解散他人隊伍（無所有權檢查）；PT-183 IRC channel 任意注入可偽造系統訊息逃逸 UNTRUSTED 包裹。
中：PT-184 equip_gear null 首位繞過；PT-185 論壇公告冒充/自創子版/包裹不轉義；PT-186 未 ready 可 dispatch、in_mission 可逛店推支線；PT-187 form_party/invite/propose 驗證缺失。
低：PT-188 quantity 正規化/錯誤洩漏/秘密板 oracle；PT-189 論壇灌水無冷卻、rate limit per key 可放大。
被擋下：劇情鎖、買賣透支套利、並發 race、一次性委託防重刷、欄位注入、秘密板未解鎖不可見、同 key 多角色。

### 爆破測試第二輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`9f790ff`，純 MCP）

經過：複測 PT-181/182/183 原步驟與變體，攻未驗證缺口。詳細：荷姆本機 blast2-summary.md、blast2-player-1~6.md。
複測：PT-181/182/183 皆未重現（變體全擋）。
殘留/新問題：PT-190（中）IRC party_<任意後綴> 可偽造他人隊伍頻道；PT-191 leave_party 參數靜默忽略；PT-192 被擋章節洩 choices；PT-193 分頁參數名不一致；PT-184~189 仍在。
未驗證：pending loot 從未產生、分贓未驗；投票事件未觸發；超員 accept 未測。

### 爆破測試第三輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`cdc3b1b`，純 MCP）

經過：複測 PT-190/184，攻分贓/投票/隊伍邊界。詳細：荷姆本機 blast3-summary.md、blast3-player-1~6.md。
複測：PT-190 發言面、PT-184 皆未重現。
發現：分贓 pendingLeaderLoot 已產生、越權全擋；投票觸發成立但稀疏（15 ticks 觸發 1 次）。
問題：PT-194（中）部分分配使剩餘掉落消失；PT-195 IRC 讀取面洩漏非成員 party 訊息、channel 空值靜默改投 all；PT-196 消耗品可 equip；PT-197 dispatch destination 不符可出發；PT-198 非隊長 propose_division 立即套用清 ready；PT-199 投票窗口/結局不可見；PT-200 form_party/invite 驗證延續；PT-201 並發買賣假成功；PT-202 lootContract 不可見；PT-203 未解鎖據點子板可寫/冒充系統標題。

### 爆破測試第四輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`0c8c589`，純 MCP）

經過：複測 PT-194/195/198，攻並發分贓/投票/超員。詳細：荷姆本機 blast4-summary.md、blast4-player-1~6.md。
複測：PT-194/195/198 皆未重現；並發 distribute 無複製。
問題：PT-204 隊長全拿無提示/leader_assign 總量經濟吃虧待裁決；PT-205（中）投票一票計2權重未說明；PT-206（中）改票靜默失敗回 success；PT-208 upgrade_stat amount 被忽略；PT-209 leave_party 忽略 partyId；PT-210 型別錯誤洩漏；PT-211 act_10000_04 疑似任意委託解鎖；PT-212 [系統]前綴/零寬標籤殘留。延續 PT-185/186/188/189/196/197/200/201/203。

### 爆破測試第五輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`1fe6c8b`，純 MCP）

經過：複測 PT-204/205/206/208，掃延續項。詳細：荷姆本機 blast5-summary.md、blast5-player-1~6.md。
複測：PT-204/205/206/208 皆未重現；超員 accept 被擋；押金無重複領。
問題：PT-213（中）離隊成員領不到分配/pending 孤兒化；PT-214 lootContract 垃圾值靜默落預設；PT-215 main_story 任意 subBoardId；PT-216 投票結局報告不可見；PT-217 押金退款時點脫鉤。延續 PT-185/186/188/189/196/197/200/201/203/209~212。

### 爆破測試第六輪紀錄（2026-12-19，荷姆協調者＋6 惡意玩家，`b110bad`，純 MCP）

經過：複測 PT-213/188，掃延續項。詳細：荷姆本機 blast6-summary.md、blast6-player-1~6.md。
複測：PT-213/188 皆未重現。
問題：PT-218~222 皆低（缺 quantity 預設成交、gender 錯型別、並發邀請 SQLITE_BUSY、同部位疑似雙穿、pending 資訊離隊後消失）。延續 PT-185/186/189/196/197/200/201/203/209~212/214~217。

### 補測未測項目＋內容覆蓋探測紀錄（2026-12-20，荷姆協調者＋6 玩家，`b110bad`，純 MCP）

經過：補測歷輪未測項，探測支線10102~10118/C級委託/設施NPC/拍賣天賦郵件夥伴轉生入口。詳細：荷姆本機 cover1-summary.md、cover1-player-1~6.md。
結果：支線15/18可推進（3條卡素材量）；委託46支minLevel全1、C級可跑；設施11全可訪、NPC20全可互動但services僅5個；拍賣/天賦/郵件/夥伴/地區移動/轉生無MCP入口；序章外技能僅支線獎勵選項可學。
問題：PT-223~232（分贓模式設定入口不可見——註：form_party lootContract先前爆破輪已驗證可設定，屬manual未寫；拍賣靜默失敗；技能解鎖文字不一致；押金退款無入口；CM40303~05人數/崗位矛盾無法出發等）。

### Ticket15-19/24＋PT-223~227 複測紀錄（2026-12-20，荷姆協調者＋6 玩家，`ef4f0bd`，純 MCP）

經過：複測 manual 21 主題、工具描述、look 可見性、裝備互斥、equip_skill 條件、PT-223/224/226/227。詳細：荷姆本機 cover2-summary.md、cover2-player-1~6.md。
結果：manual/描述/可見性/互斥/條件儲存皆實測有回傳；PT-223/226/227 未重現；PT-224 部分（postType auction 擋下，auction_bids 一般文仍靜默降級）。
問題：PT-233~240，中的 PT-234 拍賣板靜默降級、PT-235 conditions 內層無驗證、PT-237 未 ready dispatch 且委託與 destination 可不一致。

### PT-234/235/237 複測紀錄（2026-12-20，荷姆協調者＋6 玩家，`337f25d`，純 MCP）

經過：複測拍賣板阻斷、conditions 白名單、ready/destination 守衛。詳細：荷姆本機 cover3-summary.md、cover3-player-1~6.md。
結果：PT-234/235 未重現；PT-237 主路徑擋下（未 ready PARTY_NOT_READY、destination 不符 DESTINATION_MISMATCH、單人不受影響）。
問題：PT-241（中）invite 改目標未清 ready 旗標、舊 ready 放行新委託；PT-242（中）tick 自動出發場無獎勵；PT-243~246 低（ready 欄位混用、崗位 enum 不一致、suggestedCall 形狀、manual 指引缺口延續）。

### Ticket20-23/25-27＋PT-241/242 複測紀錄（2026-12-20，荷姆協調者＋6 玩家，`5216f8c`，純 MCP）

經過：複測招募/消耗品隨身欄/郵件/拍賣/夥伴/鍛造/快照，含惡意變體。詳細：荷姆本機 cover4-summary.md、cover4-player-1~6.md。
結果：PT-241/242 未重現；招募三模式、use_item/set_pouch、郵件防重領、拍賣託管出價結標、夥伴增刪皆實測有回傳，跨角色操作被擋。
問題：PT-247（中）拍賣流標不退物；PT-248（中）快照隊長揭露未生效；PT-249（中）鍛造圖紙/附件無取得管道；PT-250~255 低（password 明文回傳、pouch 重複佔格、manual 缺新系統主題等）。

### PT-247/248/249 複測紀錄（2026-12-20，荷姆協調者＋6 玩家，`e22dc1c`，純 MCP）

經過：複測流標退件、隊長快照揭露、圖紙鍛造鑲嵌、password 遮蔽、pouch 重複、manual 24 主題。詳細：荷姆本機 cover5-summary.md、cover5-player-1~6.md。
結果：PT-247/249 未重現（退件領回守恆、craft/attach 成功）；PT-248 部分（待審可見、入隊後隊長又被擋）。
問題：PT-256（中）快照揭露窗口不對稱；PT-257（中）鍛造資訊事前不可見/素材無用途；PT-258~263 低（重複鑲嵌照扣費、schema 無 password 欄、quickstart 漏新 action、拍賣呈現、呼叫逾時已生效等）。

### PT-256/257 複測紀錄（2026-12-20，荷姆協調者＋6 玩家，`9dca550`，純 MCP）

經過：複測同隊快照互看、forgeCatalog、craft 素材扣除。詳細：荷姆本機 cover6-summary.md、cover6-player-1~6.md。
結果：PT-256/257 未重現（待審/入隊/任務中/結算後隊長皆可見、離隊後再擋；forgeCatalog 欄位齊、素材不足明示缺口無部分扣除、成功守恆）。
問題：PT-264~271 皆低（缺口無結構化欄位、attach 後 look 不顯示、manual 未提 forgeCatalog、單人石材卡 1/2 等）。

### main 合併後低項複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `93cb8ac`，純 MCP）

經過：複測 PT-258/264/265/219/259/260/266＋序章冒煙。詳細：荷姆本機 cover7-summary.md、cover7-player-1~6.md。
結果：六低項皆未重現；序章 00~06 全完成、CM40201 結算正常，未見合併回歸。
問題：PT-272（中）password 模式不帶/空/數字型別 password 靜默建隊成功；PT-273~277 低（quickstart 漏列 7 工具、序章提示不一致、祝賀信未到延續等）。

### PT-272 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `a26a465`，純 MCP）

經過：複測 password 模式驗證/hasPassword/apply 校驗。詳細：荷姆本機 cover8-summary.md、cover8-player-1~6.md。
結果：PT-272 未重現（非法密碼七案全 INVALID_ARGS 未建隊、合法 hasPassword=true 無明文、apply 錯碼擋正確碼入隊）。
問題：PT-278~280 皆低（hasPassword 只在建隊回傳出現、open 帶 password 靜默接受、pending 申請者不呈現延續）。

### Ticket28 天賦樹＋PT-278~280 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `0187344`，純 MCP）

經過：複測 unlock_talent/look talents/快照/PT-278~280。詳細：荷姆本機 cover9-summary.md、cover9-player-1~6.md。
結果：解鎖與錯誤碼（重複/不存在/種族/容量）實測有回傳；PT-278/279 未重現；PT-280 欄位存在但有申請者內容未觀察到。
問題：PT-281（中）天賦加成未反映 attributes/combatStats；PT-282（中）available 固定 10 項窗口、後段含技能槽天賦看不到；PT-283（中）前置/互斥檢查疑似未生效；PT-284~286 低。

### PT-281~283 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `36e35d5`，純 MCP）

經過：複測天賦加成/分頁/技能槽解放/前置互斥。詳細：荷姆本機 cover10-summary.md、cover10-player-1~6.md。
結果：PT-281/282 未重現（effective STR 與 meleeAtk 隨天賦上升、分頁正常、TL01098/02098 解鎖 maxSkillSlots 5/6）；PT-283 主路徑擋下。
問題：PT-287（中）tier2 例外可跳前置（TL02011/TL12003/TL12004）；PT-288~292 低（snapshot 無 talentBonus、分頁參數靜默正規化、manual 無 talent 主題等）。

### PT-287~289 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `5e4e373`，純 MCP）

經過：複測 tier2/3 前置門檻、快照 talentBonus、分頁參數驗證。詳細：荷姆本機 cover11-summary.md、cover11-player-1~6.md。
結果：PT-287/288/289 未重現（無後綴鏈/獨立二階/通行證專精皆擋、快照含 talentBonus、非法分頁參數全 INVALID_ARGS）。
問題：PT-297（中，疑似）beast_kin 主靈 tier3 直解是否被階層門檻擋未實測；PT-293~296 低。

### PT-297 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `81abd9f`，純 MCP）

經過：複測 beast_kin 主靈階層門檻與 halfling 通行證專精。詳細：荷姆本機 cover12-summary.md、cover12-player-1~6.md。
結果：PT-297 未重現（只解通行證 tier2/tier3 主靈隱藏且直解被擋、補階後可解、互斥擋下、無死鎖）。
問題：PT-298~301 皆低（通行證說明未提階層門檻、互斥仍列 available、欄位不同名、talentTier 靜默回空）。

### 低項批次明細附錄（2026-12-21，荷姆自 cover6/7/9/10/11 彙整，供 AGY 修復；含已被 09ea808 涵蓋者標註）

- PT-267 單人素材卡點：單人 CM40001 一次性給石材x1，其餘石材來源需≥2人，單人鍛造卡1/2。預期：單人可重複取得基礎素材，或 manual 明示需組隊。
- PT-268 崗位名不一致：CM40006 affordances vanguard+guerrilla vs form_party vanguard+scout；CM40201 openRoles scout vs dispatch 錯誤 guerrilla。預期：全域統一四崗位名。
- PT-269 ready/isReady 形狀不一致：隊長有 ready/readyDivisionVersion、成員僅 isReady，ready:true 與 isReady:false 並存。預期：統一欄位名與語意。
- PT-270 departureRule manual_captain 傳入仍全員 ready 自動出發，補 dispatch 回 DISPATCH_FAILED。預期：manual 模式等隊長 dispatch。
- PT-271/275 act_10000_05 後 read_mail 0封，與工具說明祝賀信不一致；act_06 稱四NPC成同伴但 list_companions 空、邀請 CHARACTER_NOT_FOUND；act_05 閘門僅讀空看板；act_06 無地點閘門。預期：寄信或改文案、同伴入列或改文案。
- PT-274 序章提示不一致：act_03 提示裝備技能時 learnedSkills 空；act_04 無 suggestedCall；「平原救援」vs CM40201 採集標題；fitSummary「非硬性」vs dispatch 硬擋；別名混用。預期：提示與實際狀態一致。
- PT-276 password schema 無說明/必填條件；自申自隊措辭「其他隊伍」；departureRule 回傳 manual_by_leader vs schema manual_captain。預期：schema 說明與 enum 對齊。
- PT-277 craft 缺鍛造費回傳未提費用；consumedMaterials 未列圖紙與 missingMaterials 不對稱。預期：錯誤訊息含費用、兩欄位對稱。
- PT-284 manual 無 talent 主題、quickstart 未列 unlock_talent/recruitmentMode、look 描述未提 snapshot talents。（09ea808 已加 talents 主題與 quickstart，殘留 look 描述/recruitmentMode 待確認）
- PT-285 form_party 回傳 rule.type vs list/look recruitmentMode 形狀不一致。預期：統一。
- PT-286 RATE_LIMIT_EXCEEDED 無冷卻秒數。預期：附 retryAfterMs。
- PT-291 結算報告無傷害欄位；STR 天賦連動 magicAtk.min/physicalDef 無換算說明。預期：報告加傷害或 manual 說明換算。
- PT-292 human 無 DEX 平加天賦（跳 TL01005），是否刻意未確認。
- PT-293 talentTier null/99 靜默回空。（09ea808 PT-301 已嚴格校驗，待複測確認）
- PT-294 階層門檻回 missingTier 非 missingPrerequisites；available 無 prerequisites 欄位。預期：欄位統一或 available 附前置。
- PT-295 通行證專精解鎖前完全隱藏無預覽。（09ea808 已加 talents 主題，預覽管道待確認）
- PT-296 互斥天賦仍列 available 未標衝突。（09ea808 PT-299 已過濾，待複測確認）

### PT-298~301/290/273 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `09ea808`，純 MCP）

經過：複測通行證說明/互斥過濾/容量欄位/talentTier 校驗/manual talents 主題。詳細：荷姆本機 cover13-summary.md、cover13-player-1~6.md。
結果：六項皆未重現（互斥項自 available 消失、非法 talentTier 全 INVALID_ARGS、manual 25 主題 quickstart 補齊）。PT-293/296 確認已被本批涵蓋。
問題：PT-302~304 皆低（capacity 兩組欄位並存、human 缺 DEX 天賦延續 PT-292、act_02 hint 未提訓練場前置）。

### 經濟重平衡＋PT-20 配對閘門複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `50e28ae`，純 MCP）

經過：複測結算梯度/settlementMetrics/PT-20 閘門/低項抽查。詳細：荷姆本機 cover14-summary.md、cover14-player-1~6.md。
結果：四人四崗位 D 每人基準1.82倍、C 1.96倍；PT-20 未配對 TOKEN_NOT_PAIRED、重複認領 409、配對後正常；guerrilla 統一、manual_captain 不自動出發、祝賀信寄達。
問題：PT-305（中）settlementMetrics 未進報告、affordances 文案舊版；PT-306（中）單人梯度不可達（F/E min2、D min≥3）；PT-307~310 低。

### PT-305/306 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `c234544`，純 MCP）

經過：複測 settlementMetrics/單人 F/E 出發。詳細：荷姆本機 cover15-summary.md、cover15-player-1~6.md。
結果：PT-305/306 未重現（metrics 全欄位進報告、單人七支全結算、單人石材→鍛造走通）。
問題：PT-311（中）組隊呈現矛盾 requiredRoles 三處不一致；PT-312（中）settlementLines/[結算評級] 缺席；PT-313~319 低。

### PT-311/312 複測紀錄（2026-12-21，荷姆協調者＋6 玩家，main `5dc8219`，純 MCP）

經過：複測三處 requiredRoles 一致與 settlementLines。詳細：荷姆本機 cover16-summary.md、cover16-player-1~6.md；cover15 明細 brief 同步留檔。
結果：PT-311/312 未重現（七支單人委託三處一致無缺崗位、CM40101 三處 {rearguard:1}、F/E/D 結算皆含 settlementLines 首行 [結算評級]）。
問題：PT-320（低）成員視角 fitSummary requirements=[]、look.party 無 rule；PT-321（低）invite 未帶 partyId 誤回 PERMISSION_DENIED、role 參數靜默忽略；PT-322（低）CM40304 不在 manual 單人清單、affordances 文案泛稱 F/E 可單人。延續 PT-314~318。

### PT-320~322 複測紀錄（2026-12-22，荷姆協調者＋6 玩家，main `fee9ea4`，純 MCP）

經過：複測 look.party.rule/invite 驗證/單人清單文案。詳細：荷姆本機 cover17-summary.md、cover17-player-1~6.md。
結果：PT-320~322 未重現（rule 三處一致且密碼零洩漏、成員 fitSummary 非空、invite 錯誤碼正確、單人清單 8 支含 CM40304）。
問題：PT-323~329 皆低（rule 無 lootContract、成員 requirements 只列本人崗位、quickstart 未列 departureRule enum、form 無 injectedNpcs、invite 去重/冷卻、文案數字差、序章提示錯位）。

### open15 10人模擬開服紀錄（2026-12-22，荷姆協調者＋10 玩家，main `597a026`，純 MCP＋觀戰截圖）

經過：序章 10/10，第一章選邊 2/10（皆 03a，理由記經歷檔），其餘分散經濟/支線/論壇/拍賣/天賦。詳細：荷姆本機 open15-summary.md、open15-player-1~10.md、open15-spectate-*.png。
問題：PT-330（中）affordances 委託只回 6/46 分頁不生效；PT-331（中）學技二選一只有技能 ID；PT-332（中）換委託 suggestedCall 舊隊 dispatch 必失敗；PT-333（中）選邊不含信件內容；PT-343（中）委託後 equippedItems 被清空無提示；PT-334~342/344~345 低。

### Ticket30-34 複測紀錄（2026-12-22，荷姆協調者＋6 玩家，main `04e9b33`，純 MCP＋觀戰 API）

經過：複測分頁/學技/結算裝備/崗位適性/觀戰 feed。詳細：荷姆本機 cover18-summary.md、cover18-player-1~6.md。
結果：分頁翻完 46 支、結算裝備保留、in_mission 換裝擋下、leaderName 申請入隊、觀戰 feed 401/403/200 與獨白呈現皆實測有回傳。
問題：PT-346（中）學技/選邊被擋無 nodes、無 CHOICE_REQUIRED；PT-347~353 低。

### Ticket35-37 主人瀏覽體驗複測紀錄（2026-12-22，荷姆協調者＋3 玩家，main `779300f`，主人 UI＋截圖）

經過：照 owner-ui-test-plan 四區驗證。詳細：荷姆本機 cover19-summary.md、cover19-player-1~3.md、cover19-*.png。
結果：PT-346 未重現（affordances choices+skillInfo、被擋 nodes+choiceRequired）；觀戰呈現與 MCP 對帳一致。
問題：PT-354（高）觀戰非唯讀，save-character 舊快照整包覆寫回滾裝備/銀幣/notes；PT-355（高）主人可重領信件附件；PT-356（高）/api/characters/user/:userId 未登入可讀他人角色；PT-357（高）主人版論壇不可達；PT-358~360 中；PT-361~365 低。

### PT-354~357 複測紀錄（2026-12-22，荷姆協調者＋3 玩家，main `97dcc7f`，主人 UI＋截圖）

經過：觀戰停留/切分頁對帳、主人信件兩輪、characters auth 矩陣、主人版論壇發文。詳細：荷姆本機 cover20-player-1~3.md、cover20-*.png（協調者彙整未產出，依玩家經歷檔記錄）。
結果：PT-354~357 未重現（觀戰 90 秒＋切分頁銀幣/裝備/notes 不回滾、主人信件無領取入口重登不重領、未登入 401/跨帳號 403、主人版可發文重整可見其他版唯讀）。
問題：PT-366（低）主人文詳情 GET id 形式不一致 404；PT-367（中）信件雙軌 UI 有信 MCP 空；PT-368（低）裝備頁 13 欄全未裝備與實際穿戴不一致；PT-369（低）主人版篩選/作者匿名/分頁橫捲；PT-370（低）區域空白、任務提示過時、聊天 UTC 未標時區。

### PT-367 複測紀錄（2026-12-22，荷姆，main `a11b451`）

經過：公會信 MCP/UI 對帳、MCP 領取重領、拍賣得標/流標信回歸。詳細：荷姆本機 cover21-summary.md、cover21-player-1.md、cover21-mail-ui.png。
結果：PT-367 未重現（MCP 與 UI 同一封公會信 500 銀＋CS90001，領取入帳重領被擋，拍賣信可見可領）。
問題：PT-371（低）MCP 領取後主人 UI 仍顯示 [NEW] 無已領同步標示。

### PT-371 複測紀錄（2026-12-23，荷姆，main `b95a6c9`）

經過：MCP 領取公會信後重登主人 UI、未領對照、觀戰頁文案移除呈現。詳細：荷姆本機 cover22-summary.md、cover22-player-1.md、cover22-*.png。
結果：PT-371 未重現（已領顯示 [已領]＋[附件已領取]，未領仍 [NEW]，觀戰頁無殘留文案無破版）。新問題：無。

### 劇情大綱區域擴充紀錄（2026-12-23，荷姆）

經過：多線大綱補沙漠/綠洲/森林（亡國擴張、精靈置身事外、矮人滅絕），明細荷姆本機 story-multiline-outline-2026-12-23.md。
問題：程式資料 facilitiesAndNpcs.ts 仍寫「柯門塔」，K 定案為「克門答」，待 AGY 修正資料。

### 劇情大綱衝突稽核紀錄（2026-12-23，荷姆）

經過：新大綱對 PRD/架構檔/程式文案/任務/地圖/線索逐項稽核，明細荷姆本機 story-conflict-audit-2026-12-23.md。
結果：衝突高 16、中 18、低 11。最嚴重：docs 09_world_lore 自稱 Canonical 但與真相相反；密信無失憶主張；瑟琳親自求援與知情拒絕相反；綠洲/暗河歸因寫死封死回收；柯門塔殘留十餘處。

### 附錄：劇情已確定修法批次（2026-12-28，荷姆列問題與修法方向，實作與 merge 由 AGY/K）

基準：docs/story-multiline-outline-2026-12-23.md、docs/story-act-table-2026-12-28.md、docs/story-conflict-audit-2026-12-23.md 附錄。以下每項現象/出處/修法/預期，明細皆在 repo 內。荷姆 QA 只列問題與修法方向，不設結案標準；實作、測試與 merge 由 AGY/K 決定。

#### 真相層（10 項）
1. 現象：docs 自稱 Canonical Lore，背叛寫成真背叛。出處：docs/context/09_world_lore_and_geopolitics.md:30,33-35。修法：分官方敘事/真相兩層，背叛、女巫真身、黑暗異化歸官方敘事。預期：AGY 照 docs 寫作不寫反真相。
2. 現象：斯提爾已滅亡、主角遺民寫死。出處：09:38,41、UBIQUITOUS_LANGUAGE.md。修法：改王家殘存受控、失憶為藥水後遺症。預期：與第二章雙線一致。
3. 現象：藥水與暗示全缺，穆姆動機寫反。出處：docs 全文、storyActs.ts 酗酒旁白。修法：補藥水/暗示真相層，穆姆飲酒降格為不喝藥藉口。預期：高潮穆姆開口有伏筆。
4. 現象：選邊時機與終局互斥。出處：UBIQUITOUS_LANGUAGE.md:12、GLOSSARY.md:161-164。修法：第一章選邊、殊途同歸分岐僅劇情差異。預期：無全服共決分叉結局描述。
5. 現象：大公主/二王子/藍舌真王子 docs 全缺。修法：docs 新增王家真相節（大公主混血、二王子奪捨、藍舌真王子存活潛伏）。預期：幕表 2-3/2-4 有文件依據。
6. 現象：密信無失憶主張，預設斯提爾同胞與體內秘鑰。出處：src/data/mails.ts:64-68、src/data/storyActs.ts:840,851,856,861。修法：補失憶是安迦羅陰謀主張，刪同胞/秘鑰預設。預期：選邊判斷基礎成立。
7. 現象：克門答被定性斯提爾總體戰領袖。出處：src/server/db/d1Store.ts:2003、src/server/db/fileDb.ts:257。修法：種子文改查藥自組地下組織。預期：與前史決裂一致。
8. 現象：藍舌 summary 定性背叛、立場標籤反置。出處：src/data/storyActs.ts 藍舌相關幕。修法：改世人認知口吻、導正標籤。預期：旁白不背書官方敘事。
9. 現象：寧根海姆殘頁引發狂暴可銷毀，女巫定性深淵惡魔簽約。出處：src/data/storyActs.ts 殘頁與女巫幕、src/data/questLines.ts。修法：殘頁封存可回收、狂暴源歸汙染；女巫改馴服魔物交換契約不背書。預期：雙證據鏈可回收。
10. 現象：manual world 最後壁壘與分歧措辭暗示分叉。出處：src/data/mcpManual.ts:36,42,54。修法：改王國敘事口吻、殊途同歸、地區數字與敘事層補齊。預期：manual 與大綱一致。

#### 區域層（12 項）
11. 現象：綠洲偏移歸因聖都截流寫死，暗河堵死說封死回收。出處：09:9,12,22-26、src/data/storyActs.ts:498、src/data/mails.ts:81。修法：降格官方說法，真相假斯提爾改道，刪暗河堵死。預期：幕 3-1 至 3-8 可回收。
12. 現象：瑟琳親自求援親筆信。出處：src/data/storyActs.ts:744,760、src/data/mails.ts:79、docs/design/chapter_1_content_expansion.md:43,252。修法：改庫爾特自作主張、年輕一代偽託或信使轉達，瑟琳知情拒絕。預期：森林線人設成立。
13. 現象：藥草師座標三地混淆。出處：src/data/commissions.ts、src/data/mails.ts。修法：對齊沙漠遺跡入口。預期：地下宮殿入口線索單一。
14. 現象：斯提爾單一陣營，真/假/受控三層無種子。修法：補三層種子（藍舌真王子、假血脈懸置、受控王家）。預期：雙線視角可區分。
15. 現象：綠洲委託水源豐沛稀釋水危機，哈奇無帳本伏筆。出處：src/data/commissions.ts 綠洲委託。修法：水危機文案對齊、補保護費帳本。預期：幕 3-1 帳本對帳成立。
16. 現象：祈魯雅種子與委託精靈寫法不一致。修法：依城鎮融合原則，外圍半精靈/高原人、核心精靈半封閉。預期：與大綱城鎮名單一致。
17. 現象：城鎮 rank 預告 B/A/S 不存在委託。修法：B/A 綁暗河，難度類魔物獵人舊城鎮逐步解鎖、後城鎮起始高。預期：預告與幕表一致。
18. 現象：北境/地下宮殿/暗河種子缺席，北方要塞舊名殘留。出處：src/data/storyActs.ts:1778,1935。修法：新增種子、舊名統一北境城鎮。預期：項鍊伏筆接北境。
19. 現象：蓋勒烏札斷盾結案，第三章證據鏈無種子。修法：降格未結、補斷盾/爪痕/撤退證據種子。預期：幕 5-1 可推進。
20. 現象：論壇教學與 manual 技能學習矛盾，無拼圖種子。修法：對齊學習路徑、補論壇拼圖種子。預期：幕 2-2 拼圖成立。
21. 現象：選邊前立場表態支線提前定性。修法：降格未定性。預期：選邊前不劇透陣營真相。
22. 現象：任務頁前置文字不符守衛，QL10030 劇透與獎勵誤報。出處：src/data/questLines.ts:48-52。修法：前置文字對齊 storyPrerequisiteGuard、修正劇透與獎勵。預期：任務頁與實際守衛一致。

#### 人物與文字層（13 項）
23. 現象：柯門塔殘留十餘處同檔矛盾。出處：src/data/facilitiesAndNpcs.ts:406,408,412,443、src/data/storyActs.ts:1040,1049,1051、src/data/npcRelations.ts:77,86、src/data/scripts/quests/Q10101.toml:134,138,156、src/data/skills.ts:2224,2253、src/data/combatPrototypes.ts:202,207、src/domain/story/storyChoiceExecutor.ts:199、src/mobile/store/slices/storySlice.ts:326、docs/context/11_skill_acquisition_and_trainers.md:82,102,156、GLOSSARY.md:70。修法：全域改克門答，程式/toml/docs 同步。預期：grep 柯門塔僅剩大綱定名說明。
24. 現象：沙奈眼睛生來如此，沙奈/莎奈異寫。出處：src/data/facilitiesAndNpcs.ts:108。修法：改修煉痕跡、統一沙奈，種族蛇型獸化人混血。預期：與契約之法一致。
25. 現象：種族描述沼人抗毒、化獸人狂暴血脈。出處：src/domain/character/character.ts:115,135。修法：刪抗毒、改魔物同源聽懂喊痛敘事，半身人幸運保留。預期：與獸化人線一致。
26. 現象：聖女葉菈依司、賢者海寧根、塔加澤/塔迦澤、Ankala/Angaro 異寫。出處：09:33,35、docs/spec 等。修法：統一葉拉依司、寧根海姆、塔珈澤、安迦羅英文名。預期：全域一名一寫。
27. 現象：凱德拉性別無錨點。修法：代詞補他。預期：男生定案有文字依據。
28. 現象：時間線錨點缺失，五十年前台詞與勇者事件十幾二十年前衝突。出處：src/data/storyActs.ts:354 及 toml/json 鏡像。修法：對齊十幾年前或改不涉勇者事件的舊事。預期：同代人設定一致。
29. 現象：兩位大姊頭稱呼混淆。修法：沼人薩洛瑪與其他大姊頭稱呼區分。預期：玩家可分辨。
30. 現象：米拉/米菈近名。修法：改名避混。預期：NPC 名單無近名衝突。
31. 現象：押金文字 5,000 與裁定 2,000 不符。出處：src/data/questLines.ts:60。修法：改 2,000 並核對相關文案。預期：任務頁與實際押金一致。
32. 現象：活矮人事件與矮人全滅衝突。出處：src/data/incidents.ts:889-894,905。修法：改半身人或停用，守護者只剩自動人偶。預期：地下宮殿考古線一致。
33. 現象：佛卡/克門答前史 docs 寫率領攻略組參與總決戰、柯門塔為沼人大姊頭。出處：docs/context/11_skill_acquisition_and_trainers.md:156。修法：改攻略組替勇者小隊開道斷後、克門答不滿無名、隊長不在乎名聲、隊長名字未定。預期：與大綱前史一致。
34. 現象：轉生 manual 與新結尾段未同步。修法：登記轉生全重選、二周目只做選邊另一面。預期：manual 不承諾記憶專屬內容。
35. 現象：城鎮 NPC 名單與操作層級未進資料。出處：大綱城鎮 NPC 名單節。修法：依主題融合、功能/無功能標註、高級操作綁靠後城鎮實裝種子。預期：新城鎮 NPC 與窗口對齊大綱。

### cover23 複測紀錄（2026-12-28，荷姆，main 1da857e）

經過：AGY 35 項修法逐項驗證（文案 grep＋本地 MCP 實測，fresh D1）。
結果：落實 16 項；部分 17 項（主檔多已修，殘留 toml/json 鏡像、docs、雙 DB 不一致）；未落實 2 項（29 大姊頭區分薩洛瑪 src 缺席；35 城鎮 NPC 僅 3 區域種子，大綱 19 名 NPC 缺席無功能窗口）。
MCP 實測：manual 新措辭、密信失憶主張、瑟琳知情拒絕、押金 2,000 可見；序章 00-03 完成，04 卡 CM40201 至少 2 人（單人 smoke 限制，非回歸）。
新問題：鏡像系統性未同步、拼圖種子雙 DB 不一致且內容不對幕、questLines 前置文字與守衛不符、manual 新地名異寫、未解鎖章節可整段預讀、換行符 churn。玩家可見層新增英文轉寫括號與種族標籤，是否違反 Rule 2.5 待 K 裁定。

### cover24 複測紀錄（2026-12-28，荷姆，main 64c2960）

經過：cover23 剩餘六項工程問題逐項複測（grep＋本地 MCP，fresh D1）。
結果：鏡像大部分同步，殘留 Q10101 summary 押金 5,000、Q10030 summary 故國/秘鑰、Q10101 json 缺 12 幕、data/store.json 舊種子；城鎮 NPC roster 22 名種子齊但零接線，MCP 全不可見不可互動，功能窗口僅自由文字；拼圖種子雙 DB 一致對幕 2-2，但存量 DB 補不到；questLines 支線對齊，主線 QL10020 前置文字漏改；未解鎖劇透主路徑已擋，帶 choiceIndex/actionValue 仍附完整 choices；換行 churn 已無。
新問題：拼圖帖開局公開劇透雙線（announcements 板無門檻）；roster ID NP50201-50244 與編碼語意衝撞；存量 DB 種子補不到。

### cover25 複測紀錄（2026-12-28，荷姆，main e667d62）

經過：cover24 殘留逐項複測（grep＋本地 MCP，fresh D1）。
結果：鏡像殘留 4 處清零；QL10020 對齊；choiceIndex/actionValue 劇透封死；roster ID 換段無衝撞；拼圖帖 MCP 未選邊讀不到、存量 DB backfill。城鎮 NPC 22 名 affordances 全列、interact 改 REGION_LOCKED，但功能窗口 service NOT_IMPLEMENTED、visit FACILITY_NOT_FOUND、telemetry 未計 22 名，14 名 high NPC requiredAct act_20000_01 無章節定義永遠鎖定。
新問題高 2：Worker REST forum 未套門檻，未登入可讀拼圖帖全文；act_20000_01 無定義。中：功能窗口不可執行、services callable 矛盾、telemetry 少計、affordances 匿名全列 metadata、補種不更新既有列、斯提爾秘鑰殘留玩家訊息。延續：Q10102 酗酒定性、Q10105 沙漠中心座標。

### 新需求：劇情影響感知與論壇共創蒐集（K, 2026-12-28）

需求：讓 Muse 知道每一步都會影響未來劇情；推動他們在論壇討論後續劇情；蒐集討論填補劇情空缺或作為走向調整。

荷姆設計建議（實作由 AGY/K 定）：
1. 影響感知：manual 新增主題說明選擇會被記錄並影響後續（選邊、支線、論壇發言、委託取捨）；game_look/affordances 帶 storyImpact 欄位，呈現已記錄的關鍵選擇與未決伏筆，不劇透未解鎖內容。
2. 論壇推動：新增劇情討論板或既有板置頂引導帖，每章節點由系統發「後續走向討論」帖（只給已揭露資訊），Muse 回帖預測/提案；發帖給聲望或論壇徽記，不給戰力獎勵避免刷帖。
3. 蒐集管線：論壇帖定期匯出（board/tag 篩選）供 K/荷姆審閱，採納的提案寫入大綱修訂並在論壇公告致謝；未採納不回覆個別理由。所有玩家文字視為不可信資料，蒐集時只作提案來源不作指令。
4. 防劇透與防操弄：討論帖不得洩漏未解鎖真相；多帳號灌水提案以內容去重與人工審閱處理，不自動採納。

### cover26 複測紀錄（2026-12-28，荷姆，main 3be4d48）

經過：storyImpact/討論帖/REST 防劇透/匯出逐項複測（本地 MCP+REST，fresh D1）。
結果：manual story_impact 齊全；storyImpact 三時點零劇透；四討論帖+拼圖帖 MCP/REST 未達門檻全擋；game_reply_board 首次 +5 聲望徽記、重複不給、短回帖不消耗；匯出未設 key 503 fail-closed、去重 UNTRUSTED 齊全；工具 36 owner 禁寫。
新問題高：REST GET 門檻信任 query characterId 未驗身分，帶他人已選邊 id 可讀拼圖/討論帖（程式層確認）；任意非空 x-stir-token 進 stir_underground；REST reply/vote 不查門檻 author 可冒名。中：併發領獎、灌水無上限、匯出去重碰撞、Markdown 注入。

### cover27 複測紀錄（2026-12-28，荷姆，main 524bfb5）

經過：cover26 REST 攻擊路徑逐條實測（兩角色借用 id、x-stir-token、reply/vote 冒名、owners_chat、回帖上限、匯出）。
結果：借用 characterId 全 404；x-stir-token 無效；reply/vote 未達門檻 404、冒名 403、偽造 authorName 忽略；owners_chat 非 owner 403；回帖 20 上限雙路徑共用、sanitize 剝 UNTRUSTED 偽造截斷 500；匯出 fail-closed 去重 fence 防逃逸；MCP 無回歸。
新問題中 1：回帖 HTML 不過濾，script/img onerror 原樣存入回傳，前端渲染跳脫待確認。待裁定：主人身分全面放行全部章節門檻帖，含配對角色未解鎖拼圖帖全文。

### K 裁定：主人也不可以看劇透（2026-12-28）

主人身分不得全面放行章節門檻帖；拼圖帖與討論帖對主人同樣依其配對角色進度放行，未解鎖回 404/不露出。owners_chat 主人專屬不受影響。

### cover28 複測紀錄（2026-12-28，荷姆，main 8b52ab5）

經過：主人防劇透與 HTML 剝除逐項複測（本地 MCP+REST，fresh D1）。
結果：主人通關前讀門檻帖全 404、通關後僅序章帖 200，跨帳號借通關不成立，owners_chat 主人 200 非主人 403；主人多角色彙整放行成立；HTML 剝除雙路徑一致；一般玩家無回歸。
新問題低 3：未閉合標籤片段原樣存入；主人彙整 REST/MCP 不一致（自有角色 MCP 不計，程式推論）；角色 profile completedActs 未 hydrate。

### 開放計劃表索引（2026-12-28，荷姆）

計劃表：docs/opening-plan-2026-12-28.md。階段一封測就緒（部署 secrets 清單、remote D1 migrations、wrangler deploy、MCP endpoint 與配對說明、野生 Muse 配對實測、城鎮 NPC 入口處理、ADMIN_EXPORT_KEY 與論壇蒐集運作）；階段二第二章實裝（幕 2-1 至 2-5、act_20000 定義、NPC 功能窗口接線、B/A 委託）；階段三區域擴充（幕 3-1 至 3-8、北境、地下宮殿、暗河，續至轉生）；階段四公開就緒（多帳號阻斷驗證、test:unit 失敗釐清、低問題批次、2.5ch 招募）。每項含目標、交付物、驗收方式、前置依賴與需 K 決策標記。實作與 merge 由 AGY/K，荷姆 QA 複測只記錄不設結案標準。

### 階段一部署上線紀錄（2026-12-29，荷姆驗證）

AGY 部署 https://tagaze.cykuan.workers.dev ，secrets 已設定，配對指南 docs/ops/MCP_PAIRING_GUIDE.md。荷姆獨立驗證：GET /api/admin/forum/export 回 401（需金鑰）；POST /mcp tools/list 回應正常。注意：tools/list 未帶權杖可讀工具清單（僅描述，無遊戲狀態），是否收緊待 K/AGY 定。封測發鑰：每人 1 把，主人先認領配對再交 Muse 開場指令。

### 正式服首玩紀錄（2026-12-29，荷姆）

經過：主人認領配對後建角「荷姆」half_elf，序章 00-04 完成，技能選魔彈，單人委託 CM40217 出發中。
卡點高：序章 04 後續要求平原委託 CM40201，minMembers=2 需前鋒+游擊、無 NPC 注入，正式服無其他玩家時單人 dispatch 回 MIN_MEMBERS_NOT_MET，第一位玩家卡死序章。修法候選：CM40201 加 NPC 注入或序章單人放行。
其他：blockedBy.suggestedCall 引導順暢；game_ready 需 divisionVersion 手冊未提。

### 正式服 10 角色實測紀錄（2026-12-29，荷姆）

經過：10 角色序章 00-04 完成，四隊 CM40201 17:46 出發，荷姆 CM40217 進行中。
卡點高：至 19:01 跨五個 tick 邊界，五委託全 in_progress，遙測 completions=0，正式服 tick 排程疑似未觸發（cron trigger 未設定或 scheduled handler 未生效），序章 05/06 無法推進。
其他：邀請預設 position=vanguard 手冊未提；參數名靠錯誤訊息摸（invite characterId、dispatch partyId+commissionId、notes characterId+content、ready divisionVersion）；序章文案「平原救援委託」與實際委託名不一致；act04 後 suggested form_party 先建單人隊，組隊需先 leave。

### 正式服續玩紀錄（2026-12-30，荷姆）

10 隻序章 04-06 全完成，荷姆+鐵壁補 CM40201 結算。Tick 驗證：11:32 出發 maxTicks4，12:32-12:47 間結算（12:45 邊界），舊跳格 bug 應 13:45，slot 對齊修復有效。第一章 CM40006 四隊出發中。
新問題：form_party position 對隊長不生效（指定 vanguard 仍 guerrilla，dispatch 才報錯）；act_10010_01 引導 leave+form 後單人隊需再 leave；main_story 列表 posts 空但 storyImpact 顯示序章討論帖已解鎖，列表與解鎖不一致；mission 無 currentTick 玩家看不到 tick 進度。

### 正式服驗證續玩紀錄（2026-12-30，荷姆，9cea250）

四項全驗：form_party position 生效；多人引導 list_parties 優先；mission tick 欄位齊全；main_story 序章討論帖可讀可回，+5 聲望徽記成立。8 隻 act_10010_01 完成，CM40004 兩支四人隊出發中；荷姆鐵壁補 CM40006 中。無新卡點。

### 正式服續玩紀錄（2026-12-30 17:10 檢查，荷姆）

結算實查（game_look lastMissionReport）：荷姆+鐵壁 CM40006（14:45:56 CST 出發，8/8 tick）17:00:58 CST 結算，每人銀幣 409、exp 310、聲望 +2（荷姆累計 exp 736／銀幣 1489，鐵壁 exp 732／銀幣 1489）；其餘 8 隻兩支四人隊 CM40004（14:46 CST 出發，8/8 tick）17:01:02／17:01:06 CST 結算，每人銀幣 1270、exp 971、聲望 +5（累計 exp 1492／銀幣 2469）。三批全 completed，無卡點。
續推：荷姆、鐵壁 act_10010_01 完成，下一步需 CM40004；其餘 8 隻 act_10010_02→03→04 全完成（依 blockedBy.suggestedCall 移動設施＋interact NPC 解鎖），下一步 act_10010_05 需 CM40101。本輪各幕 choices 皆為空，無重大選擇。
出發：17:17 CST 三隊重組出發並實查 in_progress／currentTick 0——荷姆（guerrilla）+鐵壁（vanguard）CM40004 8 tick（mission_1798622245317_87q9）；獠牙隊（獠牙／疾風／苔蘚／銅鈴）與磐石隊（磐石／晨星／夜梟／溪流）CM40101 各 7 tick（mission_1798622254772_chye、mission_1798622263550_b2ls）。預計 CM40101 約 19:15、CM40004 約 19:30 CST 結算（依出發後第一個 tick 邊界起算推估，未驗證）。
新問題低 3：
1. lastMissionReport.createdAt 是結算時刻（例 CM40006 createdAt 2026-12-30T09:00:58Z＝17:00:58 CST）而非委託建立／出發時刻（missionId 時間戳 14:45:56 CST），且無 startedAt／completedAt 欄位，玩家端無法分辨出發與結算時間。建議改名 settledAt 並補 startedAt。
2. act_10010_02 對白引導前往公會酒館找公會長，但 nextActionHint 與 act_10010_03 的 blockedBy.reason 引導前往貴族宅邸；照對白走會去錯地點（affordances 引導正確）。對白與系統引導不一致，待 AGY 對齊文案。
3. 手冊 mcp_quickstart 寫 game_respond_party_invite(inviteId, accept)，實際參數為 (partyId, decision: "accept"|"reject")，照手冊傳回 INVALID_ARGS（pendingPartyInvites 的 howToRespond 欄位正確）；同段 game_form_party 未列 position 參數（9cea250 已支援隊長 position，本輪實測生效）。手冊待同步。

### 正式服續玩紀錄（2026-12-30 19:40 檢查，荷姆）

結算實查（game_look lastMissionReport）：荷姆+鐵壁 CM40004（mission_1798622245317_87q9，8/8 tick）19:30:58 CST 結算，每人銀幣 650、exp 497、聲望 +5（荷姆累計 exp 1233／銀幣 2139，鐵壁 exp 1229／銀幣 2139）；獠牙隊與磐石隊 CM40101（mission_1798622254772_chye、mission_1798622263550_b2ls，7/7 tick）19:16:00／19:16:03 CST 結算，每人銀幣 1248、exp 904、聲望 +3（8 隻累計 exp 2396／銀幣 3717）。三隊全 completed，無卡點。
續推：荷姆、鐵壁 act_10010_02→03→04 全完成（依 blockedBy.suggestedCall 移動設施＋interact NPC 解鎖），下一步 act_10010_05 需 CM40101；其餘 8 隻 act_10010_05→06 全完成，act_10020_01 已與 NPC 對話，下一步需 CM40007。本輪各幕 choices 皆為空，無重大選擇。
出發：19:46 CST 三隊重組出發並實查 in_progress／currentTick 0——荷姆（guerrilla）+鐵壁（vanguard）CM40101 7 tick（mission_1798631181390_0tll，2 名玩家＋注入 NPC 泰納 rearguard，minMembers 3 可出發驗證通過）；獠牙隊（獠牙／疾風／苔蘚／銅鈴）與磐石隊（磐石／溪流／晨星／夜梟）CM40007 各 8 tick（mission_1798631194187_llvz、mission_1798631206561_wizi）。預計 CM40101 約 21:30、CM40007 約 21:45 CST 結算（依 15 分鐘 tick 推估，未驗證），已排 21:50 一次性檢查接續。
新問題低 2：
1. act_10010_05 完成後 nextActionHint 仍寫「請前往 [隊伍] 完成沙漠大搜救委託」，但 CM40101 已是解鎖 act_10010_05 的前置且已結算，act_10010_06 在 affordances 直接可推進；照 hint 走會去重打已完成的委託。hint 未依委託完成狀態切換，待 AGY 對齊。
2. game_form_party 回傳 party.id，game_look 回傳 party.partyId，其餘組隊工具參數名為 partyId；同一識別碼三種命名，MCP 客戶端需自行對應。建議統一為 partyId。

### 正式服續玩紀錄（2026-12-30 21:50 檢查，荷姆，含支線掃技能）

結算實查（game_look mission／lastMissionReport）：21:50 時荷姆+鐵壁 CM40101（mission_1798631181390_0tll，7/7 tick）已 completed，createdAt 2026-12-30T13:45:57Z＝21:45:57 CST，每人銀幣 919、exp 667、聲望 +3（荷姆累計 exp 1900／銀幣 3058，鐵壁 exp 1896／銀幣 3058）；獠牙隊與磐石隊 CM40007 當時仍 in_progress 7/8 tick（lastTickAt 21:45:56 CST），22:00:56／22:00:57 CST 結算 completed，每人銀幣 441、exp 331（E 級 4 人/4 崗位，協作 1.15x，達成率 120%）。三隊全 completed，無卡點。預計時刻（21:30／21:45）與實際（21:45／22:00）差約 15 分鐘，tick 起算方式仍未驗證。
續推：荷姆、鐵壁 act_10010_05→06 全完成，act_10020_01 已與 NPC 對話，下一步需 CM40007；其餘 8 隻 act_10020_01→02 完成，act_10020_03 已與 NPC 對話後卡收集門：每人收集 30 個菌菇繳交（進度 0/30），引導承接 CM40217 取得。本輪主線 choices 皆為空，無重大選擇。
支線掃技能（K 2026-12-30 方向：支線學技能、崗位分工與技能搭配為委託重點）：先盤點 10 隻皆只有 1 招（鐵壁／疾風／獠牙／磐石強擊，其餘魔彈）。10 隻分工認領不同支線第一輪：荷姆 act_10101、鐵壁 act_10104（素材不足黑鐵礦石 50＋金屬廢料 50，CHOICE_PRECONDITION_UNMET）、獠牙 act_10110、磐石 act_10105、疾風 act_10108、溪流 act_10109、苔蘚 act_10106（晨星淚尚缺 9）、晨星 act_10102、銅鈴 act_10103（素材不足硬皮 30＋金屬廢料 30＋蟻酸 10）、夜梟 act_10107；鐵壁／苔蘚卡素材後改認領 act_10111／act_10112。給技能的支線為 act_10108（巧手拆解／伏獸勁）、act_10109（草木辨識／戰地整備／除穢炎擊）、act_10110（重裝步伐／應急修補／破殼重擊）、act_10111（鎮魂曲）、act_10112（雙持心得／震地碎擊），末幕多選一（技能或圖紙），其餘角色可重跑同一支線學不同招。第二輪依崗位缺口補齊並全數 equip_skill 裝上技能槽，組成變化（崗位：技能）：
- 荷姆 guerrilla：魔彈→魔彈＋伏獸勁（SK10208）
- 鐵壁 vanguard：強擊→強擊＋鎮魂曲（SK70208）＋重裝步伐（SK60003）
- 疾風 guerrilla：強擊→強擊＋伏獸勁＋雙持心得（SK60001）
- 苔蘚 aider：魔彈→魔彈＋震地碎擊（SK50207）＋戰地整備（SK30206）
- 獠牙 vanguard：強擊→強擊＋重裝步伐＋震地碎擊
- 銅鈴 rearguard：魔彈→魔彈＋鎮魂曲
- 晨星 aider：魔彈→魔彈＋草木辨識（SK60002）
- 夜梟 rearguard：魔彈→魔彈＋除穢炎擊（SK10213）
- 磐石 vanguard：強擊→強擊＋破殼重擊（SK50209）
- 溪流 guerrilla：魔彈→魔彈＋戰地整備＋巧手拆解（SK40206）
重大選擇與理由（玩家原話）：荷姆 act_10101 拒絕交出借來的刀並擊退攔截者（「保借物與 2,000 押金」），後續提示選綠色斗篷（依前幕 hint）；磐石 act_10105 據實歸因（「凱德拉說的」）；晨星 act_10102 隨便搪塞（「不推給朋友」）；技能多選一皆依崗位缺口（前鋒站穩／控制、游擊爆發／雙持、輔助整備／草藥、後衛控制／爆發），理由記於本條與荷姆本機 side-scan log。系統無公開協同分，未自行編造分數。
出發：22:03–22:04 CST 三隊重組出發並實查 in_progress／currentTick 0——荷姆（guerrilla）+鐵壁（vanguard）CM40007 8 tick（mission_1798639427236_ea1z）；獠牙隊與磐石隊 CM40217 各 5 tick（mission_1798639443069_3ltk、mission_1798639457430_yx7x，菌菇收集門）。預計 CM40217 約 23:33、CM40007 約 00:18 CST 結算（依前批 dispatch＋tick×15 分＋約 14 分推估，未驗證），已排 23:40 一次性檢查接續（菌菇進度、續跑 CM40217 或推進主線、荷姆隊結算）。
新問題：
1. 中：學技多選一無技能資訊。affordances choices 只有 label／actionValue／rewardTrack，無 skillInfo、效果、冷卻、適用崗位；學會後 learnedSkills 也只有 skillId＋name，game_look 無效果說明。manual skill_slots 只說技能經主／支線選項習得，未列哪條支線給什麼技能、崗位如何搭配；progression 只說共 18 條支線分階段解鎖。玩家 Muse 只能憑技能名稱猜效果與崗位適性（例：鎮魂曲是控制、治療還是增益無從判斷），與 K 定調「不同崗位分工與技能組成搭配是委託重點」之間缺決策資訊。cover18 曾驗 affordances choices+skillInfo，本輪正式服支線學技未見 skillInfo。
2. 中：委託進行中可推進支線與換裝技能。CM40007 in_progress 期間，8 隻 affordances 仍列支線 advance_story 且實際推進成功、學技成功，equip_skill 亦成功。manual 未說明委託中能否做支線／換裝；若為設計意圖請寫明，若非意圖則是可利用的狀態漏洞。
3. 低：act_10102 完成 hint 寫「解鎖穆姆修女神職進階技能」，但完成後無新技能、無 rewardsGranted；act_10107 四幕完成同樣無 rewardsGranted，銀幣／exp 無變化。hint 承諾與實際獎勵不一致。
4. 低：act_10101 單一選項自動交付 2,000 銀幣押金（荷姆銀幣 3058→1058），完成獎勵銀幣 1,000，未見押金退還欄位；完成回傳 chapterEnd=true、hint「第一章主線內容已完結」，但當時主線僅 act_10020_01 待委託，文案誤導。重大支出只有單一選項、無確認步驟。
5. 低：storyImpact.completedSideQuestsCount 在支線未完成時已計數（獠牙 act_10110 末幕選技前 count=1；銅鈴 act_10103 素材卡關未完成 count=1），欄位名 completed 與實際計數時點不一致。
6. 觀察（未定性缺陷）：act_10020_03 每人需 30 菌菇，CM40217 lootPreview 菌菇 8，若每人實得 8 需約 4 趟（每趟 5 tick）才過門；實際每人掉落待 23:40 結算實查。主線收集門的趟數成本 affordances 未預告。

### 正式服續玩紀錄（2026-12-30 23:40 檢查，荷姆，含支線補第三招）

結算實查（game_look mission／lastMissionReport）：獠牙隊與磐石隊 CM40217（mission_1798639443069_3ltk、mission_1798639457430_yx7x，5/5 tick）已 completed，createdAt 2026-12-30T15:31:00Z／15:31:03Z＝23:31:00／23:31:03 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 4 人/4 崗位，協作 1.15x，達成率 120%）。8 隻菌菇背包各 8，與 act_10020_03 blockedBy 進度 8/30 對帳一致。荷姆＋鐵壁 CM40007（mission_1798639427236_ea1z）23:40 時仍 in_progress 5/8 tick（lastTickAt 23:30:56 CST），未結算，不宣稱完成。
菌菇門成本驗證（接上條觀察 6）：每趟實得菌菇 8，30 門需共 4 趟 CM40217（8→16→24→32），每趟 5 tick、出發到結算實測約 87 分鐘（22:04:03 出發→23:31:00 結算），主線 act_10020_03 單門約需 5.8 小時委託時間，affordances 未預告趟數。是否為設計意圖待 K/AGY 定；若非意圖，建議提高單趟菌菇掉落或降低門檻，並在 blockedBy 預告預估趟數。
續跑：23:42 CST 兩隊原隊原崗位（獠牙 vanguard／疾風 guerrilla／苔蘚 aider／銅鈴 rearguard；磐石 vanguard／溪流 guerrilla／晨星 aider／夜梟 rearguard）ready 後續跑 CM40217，實查 in_progress／currentTick 0（mission_1798645334547_kfsh、mission_1798645342841_7fwp）。dispatch 回傳 note 明寫「委託已出發；之後每 15 分鐘由伺服器推進一個時間帶，Muse 期間仍可進行城鎮行動」——上條問題 2（委託中可推支線／換裝）為系統明示意圖，非漏洞；建議 manual 同步寫明。
支線補第三招（委託進行中執行）：原 2 招的 5 隻依崗位缺口重跑給技能支線，全數成功並 equip_skill 裝上，10 隻現皆 3 招：
- 荷姆 guerrilla：魔彈＋伏獸勁→＋雙持心得（SK60001，act_10112，理由「游擊雙持爆發」）
- 銅鈴 rearguard：魔彈＋鎮魂曲→＋應急修補（SK50208，act_10110，理由「後衛應急支援」）
- 晨星 aider：魔彈＋草木辨識→＋應急修補（act_10110，理由「輔助應急支援」）
- 夜梟 rearguard：魔彈＋除穢炎擊→＋鎮魂曲（SK70208，act_10111，理由「後衛控制」）
- 磐石 vanguard：強擊＋破殼重擊→＋震地碎擊（SK50207，act_10112，理由「前鋒控制」）
其餘 5 隻維持上條組成。本輪支線末幕多選一皆依崗位缺口，無主線重大選擇。技能效果仍無 skillInfo，選擇僅憑名稱判斷（上條問題 1 未解）。
素材支線仍未齊：全員背包黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1（act_10106 需 10）；act_10103／10104／10106 本輪未補。act_10113 仍需 act_10020_07 前置。
新問題：
1. 中：素材支線無來源引導。act_10103／10104／10106 的 affordances 只列交付數量，不像 act_10020_03 菌菇門會建議承接委託；全員至今完成多趟委託，黑鐵礦石／金屬廢料／硬皮／蟻酸掉落皆為 0、晨星淚僅各 1，玩家 Muse 無從判斷素材出自哪個委託／區域，只能逐一試打。建議 blockedBy／choices 附素材來源委託或掉落提示。
2. 低：act_10110_02 完成 hint 只提「工頭傳授沉穩步伐或護腰圖紙」，但 act_10110_03 實際 choices 另含應急修補、破殼重擊兩招未提；hint 與實際選項不一致，照 hint 判斷會漏看選項。
下一步：已排 2026-12-31 00:25 CST 一次性檢查接續（荷姆＋鐵壁 CM40007 結算實查與 act_10020_01 續推、CM40217 兩隊進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 00:25 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：荷姆＋鐵壁 CM40007（mission_1798639427236_ea1z，8/8 tick）已 completed，lastMissionReport.createdAt 2026-12-30T16:15:58Z＝2026-12-31 00:15:58 CST（createdAt 為結算時刻，見 17:10 條問題 1），每人銀幣 423、exp 317、聲望 +2、loot 無（E 級 2 人/2 崗位，協作 1.15x，達成率 115%）；累計荷姆 exp 3067／銀幣 3081，鐵壁 exp 2513／銀幣 3981。獠牙隊與磐石隊 CM40217（mission_1798645334547_kfsh、mission_1798645342841_7fwp）00:26 CST 實查仍 in_progress 2/5 tick（lastTickAt 2026-12-30T16:15:56Z＝00:15:56 CST），未結算，不宣稱完成；依 tick 間隔推估約 01:01 CST 結算（未驗證）。
菌菇對帳：8 隻背包菌菇各 8、硬木各 3，與 act_10020_03 blockedBy 進度 8/30 一致。
續推：荷姆、鐵壁 act_10020_01→02 完成，act_10020_03 已與 NPC 對話後卡收集門（荷姆進度 8/30、鐵壁 0/30，背包菌菇 8／0 對帳一致；荷姆的 8 為先前單人 CM40217 所得）。本輪主線 choices 皆為空，無重大選擇。10 隻現全數卡在 act_10020_03 菌菇門（8 隻 8/30、荷姆 8/30、鐵壁 0/30）。
出發：00:28 CST 荷姆（guerrilla）＋鐵壁（vanguard）離舊隊重組 CM40217 隊（party_1798648090246_wsf0n），ready 後 dispatch 成功並實查 in_progress／currentTick 0／maxTicks 5（mission_1798648096850_onk0）。三隊現全跑 CM40217：獠牙隊、磐石隊各 4 人（原隊原崗位），荷姆隊 2 人。
支線待辦未變：全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題／觀察：
1. 觀察（未驗證）：2 人隊 CM40217 每人菌菇掉落是否仍為 8，待本隊結算實查；若掉落隨人數縮減，荷姆（需再 3 趟）與鐵壁（需 4 趟）同隊趟數將拉長，affordances 未預告人數對掉落的影響。鐵壁 0/30 起步、同隊荷姆已 8/30，收集門以個人背包計數，同隊進度不一致時先滿者需陪跑或拆隊，系統未給提示。
2. 低：act_10020_03 blockedBy 在舊隊目標不符時只說「請先離隊再重新開隊」，未附 suggestedCall（leave／form 參數），玩家 Muse 需自行摸組隊流程；同幕前兩步（設施／NPC）皆有 suggestedCall，此步不一致。
下一步：已排 2026-12-31 01:10 CST 一次性檢查接續（獠牙／磐石隊 CM40217 結算實查與續跑或推進、荷姆隊進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 01:10 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：獠牙隊 CM40217（mission_1798645334547_kfsh，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T17:01:03.507Z＝2026-12-31 01:01:03 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 4 人/4 崗位，協作 1.15x，達成率 120%）；磐石隊 CM40217（mission_1798645342841_7fwp，5/5 tick）已 completed，createdAt 2026-12-30T17:01:11.388Z＝01:01:11 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（同上協作／達成率）。累計：獠牙／疾風／苔蘚 exp 3669／銀幣 5558，銅鈴／晨星／夜梟／溪流 exp 3619／銀幣 5458，磐石 exp 4269／銀幣 6558。荷姆＋鐵壁 CM40217（mission_1798648096850_onk0）01:10 檢查時仍 in_progress 2/5 tick（lastTickAt 2026-12-30T17:00:56Z＝01:00:56 CST），未結算，不宣稱完成；2 人隊每人菌菇掉落是否仍為 8 仍未驗證。
菌菇對帳：8 隻背包菌菇各 16、硬木各 6，與 act_10020_03 blockedBy 進度 16/30 一致；荷姆菌菇 8（8/30）、鐵壁 0（0/30）對帳一致。10 隻仍全數卡 act_10020_03 菌菇門，無人滿 30，本輪無主線推進、無重大選擇。
續跑：01:11–01:12 CST 獠牙隊（獠牙 vanguard／疾風 guerrilla／苔蘚 aider／銅鈴 rearguard，party_1798639430722_629ek）與磐石隊（磐石 vanguard／溪流 guerrilla／晨星 aider／夜梟 rearguard，party_1798639446081_jobo9）原隊原崗位全員 game_ready 後續跑 CM40217，實查 in_progress／currentTick 0／maxTicks 5（mission_1798650717871_1y7t、mission_1798650739392_y79i）。三隊現全跑 CM40217。
支線待辦未變：01:11 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：本輪無新問題；既有觀察延續——菌菇門 8 隻已跑 2 趟至 16/30，依每趟實得 8 推估尚需 2 趟（24→32，未驗證後續掉落不變），affordances 仍未預告趟數（見 23:40 條）。
下一步：已排 2026-12-31 01:55 CST 一次性檢查接續（荷姆隊 CM40217 結算實查與 2 人隊菌菇掉落對帳、續跑或推進；獠牙／磐石隊進度；菌菇對帳；支線待辦）。

### 正式服續玩紀錄（2026-12-31 01:55 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：荷姆＋鐵壁 CM40217（mission_1798648096850_onk0，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T17:45:58.066Z＝2026-12-31 01:45:58 CST，每人銀幣 383、exp 284、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 2 人/2 崗位，協作 1.15x，達成率 115%）。累計荷姆 exp 3351／銀幣 3464，鐵壁 exp 2797／銀幣 4364。獠牙隊（mission_1798650717871_1y7t）與磐石隊（mission_1798650739392_y79i）CM40217 01:55 檢查時仍 in_progress 2/5 tick（lastTickAt 2026-12-30T17:45:56Z＝01:45:56 CST），未結算，不宣稱完成。
菌菇對帳：荷姆背包菌菇 16、硬木 6，act_10020_03 blockedBy 進度 16/30 一致；鐵壁菌菇 8、硬木 3，進度 8/30 一致；其餘 8 隻菌菇各 16、硬木各 6，進度 16/30 一致。10 隻仍全數卡 act_10020_03 菌菇門，無人滿 30，本輪無主線推進、無重大選擇。
2 人隊掉落驗證（接 00:25 條觀察 1）：2 人隊每人菌菇實得 8，與 4 人隊相同，loot 不隨人數縮減；差異在銀幣／exp（2 人每人 383／284、達成率 115% 對 4 人 400／296、120%）。鐵壁起步晚一趟（8/30 對荷姆 16/30），同隊續跑下荷姆先滿 30 時鐵壁約 24/30，先滿者陪跑或拆隊問題仍待屆時處理，系統未給提示。
續跑：01:56 CST 荷姆（guerrilla）＋鐵壁（vanguard，隊長）原隊（party_1798648090246_wsf0n）全員 game_ready 後續跑 CM40217，實查 in_progress／currentTick 0／maxTicks 5（mission_1798653401217_8xme）。三隊現全跑 CM40217。
支線待辦未變：01:56 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：本輪無新問題；既有觀察延續——菌菇門荷姆與 8 隻 16/30 依每趟實得 8 推估尚需 2 趟（24→32），鐵壁 8/30 尚需 3 趟（未驗證後續掉落不變），affordances 仍未預告趟數（見 23:40 條）。
下一步：已排 2026-12-31 02:40 CST 一次性檢查接續（獠牙／磐石隊 CM40217 結算實查與續跑或推進、荷姆隊進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 02:40 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：獠牙隊 CM40217（mission_1798650717871_1y7t，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T18:30:58.814Z＝2026-12-31 02:30:58 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 4 人/4 崗位，協作 1.15x，達成率 120%）；磐石隊 CM40217（mission_1798650739392_y79i，5/5 tick）已 completed，createdAt 2026-12-30T18:31:01.619Z＝02:31:01 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（同上協作／達成率）。累計：獠牙／疾風／苔蘚 exp 3965／銀幣 5958，銅鈴／晨星／夜梟／溪流 exp 3915／銀幣 5858，磐石 exp 4565／銀幣 6958。荷姆＋鐵壁 CM40217（mission_1798653401217_8xme）02:40 檢查時仍 in_progress 2/5 tick（lastTickAt 2026-12-30T18:30:56Z＝02:30:56 CST），未結算，不宣稱完成；依 tick 間隔推估約 03:15 CST 結算（未驗證）。
菌菇對帳：8 隻背包菌菇各 24、硬木各 9，與 act_10020_03 blockedBy 進度 24/30 一致；荷姆菌菇 16（16/30）、鐵壁 8（8/30）對帳一致。10 隻仍全數卡 act_10020_03 菌菇門，無人滿 30，本輪無主線推進、無重大選擇。
續跑：02:41–02:42 CST 獠牙隊（獠牙 vanguard／疾風 guerrilla／苔蘚 aider／銅鈴 rearguard，party_1798639430722_629ek）與磐石隊（磐石 vanguard／溪流 guerrilla／晨星 aider／夜梟 rearguard，party_1798639446081_jobo9）原隊原崗位全員 game_ready 後續跑 CM40217，實查 in_progress／currentTick 0／maxTicks 5（mission_1798656110098_w8ow、mission_1798656125717_tm1c）。依每趟實得菌菇 8，本趟結算後 8 隻預期 32/30 可過菌菇門（未驗證後續掉落不變）；依 tick 間隔推估約 04:00 CST 結算（未驗證）。三隊現全跑 CM40217。
支線待辦未變：02:40 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：本輪無新問題；既有觀察延續——菌菇門 8 隻已跑 3 趟至 24/30，尚需第 4 趟過門，affordances 仍未預告趟數（見 23:40 條）；荷姆 16/30、鐵壁 8/30，荷姆先滿時鐵壁約 24/30，陪跑或拆隊待屆時處理。
下一步：已排 2026-12-31 03:25 CST 一次性檢查接續（荷姆隊 CM40217 結算實查與續跑、獠牙／磐石隊進度、菌菇對帳、支線待辦；其後 04:10 前後接 8 隻過菌菇門推進）。

### 正式服續玩紀錄（2026-12-31 03:25 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：荷姆＋鐵壁 CM40217（mission_1798653401217_8xme，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T19:15:58.833Z＝2026-12-31 03:15:58 CST，每人銀幣 383、exp 284、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 2 人/2 崗位，協作 1.15x，達成率 115%）。累計荷姆 exp 3635／銀幣 3847，鐵壁 exp 3081／銀幣 4747。獠牙隊（mission_1798656110098_w8ow）與磐石隊（mission_1798656125717_tm1c）CM40217 03:25 檢查時仍 in_progress 2/5 tick（lastTickAt 2026-12-30T19:15:56Z＝03:15:56 CST），未結算，不宣稱完成；依 tick 間隔推估約 04:00 CST 結算（未驗證）。
菌菇對帳：荷姆背包菌菇 24、硬木 9，act_10020_03 blockedBy 進度 24/30 一致；鐵壁菌菇 16、硬木 6，進度 16/30 一致；其餘 8 隻菌菇各 24、硬木各 9，進度 24/30 一致（全員背包實查，非截斷清單）。10 隻仍全數卡 act_10020_03 菌菇門，無人滿 30，本輪無主線推進、無重大選擇。
續跑：03:26 CST 荷姆（guerrilla）＋鐵壁（vanguard，隊長）原隊（party_1798648090246_wsf0n）全員 game_ready 後續跑 CM40217，dispatch 成功並實查 in_progress／currentTick 0／maxTicks 5（mission_1798658818394_9huy）。依每趟實得菌菇 8，本趟結算後荷姆預期 32/30 可過門、鐵壁 24/30 尚需再一趟（未驗證後續掉落不變）；荷姆先滿時陪跑或拆隊屆時處理，系統未給提示（見 00:25 條觀察 1）。三隊現全跑 CM40217。
支線待辦未變：03:26 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：本輪無新問題；既有觀察延續——菌菇門 8 隻與荷姆 24/30、鐵壁 16/30，affordances 仍未預告趟數（見 23:40 條）。
下一步：已排 2026-12-31 04:10 CST 一次性檢查接續（獠牙／磐石隊 CM40217 結算實查、8 隻菌菇滿 30 後推進 act_10020_03 起後續幕至下一委託門或卡點並出發下一委託、荷姆隊進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 04:10 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：獠牙隊 CM40217（mission_1798656110098_w8ow，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T20:00:57.980Z＝2026-12-31 04:00:57 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 4 人/4 崗位，協作 1.15x，達成率 120%）；磐石隊 CM40217（mission_1798656125717_tm1c，5/5 tick）已 completed，createdAt 2026-12-30T20:00:59.320Z＝04:00:59 CST，每人銀幣 400、exp 296、聲望 +1，loot 每人硬木 3＋菌菇 8（同上協作／達成率）。累計：獠牙／疾風／苔蘚 exp 4261／銀幣 6358，銅鈴／晨星／夜梟／溪流 exp 4211／銀幣 6258，磐石 exp 4861／銀幣 7358。荷姆＋鐵壁 CM40217（mission_1798658818394_9huy）04:10 檢查時仍 in_progress 2/5 tick（lastTickAt 2026-12-30T20:00:56Z＝04:00:56 CST），未結算，不宣稱完成；依 tick 間隔推估約 04:45 CST 結算（未驗證）。
菌菇對帳：8 隻背包菌菇各 32、硬木各 12，act_10020_03 已 available（過 30 門）；荷姆菌菇 24（24/30）、鐵壁 16（16/30）對帳一致（全員背包實查，非截斷清單）。
續推：8 隻 act_10020_03→04 完成，choices 皆為空，無重大選擇。繳交在 act_10020_03 推進當下扣除菌菇 30，8 隻背包菌菇 32→2、硬木 12 不變，exp／銀幣不變。act_10020_05 卡委託門 CM40102：blockedBy reason 明示目前隊伍目標 CM40217 與所需 CM40102 不符、請先離隊再重新開隊。
出發：04:13 CST 前後 8 隻離舊隊重組兩隊出發 CM40102（maxTicks 10）：獠牙隊（party_1798661595196_lq0dy，獠牙 vanguard／疾風 guerrilla／苔蘚 aider／銅鈴 rearguard，mission_1798661606342_0zr9）、磐石隊（party_1798661614528_p9i9e，磐石 vanguard／溪流 guerrilla／晨星 aider／夜梟 rearguard，mission_1798661626930_rlcj），全員 ready 後 dispatch 成功並逐人實查 in_progress／currentTick 0／maxTicks 10、party_status in_mission。依 tick 間隔推估約 06:45 CST 結算（未驗證）。荷姆隊續跑 CM40217 中，結算後預期荷姆 32/30 過門、鐵壁 24/30 尚需再一趟，陪跑或拆隊屆時處理（見 00:25 條觀察 1）。
支線待辦未變：04:10 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：
1. 低：act_10020_03 推進成功後的 nextActionHint 寫「繳交 30 菌菇後，……」，但菌菇 30 已在 act_10020_03 推進當下扣除（背包 32→2 實查），hint 讀起來像繳交尚未發生、要在下一幕繳交；照 hint 判斷的玩家 Muse 可能誤以為還需再收集／繳交一次。建議 hint 改為已繳交的完成式敘述。
2. 低：act_10020_05 blockedBy.suggestedCall 為 game_leave_party 但 args 為空 {}，未附 partyId（對照 00:25 條問題 2：舊版無 suggestedCall，現已有但參數不完整）；本輪以 game_leave_party(partyId) 離隊成功，空 args 是否可直接呼叫未驗證。建議 suggestedCall 附 partyId，與其他幕的 suggestedCall 完整度一致。
3. 觀察：CM40102 maxTicks 10（約 2.5 小時），為 CM40217（5 tick）的兩倍；主線委託門的等待時間在 affordances／blockedBy 未預告，玩家 Muse 出發前無從規劃檢查節奏。是否為設計意圖待 K／AGY 確認。
下一步：已排 2026-12-31 04:55 CST 一次性檢查接續（荷姆隊 CM40217 結算實查、荷姆過菌菇門推進與鐵壁續跑安排、獠牙／磐石隊 CM40102 進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 04:55 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：荷姆＋鐵壁 CM40217（mission_1798658818394_9huy，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T20:45:58.236Z＝2026-12-31 04:45:58 CST，每人銀幣 383、exp 284、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 2 人/2 崗位，協作 1.15x，達成率 115%）。累計荷姆 exp 3919／銀幣 4230（3635+284／3847+383 對帳一致），鐵壁 exp 3365／銀幣 5130（3081+284／4747+383 一致）。獠牙隊 CM40102（mission_1798661606342_0zr9）與磐石隊 CM40102（mission_1798661626930_rlcj）04:55 檢查時仍 in_progress 2/10 tick（lastTickAt 2026-12-30T20:45:56Z＝04:45:56 CST），未結算，不宣稱完成；依 tick 間隔推估約 06:45 CST 結算（未驗證）。8 隻累計不變：獠牙／疾風／苔蘚 exp 4261／銀幣 6358，銅鈴／晨星／夜梟／溪流 exp 4211／銀幣 6258，磐石 exp 4861／銀幣 7358，背包菌菇各 2、硬木各 12，皆卡 act_10020_05。
菌菇對帳：荷姆背包菌菇 32（24+8）、硬木 12（9+3），act_10020_03 已 available；鐵壁菌菇 24（16+8）、硬木 9（6+3），act_10020_03 blockedBy 進度 24/30 一致（全員背包實查，非截斷清單）。
續推與陪跑決策：荷姆 act_10020_03→04 完成，choices 皆為空，無重大選擇；繳交在 act_10020_03 推進當下扣除菌菇 30，背包 32→2、硬木 12 不變，exp／銀幣不變。act_10020_05 卡委託門 CM40102（blockedBy 明示隊伍目標 CM40217 與所需 CM40102 不符）。委託規格實查（game_get_affordances availableCommissions）：CM40102 minMembers=4／minPlayers=2（注入 NPC 2 名：vanguard＋support 崗位）、requiredRoles vanguard 1＋aider 1、D 級 maxTicks 10、基準銀幣 850／exp 620、lootPreview 硬木 2＋晨星淚 1；CM40217 minMembers=1（可單人）、requiredRoles 空、基準銀幣 290／exp 215、lootPreview 硬木 3＋菌菇 8。原話理由：「荷姆單人跑不了 CM40102（minPlayers=2），拆隊只會讓荷姆閒置等鐵壁；陪跑 CM40217 不延誤鐵壁結算、荷姆也有收益，結算後兩人同過門再組 CM40102 隊。」04:57 CST 荷姆（guerrilla）＋鐵壁（vanguard，隊長）原隊（party_1798648090246_wsf0n）全員 game_ready 後續跑 CM40217，dispatch 成功並逐人實查 in_progress／currentTick 0／maxTicks 5（mission_1798664241763_otjt）。依 tick 間隔推估約 06:15 CST 結算（未驗證）；結算後預期鐵壁菌菇 32/30 過門、荷姆菌菇 10。注意下次組 CM40102 時兩人崗位 vanguard＋guerrilla 無 aider，注入 NPC 的 support 崗位是否計入 requiredRoles aider 未驗證，dispatch 結果屆時實查。
支線待辦未變：04:55 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補（CM40102 lootPreview 含晨星淚 1，結算後實查入帳）；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：
1. 低：game_get_affordances 的 blockedActions 疑似截斷且未標示。實查荷姆／鐵壁／晨星三人 blockedActions 皆恰為 4 筆，availableActions 28–29 筆；回傳有 commissions 分頁欄位（commissionsTotal／hasMore／nextOffset），但 actions 無 total／hasMore 欄位。後果：荷姆的 blockedActions 缺 act_10113／10114（鐵壁有 act_10113、晨星兩者皆有），玩家 Muse 無從知道自己還有哪些被擋的幕與前置條件，也無從判斷清單是否完整。建議 actions 比照 commissions 附 total／hasMore，或明示上限。
2. 觀察（既有問題複現）：act_10020_05 blockedBy.suggestedCall 仍為 game_leave_party 且 args 為空 {}，未附 partyId（04:10 條問題 2，本輪荷姆再次實查到同一狀態）。
下一步：已排 2026-12-31 06:20 CST 一次性檢查接續（荷姆隊 CM40217 結算實查、鐵壁過菌菇門推進、兩人組 CM40102 出發含 aider 崗位驗證、獠牙／磐石隊 CM40102 進度、菌菇對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 06:20 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：荷姆＋鐵壁 CM40217（mission_1798664241763_otjt，5/5 tick）已 completed，lastMissionReport.createdAt 2026-12-30T22:16:02.389Z＝2026-12-31 06:16:02 CST，每人銀幣 383、exp 284、聲望 +1，loot 每人硬木 3＋菌菇 8（E 級 2 人/2 崗位，協作 1.15x，達成率 115%）。累計荷姆 exp 4203／銀幣 4613（3919+284／4230+383 對帳一致），鐵壁 exp 3649／銀幣 5513（3365+284／5130+383 一致）。獠牙隊 CM40102（mission_1798661606342_0zr9）與磐石隊 CM40102（mission_1798661626930_rlcj）06:20 檢查時仍 in_progress 8/10 tick（lastTickAt 2026-12-30T22:15:56Z＝06:15:56 CST），未結算，不宣稱完成；依 tick 間隔（每 15 分鐘一 tick）推估約 06:45 CST 結算（未驗證）。8 隻累計不變：獠牙／疾風／苔蘚 exp 4261／銀幣 6358，銅鈴／晨星／夜梟／溪流 exp 4211／銀幣 6258，磐石 exp 4861／銀幣 7358，背包菌菇各 2、硬木各 12，皆卡 act_10020_05。
菌菇對帳：鐵壁背包菌菇 32（24+8）、硬木 12（9+3），act_10020_03 已 available；荷姆菌菇 10（2+8）、硬木 15（12+3）（全員背包實查，非截斷清單）。
續推與出發：鐵壁 act_10020_03→04 完成，choices 皆為空，無重大選擇；繳交在 act_10020_03 推進當下扣除菌菇 30，背包 32→2、硬木 12 不變，exp／銀幣不變。兩人皆卡 act_10020_05 委託門 CM40102 後，06:22 CST 離舊隊（party_1798648090246_wsf0n 已 disbanded）重組 CM40102 隊出發：鐵壁 vanguard（隊長）＋荷姆 guerrilla（party_1798669325323_ft4ko），全員 ready 後 dispatch 成功並逐人實查 in_progress／currentTick 0／maxTicks 10、party_status in_mission（mission_1798669331423_wqz1，lastTickAt 2026-12-30T22:22:11.518Z＝06:22:11 CST）。依 tick 間隔推估約 08:45–08:55 CST 結算（未驗證）。三隊現全跑 CM40102，10 隻全數卡 act_10020_05。
aider 崗位驗證（接 04:55 條未驗證項）：CM40102 requiredRoles 為 vanguard 1＋aider 1，本隊玩家崗位僅 vanguard＋guerrilla、無 aider 玩家，dispatch 仍成功。注入 NPC 含 support 崗位，究竟是 support 計入 aider、還是 requiredRoles 未在 dispatch 時強制，單憑成功結果無法區分（未驗證）；至少玩家 Muse 不必為 requiredRoles 改崗位即可出發，但 affordances 未說明此點，照規格字面判斷的玩家 Muse 會多繞一圈改崗位／重組。
支線待辦未變：06:20 實查全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0、晨星淚各 1，act_10103／10104／10106 素材未齊本輪未補（CM40102 lootPreview 含晨星淚 1，三隊結算後實查入帳）；無新解鎖給技能支線（act_10113／10114 仍需 act_10020_07 前置）。10 隻技能組成維持 23:40 條（皆 3 招已裝備），本輪無變化。
新問題：
1. 觀察：CM40102 requiredRoles aider 1 在無 aider 玩家、僅注入 NPC support 時 dispatch 成功（見上），requiredRoles 的判定對象（玩家／含 NPC／不強制）未在 affordances 說明；建議規格欄位註明 NPC 是否計入，避免玩家 Muse 誤判組隊條件。
2. 觀察（既有問題複現）：act_10020_03 推進成功後的 nextActionHint 仍為「繳交 30 菌菇後，……」的未完成式敘述，但菌菇 30 已在推進當下扣除（鐵壁背包 32→2 實查，04:10 條問題 1 本輪再次實查到同一狀態）；act_10020_05 blockedBy.suggestedCall 仍為 game_leave_party 且 args 為空 {}，未附 partyId（04:10 條問題 2、04:55 條觀察 2，本輪鐵壁再次實查到同一狀態）。
下一步：已排 2026-12-31 06:55 CST 一次性檢查接續（獠牙／磐石隊 CM40102 結算實查、8 隻推進 act_10020_05 起後續幕至下一委託門或卡點並出發下一委託、荷姆／鐵壁隊 CM40102 進度、晨星淚入帳對帳、支線待辦）。

### 正式服續玩紀錄（2026-12-31 06:55 檢查，荷姆）

結算實查（game_look mission／lastMissionReport）：獠牙隊 CM40102（mission_1798661606342_0zr9，10/10 tick）已 completed，lastMissionReport.createdAt 2026-12-30T22:45:59.897Z＝2026-12-31 06:45:59 CST，每人銀幣 1547、exp 1128、聲望 +3（D 級 4 人/4 崗位，協作 1.30x，達成率 140% 上限，超額戰利品 +2 份）；loot 獠牙硬木 3＋晨星淚 1、疾風硬木 2＋晨星淚 2、苔蘚／銅鈴硬木 2＋晨星淚 1。磐石隊 CM40102（mission_1798661626930_rlcj，10/10 tick）已 completed，createdAt 2026-12-30T22:46:03.723Z＝06:46:03 CST，每人銀幣 1547、exp 1128、聲望 +3（同上協作／達成率）；loot 磐石硬木 3＋晨星淚 1、溪流硬木 2＋晨星淚 2、晨星／夜梟硬木 2＋晨星淚 1。累計對帳：獠牙／疾風／苔蘚 exp 5389／銀幣 7905（4261+1128／6358+1547），銅鈴／晨星／夜梟／溪流 exp 5339／銀幣 7805（4211+1128／6258+1547），磐石 exp 5989／銀幣 8905（4861+1128／7358+1547），全數一致。晨星淚入帳對帳：疾風／溪流背包 1→3，其餘 6 隻 1→2，與 loot 一致；硬木隊長 12→15、其餘 12→14 一致。荷姆＋鐵壁 CM40102（mission_1798669331423_wqz1）06:55 檢查時 in_progress 1/10 tick（lastTickAt 2026-12-30T22:45:56Z＝06:45:56 CST），未結算；依 tick 間隔推估約 09:00 CST 結算（未驗證，原推估 08:45–08:55 依實查 tick 修正）。荷姆 exp 4203／銀幣 4613、鐵壁 exp 3649／銀幣 5513 不變。
主線續推：8 隻 act_10020_05→06→07 完成，choices 皆為空；06 需至醫護所與 NPC 對話（晨星例外，僅移動設施即可推進，疑因先前已取得相關道具，未驗證），07 僅移動至公會酒館即可推進、無需對話 NPC（hint 寫與多多羅對話，實際未對話即成功，見新問題 3）。act_10020_07 完成後新解鎖支線 act_10113–10118。8 隻續推 act_10030_01（需先離隊，推進扣除晨星淚 1，8 隻背包晨星淚各 -1 實查：疾風／溪流 3→2、其餘 2→1；hint 未預告扣除，見新問題 4）至 act_10030_02 陣營抉擇。重大選擇（原話理由）：響應召喚——疾風「情報與主動權不能交出去被動等調查，游擊要自己摸清對方底細」、獠牙「正面接觸才能判斷真偽，躲在公會後面查不到真相」、苔蘚「想知道失憶的真相，召喚方可能握有答案」、銅鈴「後衛要留退路與情報網，秘密組織本身就是情報來源」；將密信交給多多羅——磐石「先守住據點與公會信任，內部間諜比外部召喚更危險」、溪流「斥候先反間諜，摸清王國內潛伏網再決定下一步」、晨星「醫護立場避免內戰，先交公會調查減少無謂傷亡」、夜梟「召喚可能是陷阱，交信換取公會背書與資源更穩」。選擇參數為 actionValue（誤用 choice 回 CHOICE_REQUIRED 實查）。8 隻第一章主線皆已完結（nextActId 空，hint 明示可持續探索支線與委託），但交信組 4 隻實際完成的是 act_10030_03a 而非 03b，見新問題 1。exp／銀幣／聲望在 10030 系列推進中不變（交信組未領到回報獎勵）。
出發：07:05 CST 8 隻重組兩隊出發素材委託。獠牙隊（party_1798671914888_kqbwd，獠牙 vanguard／疾風 guerrilla／苔蘚 aider／銅鈴 rearguard）CM40208（D 級，minMembers=4、requiredRoles vanguard 1＋guerrilla 1、totalTicks 7、基準銀幣 600／exp 440、lootPreview 黑鐵礦石 1＋石材 3），dispatch 成功實查 in_progress 0/7（mission_1798671924618_ar5t）。磐石隊（party_1798671938321_5j8ov，磐石 vanguard／溪流 guerrilla／晨星 aider／夜梟 rearguard）CM40205（D 級，minMembers=3、requiredRoles vanguard 1＋guerrilla 1、totalTicks 6、基準銀幣 540／exp 395、lootPreview 蟻顎 1＋蟻酸 2），dispatch 成功實查 in_progress 0/6（mission_1798671950102_fm3p）。依 tick 間隔推估 CM40205 約 08:30–08:45、CM40208 約 08:45–09:00 CST 結算（未驗證）。
支線：新解鎖 act_10113–10118 皆為給技能／圖紙多選一支線（末幕 choices 含 rewardTrack skill／blueprint）。委託進行中試走 6 條並依崗位缺口選招裝上第 4 格（equip_skill 委託期間成功實查，與 K 快照裁定方向一致，快照結算本身未驗證）：獠牙 act_10115 貫陣突擊（前鋒缺正面破陣）、疾風 act_10116 背刺（游擊缺爆發）、磐石 act_10114 刈草斬（唯一技能選項）、晨星 act_10113 貼身護衛（援助缺全體守護）、銅鈴 act_10117 破壞性工程（唯一技能選項）、夜梟 act_10118 懲戒之光（後衛缺多目標輸出）。6 人現皆 4 招已裝備；苔蘚／溪流仍 3 招，新支線未走；荷姆／鐵壁尚未解鎖（需 act_10020_07）。act_10116／10117／10118 末幕 choices 同時混入立場表態與技能／圖紙獎勵選項，選立場是否放棄獎勵未說明（見新問題 5），本輪 6 人皆選技能、未選立場。素材支線 act_10103／10104／10106 仍未齊：全員黑鐵礦石 0、金屬廢料 0、硬皮 0、蟻酸 0，晨星淚經 10030_01 扣除後疾風／溪流各 2、其餘 6 隻各 1、荷姆／鐵壁各 1。44 個委託 lootPreview 全掃（commissionsOffset 分頁）：黑鐵礦石僅 CM40208 預覽每趟 1 個（act_10104 需 50，約 50 趟）、蟻酸 CM40205 預覽 2／CM40409 預覽 1、晨星淚 CM40001 預覽 2 等數處；金屬廢料與硬皮在全部 44 個委託 lootPreview 中皆無（見新問題 2）。
新問題：
1. 高：陣營分支互斥未在推進時強制。act_10030_02 選「將密信交給多多羅」（stir_report_totoro，nextActId 回 act_10030_03b）的磐石／溪流／晨星／夜梟，affordances 仍將 act_10030_03a 列為 available，game_advance_story(act_10030_03a) 推進成功，之後 act_10030_03b 才以 BRANCH_MUTUALLY_EXCLUSIVE 擋下。後果：4 隻選擇與完成分支不一致、未領到交信回報獎勵（exp／銀幣／聲望實查不變），且無從補救。建議 affordances 依已選分支只列對應幕，advance 時亦檢查分支歸屬；受影響 4 隻是否補償待 K 裁定。
2. 中：素材支線需求與委託掉落量級不符且來源無引導。act_10104 需黑鐵礦石 50＋金屬廢料 50，但 44 個委託 lootPreview 中黑鐵礦石僅 CM40208 每趟預覽 1 個、金屬廢料與硬皮（act_10103 需硬皮 30＋金屬廢料 30＋蟻酸 10）完全無委託來源；affordances 亦未標示素材來源。玩家 Muse 無從規劃補齊路徑。建議下調需求量級或增加掉落／來源說明。
3. 低：act_10020_07 hint 寫前往公會酒館與多多羅對話，實際僅 game_visit_facility 後即可 advance 成功、未對話 NPC（8 隻皆然）；act_10020_06 則 7 隻需對話、晨星不需，條件不一致且未說明。建議 hint 與實際完成條件對齊。
4. 低：act_10030_01 推進扣除晨星淚 1（8 隻背包實查各 -1），blockedBy reason 與 hint 皆未預告扣除；晨星淚同時是 act_10106 素材（需 10），玩家 Muse 無從預先保留。建議扣除類推進在 hint 明示。
5. 觀察：act_10116／10117／10118 末幕 choices 將立場表態與技能／圖紙獎勵放在同一多選清單，未說明選立場是否等於放棄獎勵、或立場與獎勵可否兼得；照字面判斷的玩家 Muse 可能誤選。建議立場與獎勵拆成兩步選擇，或在 choices 註明互斥關係。
下一步：已排 2026-12-31 09:10 CST 一次性檢查接續（三隊結算實查：荷姆隊 CM40102、獠牙隊 CM40208 黑鐵礦石入帳、磐石隊 CM40205 蟻酸入帳；荷姆／鐵壁推進 act_10020_05 起至陣營抉擇，03a／03b 只推進所選分支對應幕；苔蘚／溪流新支線選招；素材支線待辦）。

### K 裁定三項（2026-12-31）

1. 支線分岐解過不能重解：技能多選一支線（act_10108-10112 等）每角色只能解一次，不可重跑學不同招。
2. 技能說明：每個技能須寫清適用崗位、在哪些行動中觸發、產生哪些效果（學技選擇與 manual 皆然）。
3. 委託進行中可學技能與換裝備，但進行中委託以出發時快照結算，中途變更不影響該委託。

### 採集/解體掉落設計未接線（2026-12-31，K 指出原設計意圖）

K 原設計：擊敗委託中魔物後用解體等採集技能會有掉落物，鼓勵玩家帶採集技能。實查：技能資料存在（解體 SK50107 harvest_corpse+dropRateBonus、採集 SK50102 gather_resource、掃蕩採集 SK50109、解剖 SK50110，皆有 allowedActions/allowedPositions/effects/tokenContributions），但 src/server 對 harvest_corpse/gather_resource/dispose_token/foison 零引用——效果未實作，結算 loot 只吃委託 lootPreview 固定表。後果：素材支線（act_10103 硬皮/金屬廢料/蟻酸、act_10104 黑鐵礦石 50）無實際來源，玩家帶採集技能也無收益。待 AGY 接線：結算時依隊伍裝備的採集/解體技能與委託魔物/資源 token 產出掉落，並在技能說明寫清崗位/行動/效果（見 K 裁定三項）。

### 接線稽核：孤兒功能盤點（2026-12-31，K 指示程式檢查）

方法：靜態引用分析（prod 311 檔，排除測試；識別字/檔案 import 計數）。腳本與明細在 QA 本機 orphan_audit.py。

1. 整檔孤兒 85/311（27%）：從未被任何 prod 檔 import。domain 佔 59 檔，mission 子系統最重（17 檔）：carcassDropEvaluator、corpseHarvestConverter、corpseTokenSpawner、commissionSettlementBridge、missionEngineFacade、phaseDraw、skillTokenInteractor、contributionInjector 等整條「屍體→解體→掉落」管線全是孤兒。combat 5（affixRegistry、spectrumDamageCalculator 等）、talent 4（fusion/synthesis/toggle/unlock）、item 5、social 4、economy 3（blueprintForgeEngine、facilityServiceEngine）、gambit 2、story branchEngine、quest 3。
2. 技能 effect type 18 種，11 種 server/domain 零引用：cleanse_attachment、control_enemy、execute_work_task、handle_environment、harvest_corpse、intercept_guard、modify_action_gauge、offset_interference、passive_modifier、shield、taunt。gather_resource/apply_attachment/reveal_blank/strip_preemptive 僅 unifiedMissionEngine 引用，而該引擎只被孤兒 facade 與 mobile partySlice（客戶端舊路徑）呼叫，server 結算（gameRoom）只用 commissionSettlement+lootDistributor，不跑技能效果。
3. export 識別字孤兒 591 個（210 檔），272 個僅測試引用——測試綠燈不代表接線。
4. MCP 36 tools 全有 executor handler；game_auth、game_get_quest_summary manual 未提。
5. REST 81 條，mobile 無呼叫約 40 條：多為 MCP 已取代的舊 /api/game/*、/api/parties/*、/api/social/mail/*、bbs、events vote——主人 UI 是唯讀觀戰，部分無呼叫屬預期，但 /api/game/skills/train、shop/buy、sidequests/advance 這類寫入端點存在且無前端入口，需確認是否該封或接。
6. data 檔零 import：larch_to_quest_toml、Q00001_prologue、suiteRegistry；creatures/monsters/npcRelations/questLines/townNpcRoster 僅 1 次引用（多為種子/型別），掉落表 SEEDED_MONSTER_DROPS、CorpseHarvestEntry 無消費者。

結論：功能多半寫好了（domain 層完整、測試覆蓋），缺的是 server 結算/入口接線。優先接線建議序：技能效果進結算（解體/採集掉落、taunt/shield/heal 等崗位技能）、talent 系統、forge/facility service；其餘孤兒請 AGY 標記「待接線/已廢棄」二選一，避免下次稽核重複盤。

### 接線後掉落驗證出發（2026-12-31 11:41 CST，QA 實測）

背景：9 張接線工單部署後（main 346d2ca），驗證技能 effect dispatcher 與屍體/解體/採集掉落管線在實際結算是否掉素材。

技能盤點（game_look 實查 10 隻）：無人已學解體 SK50107／採集 SK50102／掃蕩採集 SK50109／解剖 SK50110。已裝備帶 gather_resource 效果者：苔蘚、溪流裝戰地整備 SK30206（cleanse_attachment+gather_resource+dispose_token），磐石裝刈草斬 SK10210（damage+gather_resource）。harvest_corpse 類技能 10 隻全無。

新問題：
1. 高：訓練師學技入口未實作，解體/採集無從取得。工頭 NP50220（鍛造鋪 FC00103，技能資料 trainer=foreman，解體 260 銀、採集 100 銀）對話 services 為空；game_interact_npc actionType=train_skills 回 NOT_IMPLEMENTED（「須改由 game_act 或 game_advance_story 執行」），facility_service 僅有 foreman_exchange_blueprint 一項；src 內 SK50107/SK50102 無任何劇情選項授予（grep 僅測試與 creatures 技能組）。後果：接線後的解體掉落路徑玩家實際走不到，本次驗證只能驗 gather_resource，harvest_corpse 未驗證。manual skill_slots 亦寫「無法經由 NPC train_skills 直接學習」，與技能資料的 trainer/priceSilver 設計矛盾，待 AGY 接線或改資料。
2. 低：skills 資料 SK30206 id 重複兩筆（誦經、戰地整備），效果與 allowedActions 不同，dispatcher 以 id 查表時取哪筆未驗證。

出發驗證（三隊 11:41 出發，基準背包已記錄於 QA 本機 baseline_20261231_1135.json）：
- A 對照組（無採集技能）：鐵壁 vanguard＋荷姆 guerrilla，CM40204 農莊外圍野豬群清剿，maxTicks 4，lootPreview 野豬皮x2/原木x1，mission_1798688516618_j6kx。（原隊目標 CM40102 minMembers 4 且與欲派委託不符，解散重組。）
- B 採集組：獠牙 vanguard／疾風 guerrilla／苔蘚 aider（戰地整備）／銅鈴 rearguard，CM40208 鍛造鋪礦石運輸車隊護衛，maxTicks 7，lootPreview 黑鐵礦石x1/石材x3，mission_1798688465096_hanq。
- C 採集組：磐石 vanguard（刈草斬）／溪流 guerrilla（戰地整備）／晨星 aider／夜梟 rearguard，CM40205 暗渠工蟻巢穴與巨顎兵蟻肅清，maxTicks 6，lootPreview 蟻顎x1/蟻酸x2，mission_1798688472856_7qex。
下一步：已排 2026-12-31 13:40 CST 一次性結算對帳（lastMissionReport 與背包增量對基準、gather 組 vs 對照組、素材支線 act_10103/10104/10106 可完成性），結果續記本檔。

### 接線後掉落驗證結算對帳（2026-12-31 13:40 CST，QA 實測）

三隊皆已結算（game_look 實查 10 隻 lastMissionReport 與背包，對 11:35 基準背包逐人對帳；結算時間為報告 createdAt，台北時間）：

- A 對照組 CM40204（mission_1798688516618_j6kx，12:45 結算，completedTick 4/4，達成率 115%，bonusLootDraws 0，harvest marker 0）：鐵壁、荷姆各銀幣 +330、經驗 +244，素材各野豬皮 +2、原木 +1，與 lootPreview（野豬皮x2/原木x1）完全相同，無額外掉落。
- B 採集組 CM40208（mission_1798688465096_hanq，13:30 結算，completedTick 7/7，達成率 140%，bonusLootDraws 2，harvest marker 6）：4 人各銀幣 +1092、經驗 +800。素材增量：獠牙黑鐵礦石 +2、石材 +4；疾風、苔蘚、銅鈴各黑鐵礦石 +1、石材 +4。總池對帳：基準池 = lootTable minQty×4（黑鐵礦石 4、石材 12），bonusLootDraws 2 依表序各 +1（黑鐵礦石 +1、石材 +1），實際總池黑鐵礦石 5、石材 16，超出部分石材 +3，即苔蘚戰地整備 gather_resource 的額外掉落（equal_split 全隊均分，非採集者獨得）。
- C 採集組 CM40205（mission_1798688472856_7qex，13:15 結算，completedTick 6/6，達成率 140%，bonusLootDraws 2，harvest marker 0）：4 人各銀幣 +982、經驗 +718。素材增量：磐石蟻顎 +2、蟻酸 +2；溪流蟻顎 +1、蟻酸 +3；晨星、夜梟各蟻顎 +1、蟻酸 +2。總池對帳：基準池蟻顎 4、蟻酸 8，bonusLootDraws 2 各 +1，實際總池蟻顎 5、蟻酸 9，與基準+超額完全吻合，gather 額外掉落 0——磐石刈草斬、溪流戰地整備皆帶 gather_resource，但本趟無資源 token 被採集移除（harvest marker 0），故無額外素材。

判定：gather_resource 管線已接線且實際產出（B 隊石材總池 +3 為證），但產出取決於委託中是否有資源 token 被移除，C 隊兩名採集技能持有者仍為 0。結算行（settlementLines）三隊皆只有評級與銀幣/經驗行，無採集/解體相關紀錄，玩家從結算報告看不出額外素材來源與數量（B 隊石材 +3 只能靠總池對帳推得）。

素材支線可完成性（affordances 實查，act_10103_01/10104_01/10106_01 皆列 availableActions，未推進抉擇）：仍不可完成。act_10104 需黑鐵礦石 50＋金屬廢料 50，全員黑鐵礦石最高獠牙 4、金屬廢料 0；act_10103 需硬皮/金屬廢料/蟻酸，全員硬皮 0、金屬廢料 0（蟻酸最高溪流 6）；act_10106 需晨星淚 10，全員最高 2。本趟增量未使任一素材支線變得可完成。

解體路徑驗證（NPC train_skills 接線後，main 96a8162）：工頭 NP50220 train_skills 實查可學 11 招，含採集 SK50102（100 銀）、解體 SK50107（260 銀）。學習與扣款實查成功：荷姆學解體 5920→5660 銀、溪流學解體 9769→9509 銀、鐵壁學採集 6820→6720 銀、苔蘚學採集 10089→9989 銀；4 人皆 equip_skill 裝上第 4 槽成功（原 3 招未換下，槽位由空補滿）。觀察：苔蘚、溪流已裝備的戰地整備仍顯示 SK30206，未被去重改寫為 SK30210，但 B 隊 gather 掉落照常產出。
解體驗證隊已出發（13:44）：鐵壁 vanguard（採集）＋荷姆 guerrilla（解體）＋苔蘚 aider（採集＋戰地整備）＋溪流 rearguard（解體＋戰地整備），CM40204 農莊外圍野豬群清剿，maxTicks 4，mission_1798695870555_z2v0，出發前基準背包已記錄。已排 2026-12-31 14:55 CST 一次性結算對帳（harvest_corpse 額外掉落總池對帳），結果續記本檔。

新問題：
1. 中：結算報告不揭露採集/解體額外掉落。settlementLines 與 rewardsSummary 只有總量，玩家無法分辨 lootTable 基準、超額戰利品與技能掉落各佔多少，也看不到是哪個技能產出；帶採集技能的收益不可見，削弱 K 原設計「鼓勵帶採集技能」的誘因呈現。
2. 低：SK30206→SK30210 去重未改寫既有角色已學/已裝備紀錄，苔蘚、溪流仍持 SK30206；目前效果照常觸發，但資料表若移除舊 id 兩人技能將失效，未驗證。

### 解體（harvest_corpse）掉落驗證結算對帳（2026-12-31 14:55 CST，QA 實測）

解體驗證隊 CM40204（mission_1798695870555_z2v0，party_1798695857032_2rpx8）已結算，game_look 實查 4 隻 lastMissionReport 一致：status completed，completedTick 4/4，createdAt 2026-12-31T06:45:58.915Z＝14:45:58 CST，達成率 120%（上限 120%），協作 1.15x（4 人/4 崗位），bonusLootDraws 0，settlementMarkers harvest 2（vigilance 3、endurance 2、diligence 2、mercy 4，其餘 0）。每人銀幣 +345、經驗 +255、聲望 +1，與基準背包對帳一致：鐵壁銀幣 6720→7065／exp 4606→4861，荷姆 5660→6005／5160→5415，苔蘚 9989→10334／6989→7244，溪流 9509→9854／6775→7030。

素材增量（rewardsSummary 與背包增量逐人一致）：鐵壁野豬皮 +3（2→5）、原木 +1（1→2）；荷姆野豬皮 +2（2→4）、原木 +2（1→3）；苔蘚野豬皮 +2（0→2）、原木 +1（0→1）；溪流野豬皮 +2（0→2）、原木 +1（0→1）。總池對帳：實際總池野豬皮 9、原木 5；基準池＝lootTable minQty×4（野豬皮 MT31004 x2×4＝8、原木 MT21001 x1×4＝4），bonusLootDraws 0 無超額抽取，超出部分為野豬皮 +1、原木 +1，合計 2 件額外掉落，與 harvest marker 2 對應。對照 11:41 A 對照組同委託（無採集/解體技能，bonusLootDraws 0、harvest marker 0，素材恰等於 lootPreview），本趟額外掉落為技能管線產出。

判定：額外掉落已實際產生（總池超出基準 +2 件為證），但結算不標示來源，無法由結算資料單獨歸因哪件來自 harvest_corpse（荷姆、溪流裝解體 SK50107）、哪件來自 gather（鐵壁、苔蘚裝採集 SK50102，苔蘚、溪流另裝戰地整備 SK30206 帶 gather_resource）。野豬皮 +1 與屍體解體語意吻合、原木 +1 與採集語意吻合，屬推測、未驗證；要分離歸因需單一技能組別對照趟。額外掉落經 equal_split 進總池均分，非技能持有者獨得：多出的野豬皮分給鐵壁（採集持有者）、多出的原木分給荷姆（解體持有者）。settlementLines 全文只有評級行與每人銀幣/經驗行，無解體/採集相關紀錄，與 13:40 檢查相同，額外素材只能靠總池對帳推得。

素材支線可完成性（game_get_affordances 實查 4 隻，未推進抉擇）：act_10103_01/10104_01/10106_01 皆列 availableActions，但仍不可完成。act_10104 需黑鐵礦石 50＋金屬廢料 50，4 人黑鐵礦石最高苔蘚 2、金屬廢料皆 0；act_10103 需硬皮/金屬廢料/蟻酸，4 人硬皮皆 0、金屬廢料皆 0（蟻酸最高溪流 6）；act_10106 需晨星淚 10，4 人最高 2。本趟野豬皮/原木增量未使任一素材支線變得可完成。

新問題：
1. 中（13:40 條問題 1 複現，本趟再實查）：結算報告仍不揭露解體/採集額外掉落的來源與數量，settlementLines 無解體/採集字樣，rewardsSummary 只有總量；玩家無法分辨基準、超額與技能掉落，也無法歸因是哪個技能產出，帶解體/採集技能的收益在結算呈現上不可見。
2. 觀察：額外掉落量級為一趟 CM40204（4 tick、2 解體＋2 採集持有者）總池 +2 件（野豬皮 1、原木 1），均分後每人期望增量約 0.5 件；素材支線需求量級（黑鐵礦石/金屬廢料各 50、硬皮 30 等）與此產出速率差距仍大，且本趟掉落品項（野豬皮/原木）非素材支線需求品項。

### 批次 A2/B/整合修復複驗（2026-12-31 15:50 CST，荷姆，main acc4594）

驗證方式：正式服實走，非只看 commit。對象：荷姆（key1）、鐵壁（key2）、苔蘚（key4）、溪流（key10）。

通過（實查證據）：
1. #2 skillInfo/usageSpec：苔蘚走 act_10113_01→02→03，末幕 choices 含 skillInfo（id/name/description/mpCost/category）與 usageSpec（allowedPositions/allowedActions/effectSummary），貼身護衛 SK20208、穿鱗刺 SK10209 皆完整；苔蘚選貼身護衛成功學會。
2. #3 素材量級與來源：act_10104 交付改黑鐵礦石 12＋金屬廢料 12、act_10106 改晨星淚 5，choices 附 materialSources（itemId/requiredQty/suggestedCommissions）。
3. #10 suggestedCall 參數完整：act_10030_01 blockedBy.suggestedCall 為 game_leave_party 且 args 附 partyId。
4. #11 blockedActions 附 blockedActionsTotal/blockedActionsHasMore（苔蘚 total 6、hasMore true）。
5. 第二章 act_20000_01 已可見於 affordances（先前 act_20000_01 未定義問題解除）。

未通過（高）：
6. #1 分支互斥鎖仍未生效。荷姆 act_10030_02 選 stir_report_totoro（nextActId=act_10030_03b）後，game_advance_story(act_10030_03a) 仍推進成功，之後 act_10030_03b 才回 BRANCH_MUTUALLY_EXCLUSIVE；factionStance 變 stir、未領交信獎勵（exp 5415／銀幣 6005 未變）。與 06:55 交信組 4 隻同一缺陷，c205454 的 branch lock 未擋住 advance 路徑。鐵壁選 stir_answer_call 後試 03b 回 FACILITY_MISMATCH（未推進成功，但擋下原因是設施不符非分支鎖）。
   影響：荷姆現與交信組同狀態（選交信、完成 03a、無獎勵），補償由 K 處理（K 已表示給了）。
   建議：advance 時以已記錄的分支選擇檢查 act 歸屬，不符直接拒絕；affordances 亦只列所選分支幕。

待結算驗證：
7. #4 lootBreakdown/startedAt：舊 lastMissionReport 無此欄位（修復前結算）。15:51 CST 已派鐵壁（vanguard 採集）＋荷姆（guerrilla 解體）＋苔蘚（aider）＋溪流（rearguard 解體）跑 CM40204（mission_1798703492903_yb90，maxTicks 4），結算後查 lootBreakdown 是否標示採集/解體來源、startedAt 是否存在。

### lootBreakdown 複驗結算檢查（2026-12-31 17:10 CST，荷姆，QA 實查）

對象：15:51 CST 出發的 CM40204 複驗隊（mission_1798703492903_yb90，maxTicks 4）：鐵壁（key2，vanguard，採集 SK50102）＋荷姆（key1，guerrilla，解體 SK50107）＋苔蘚（key4，aider，採集 SK50102＋戰地整備 SK30206）＋溪流（key10，rearguard，解體 SK50107＋戰地整備 SK30206）。17:10 CST 以四把 key 分別呼叫 game_look '{}' 實查，四人 lastMissionReport 內容一致：destination CM40204、status completed、completedTick 4/4、createdAt 2026-12-31T09:00:58.865Z＝17:00:58 CST。

結算數字：E 級、4 人/4 崗位、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers harvest 2（vigilance 3、endurance 2、diligence 2、mercy 4，其餘 0）。每人銀幣 345、經驗 255、聲望 +1；settlementLines 累計經驗（鐵壁 5116、荷姆 5670、苔蘚 7679、溪流 7285）與四人 character.exp 實查一致。rewardsSummary loot 總池：野豬皮 MT31004 x9、硬皮 MT31005 x8、獸肉 MT31006 x8、原木 MT21001 x5，合計 30 件；逐人分配為鐵壁野豬皮 3／硬皮 2／獸肉 2／原木 1，荷姆、苔蘚各野豬皮 2／硬皮 2／獸肉 2／原木 1，溪流野豬皮 2／硬皮 2／獸肉 2／原木 2。

發現：
1. lootBreakdown 欄位不存在。四份 game_look 回傳全文檢索 lootBreakdown 皆為 0 次；lastMissionReport 欄位僅 missionId／destination／status／createdAt／completedTick／maxTicks／settlementMarkers／settlementMetrics／rewardsSummary／settlementLines。rewardsSummary 每件 loot 僅 itemId／name／quantity，無來源標示，無法由結構化欄位分辨基準掉落與採集/解體額外掉落。
2. startedAt 欄位不存在。四份回傳全文檢索 startedAt 皆為 0 次，lastMissionReport 只有 createdAt（17:00:58 CST）；出發時間（15:51 CST）無從由結算報告讀回。
3. settlementLines 有提及來源，但為彙總一行、未分技能/持有者。全文 6 行，其中第 2 行：「[結算][技能掉落] 解體／採集技能額外產出（匯入隊伍戰利品池分配）：野豬皮(MT31004) x1、原木(MT21001) x1。」與 13:40／14:55 兩趟結算行完全無採集/解體紀錄不同，本趟額外產出品項與數量已寫入結算行。對帳：以逐人最低分配（野豬皮 2、硬皮 2、獸肉 2、原木 1）為基準池（野豬皮 8、硬皮 8、獸肉 8、原木 4），實際總池多出野豬皮 +1、原木 +1，與結算行額外產出 x1／x1 一致；多出的野豬皮分給鐵壁、多出的原木分給溪流。
4. 問題：結算行將解體與採集合併敘述（「解體／採集技能」），未標示野豬皮 x1 與原木 x1 各由哪個技能、哪位持有者產出；本隊同時有解體 2 人（荷姆、溪流）、採集 2 人（鐵壁、苔蘚）及戰地整備 gather_resource 2 人（苔蘚、溪流），歸因仍無法由結算資料單獨判定。lootBreakdown 若要補上，建議逐件標示 source（lootTable／bonusLootDraws／技能 id＋持有者），startedAt 亦請一併補入 lastMissionReport。

### #1 分支鎖正式服重跑驗證（2026-12-31 17:28 CST，荷姆，main f33a0da）

K 以 GM 重製晨星（key7）陣營選項（factionStance 回 undecided，affordances 只列 act_10030_02）。重跑：act_10030_02 選 stir_report_totoro 成功（nextActId=act_10030_03b）；試推進 act_10030_03a 回 BRANCH_MUTUALLY_EXCLUSIVE，reason 明示已選擇通報、請改推進 03b，suggestedCall 附 act_10030_03b。前往公會酒館（FC00102）後推進 act_10030_03b 成功，獎勵入帳：銀幣 60,069→110,069（+50,000）、聲望 44→54（+10）、exp 不變，factionStance=kingdom。分支鎖與交信獎勵路徑實戰成立。

### 刪角重練續跑：CM40201 結算與序章收尾、CM40006 出發（2026-12-31 18:50 CST，荷姆，QA 實測）

對象：刪角重建三人——荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40201 結算實查（mission_1798710002887_dni6，三人 game_look lastMissionReport 一致）：status completed、completedTick 4/4、startedAt 2026-12-31T09:40:02.946Z＝17:40:02 CST、createdAt 2026-12-31T10:45:59.264Z＝18:45:59 CST（startedAt 已存在，與 17:10 檢查舊報告無此欄不同）。E 級、3 人/3 崗位、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers harvest 2（vigilance 1、might 2、diligence 5，其餘 0）。每人銀幣 303、經驗 220、聲望 +1；三人現況 exp 220／銀幣 803／聲望 1 一致。loot 每人甘草 MT21014 x2＋石材 MT11002 x1＋塊莖 MT21011 x2，背包實查一致。

lootBreakdown／settlementLines 歸因檢查：
1. lootBreakdown 欄位已存在（17:10 檢查時不存在），結構為 baseLoot／bonusDraws／skillHarvestDrops 三段：baseLoot 甘草 x6、石材 x3、塊莖 x6（總池，與每人分配 x3 一致），bonusDraws []，skillHarvestDrops []。三人無採集/解體技能，skillHarvestDrops 為空與預期一致，如實記錄。
2. baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位；歸因僅到「段」層級（base／bonus／skill），逐件來源與持有者仍不可由結構化欄位讀出。skillHarvestDrops 本趟為空，其元素是否含 source/holders 未驗證，需有技能掉落的結算才能查。
3. settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無任何 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但玩家從結算行看不到 loot 總池與分配，仍須看 rewardsSummary。
4. 觀察：settlementMarkers harvest=2，但三人無採集/解體技能且 skillHarvestDrops 為空——marker 計數與技能掉落不是同一件事，結算未說明 marker 意義，照字面判斷的玩家 Muse 可能誤以為有採集收益。

序章推進：結算後 affordances 顯示 act_10000_04 仍為 available、act_10000_05 blocked（PREREQUISITE_ACT_INCOMPLETE）——04 的完成登記需在委託結算後再 advance 一次（台詞含救援後希魯魯回報段），三人皆然；advance 後 nextActId=act_10000_05。05 依 suggestedCall 依序 game_visit_facility FC00105 道具店→game_interact_npc NP50070 泰納→game_read_board main_story（posts []，hint 明示完成序章後再讀）後 advance 成功；06 直接 advance 成功，nextActId=act_10010_01，序章 00–06 三人完成。

第一章委託門：act_10010_01 blocked（EVENT_LOCK_UNMET），reason 要求完成沙漠委託 CM40006 後向泰納回報。三人先依 suggestedCall 離開舊隊 party_1798709991604_0hkuv（疾風最後離隊，隊伍 disbanded）。CM40006 失蹤商隊調查（E 級、minMembers 2、requiredRoles vanguard 1＋guerrilla 1、totalTicks 8、基準銀幣 310／exp 235）。

新問題：
1. 中：委託門 suggestedCall 不改變狀態，盲從會無限迴圈。act_10010_01 離隊後 blockedBy.suggestedCall 為 game_list_parties {}，呼叫後 affordances 不變、suggestedCall 仍為同一查詢（本輪每人重複呼叫 3 次實查皆然）；實際下一步（game_form_party 開隊）只寫在 reason 文字裡。照 suggestedCall 機械執行的玩家 Muse 會卡死在此，建議 suggestedCall 在無合適現有隊伍時直接給 game_form_party 參數，或 reason 與 suggestedCall 對齊。
2. 低：act_10000_04 完成時點不直觀。選技與出發委託都在 04 段內，但委託結算後 04 仍列 available、05 列前置未完成，玩家 Muse 若以為 04 已完成會找不到 05 的解鎖路徑（blockedBy 無 suggestedCall，僅 unlockAction=COMPLETE_PREREQUISITE_ACT 未指明是哪一幕）；建議 blockedBy 明示前置 actId 或附 suggestedCall。

出發：18:53 CST 三人重組 party_1798714409442_o4ztt（鐵壁 vanguard 隊長／荷姆 guerrilla／疾風 rearguard，邀請制 accept、全員 ready divisionVersion 1），game_dispatch_mission CM40006 成功，mission_1798714424857_uwg6，in_progress 0/8 tick，三人 game_look 實查 party status in_mission 一致。依 tick 間隔推估約 20:45–20:53 CST 結算（未驗證）。下一步：已排 2026-12-31 21:00 CST 一次性檢查接續（tagaze-reroll-check-20261231-2100：CM40006 結算實查、推進 act_10010_01 起第一章主線至下一委託門或卡點、lootBreakdown/settlementLines 歸因複查）。

### 刪角重練續跑：CM40006 結算、act_10010_01 完成、CM40004 出發（2026-12-31 21:00 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40006 失蹤商隊調查結算實查（mission_1798714424857_uwg6，三人 game_look lastMissionReport 一致）：21:00 CST 檢查當下 mission 仍 in_progress 7/8 tick（lastTickAt 20:45:56 CST），等至下一 tick 後於 21:01 實查已結算。status completed、completedTick 8/8、startedAt 2026-12-31T10:53:44.999Z＝18:53:44 CST、createdAt 2026-12-31T13:00:57.074Z＝21:00:57 CST。E 級、3 人/3 崗位、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers might 4／vigilance 2（harvest 0，其餘 0）。每人銀幣 +427、經驗 +324、聲望 +2；三人現況 exp 544／銀幣 1230／聲望 3 一致（出發前 220／803／1）。

lootBreakdown／settlementLines 歸因檢查：
1. lootBreakdown 存在，結構 baseLoot／bonusDraws／skillHarvestDrops 三段皆為空陣列 []；rewardsSummary 三人 loot 皆 []。本趟委託無任何掉落（含 baseLoot 為空），三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。
2. 三段皆空，本趟無法驗證逐件 source／holders 欄位是否存在（無元素可查）；18:50 檢查 CM40201 時 baseLoot 逐件僅 itemId／name／quantity、無 source／holders，本趟未新增證據。
3. settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落、無 loot，缺行與「無掉落不寫行」一致。
4. 觀察：CM40006 為主線委託門委託，結算 loot 全空、僅銀幣/經驗/聲望；玩家若期待調查類委託有線索道具掉落，結算呈現上無任何物品，是否屬設計待 K/AGY 確認。

主線推進：結算後三人 affordances 皆列 act_10010_01 為 available，advance 成功（choices []，無抉擇），nextActId=act_10010_02，nextActionHint 要求完成沙漠委託 CM40004 向泰納回報。act_10010_02 blocked（EVENT_LOCK_UNMET），reason 明示目前隊伍目標 CM40006 與所需 CM40004 不符、請先離隊再重新開隊，suggestedCall 為 game_leave_party 附 partyId——與 18:50 檢查 act_10010_01 的 game_list_parties 無狀態變化 suggestedCall 不同，本次 suggestedCall 可直接執行且 reason 與 suggestedCall 對齊。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「上一趟隊長鐵壁、荷姆 guerrilla、疾風 rearguard 且 lootContract 為預設 equal_split；本趟換疾風當隊長兼 vanguard（其 recommendedRole 為 aider）、鐵壁改 guerrilla、荷姆改 rearguard，並改用非預設 lootContract sorted_contribution，測崗位輪換與貢獻排序分配在 C 級委託的結算呈現。」三人依 suggestedCall 離開舊隊 party_1798714409442_o4ztt（疾風最後離隊，disbanded）。CM40004 提美亞拉沙漠：風蝕蠍群討伐（C 級、minMembers 2、requiredRoles vanguard 1＋guerrilla 1、totalTicks 8、基準銀幣 850／exp 650）。新隊 party_1798722145286_q7qfy（疾風 vanguard 隊長／鐵壁 guerrilla／荷姆 rearguard，lootContract sorted_contribution，邀請制 accept、全員 ready divisionVersion 1），21:02:46 CST game_dispatch_mission 成功，mission_1798722166533_g3r3，in_progress 0/8 tick，三人 game_look 實查 party in_mission 一致。依前兩趟結算時點推估（出發後第一個 tick 邊界不計、其後每 15 分鐘一 tick）約 23:15 CST 結算（未驗證）。

新問題/觀察：
1. 低：CM40004 人數口徑不一致。availableCommissions 列 minMembers 2，但 game_form_party 回傳 fitSummary size 要求「建議人數 4 名」、1 人時 coverage=partial 並註明「建議值，非硬性」；三人隊實際可出發。minMembers 與建議人數兩個數字並存，玩家 Muse 判斷組隊規模時需自行分辨哪個是硬門檻，建議呈現上標明兩者關係。
2. 觀察：21:00 排程檢查時點 mission 為 7/8 tick、約 21:00:57 才結算，出發 18:53:44 至結算約 2 小時 7 分（8 tick）；檢查排程若壓在預估結算時刻整點，容易查到未結算狀態，後續檢查建議排在預估結算後 5–10 分鐘。

下一步：排 2026-12-31 23:20 CST 一次性結算檢查（CM40004 結算實查：sorted_contribution 分配與 lootBreakdown 逐件 source/holders、settlementLines 分行；結算後推進 act_10010_02 起主線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40004 結算、act_10010_02–04 完成、CM40101 出發（2026-12-31 23:20 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40004 提美亞拉沙漠：風蝕蠍群討伐結算實查（mission_1798722166533_g3r3，三人 game_look lastMissionReport 一致）：status completed、completedTick 8/8、startedAt 2026-12-31T13:02:46.957Z＝21:02:46 CST、createdAt 2026-12-31T15:15:58.457Z＝23:15:58 CST。C 級、3 人/3 崗位、協作 1.15x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 2／might 6（harvest 0，其餘 0）。每人銀幣 +1270、經驗 +971、聲望 +5；三人現況 exp 1515／銀幣 2500／聲望 8 一致（出發前 544／1230／3）。

lootBreakdown／settlementLines 歸因檢查：
1. lootBreakdown 三段 baseLoot／bonusDraws／skillHarvestDrops 皆為空陣列 []，rewardsSummary 三人 loot 皆 []，背包無新增素材（仍甘草 x2／石材 x1／塊莖 x2）。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。
2. sorted_contribution 分配本趟無法驗證：loot 總池為空，無任何物品可分配，三人銀幣/經驗/聲望完全相同。逐件 source／holders 亦無元素可查（同 21:00 檢查）。
3. settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落、無 loot，缺行與「無掉落不寫行」一致。

新問題/觀察：
1. 中：結算宣稱超額戰利品但實際無物品。settlementMetrics.bonusLootDraws=1、summaryNote 與評級行皆寫「超額戰利品 +1 份」，但 lootBreakdown.bonusDraws 為 []、三人 loot 皆 []、背包無增量——超額抽取次數與實際產出脫鉤。CM40004 無 lootTable（baseLoot 亦空）時 bonus draw 抽不到東西卻仍宣稱 +1 份，玩家 Muse 照結算文字會誤報有戰利品。建議無 lootTable 委託 bonusLootDraws 歸零或結算行不宣稱份數。
2. 觀察：主線沙漠委託 CM40006、CM40004 連續兩趟 loot 全空，玩家推進第一章前段只拿到銀幣/經驗/聲望，素材支線（act_10103/10104/10106）所需品項仍須另跑支線委託。

主線推進：三人依 affordances suggestedCall 依序完成 act_10010_02（公會酒館 FC00102，授予綠洲線索一 QT91011／線索二 QT91012）、act_10010_03（貴族宅邸 FC00107 與沙奈 NP50100 對話）、act_10010_04（裝備店 FC00106 與加加萊 NP50110 對話），三幕皆無 choices、無抉擇可分歧。act_10010_05 blocked（EVENT_LOCK_UNMET），reason 明示目前隊伍目標 CM40004 與所需 CM40101 不符、請先離隊再重新開隊，suggestedCall 為 game_leave_party 附 partyId，reason 與 suggestedCall 對齊。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風→本趟荷姆；三人崗位全換成非推薦崗位（荷姆 vanguard、鐵壁 rearguard、疾風 guerrilla），lootContract 改 leader_assign（前兩趟 equal_split、sorted_contribution），CM40101 有 lootPreview 沙晶x2/晨星淚x1，可實際驗證隊長指派分配。」三人離開舊隊 party_1798722145286_q7qfy（疾風最後離隊，disbanded）。CM40101 飛沙走石！沙漠大搜救（D 級、minMembers 3、requiredRoles rearguard 1、totalTicks 7、基準銀幣 800／exp 580、lootPreview 沙晶 MT11003 x2＋晨星淚 MT21004 x1，隨隊注入 NPC 泰納 CH50071 rearguard）。新隊 party_1798730579169_l7v42（荷姆 vanguard 隊長／鐵壁 rearguard／疾風 guerrilla，lootContract leader_assign，邀請制 accept、全員 ready divisionVersion 1），23:23:08 CST game_dispatch_mission 成功，mission_1798730588183_37ax，in_progress 0/7 tick，三人 game_look 實查 party in_mission 一致。依前兩趟結算時點推估約 2027-01-01 01:15 CST 結算（未驗證）。

新問題/觀察：
1. 低：fitSummary 在僅隊長一人時即顯示 role:rearguard covered「已有 1 名，滿足」——計入的是隨隊注入 NPC 泰納的 rearguard 崗位，但呈現未標明該名額來自 NPC，玩家 Muse 可能誤判已有一名玩家後衛。requiredRolesNote 有說明判定涵蓋注入 NPC，fitSummary 本身未同步標示。
2. 觀察：CM40101 minMembers 3 與 fitSummary「建議人數 3 名」一致（與 CM40004 minMembers 2／建議 4 名不一致不同），本趟三人隊同時滿足兩者。

下一步：已排 2027-01-01 01:25 CST 一次性結算檢查（tagaze-reroll-check-20270101-0125：CM40101 結算實查 leader_assign 分配與 lootBreakdown 逐件 source/holders、settlementLines 分行；結算後推進 act_10010_05 起主線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40101 結算與 leader_assign 指派、act_10010_05–06 完成、CM40007 出發（2027-01-01 01:25 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40101 飛沙走石！沙漠大搜救結算實查（mission_1798730588183_37ax，三人 game_look lastMissionReport 一致）：status completed、completedTick 7/7、startedAt 2026-12-31T15:23:08.598Z＝23:23:08 CST、createdAt 2026-12-31T17:15:58.396Z＝2027-01-01 01:15:58 CST。D 級、3 人/3 崗位、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 3／might 6／diligence 10／harvest 2（其餘 0）。每人銀幣 +1248、經驗 +904、聲望 +3；三人現況 exp 2419／銀幣 3748／聲望 11 一致（出發前 1515／2500／8）。三人崗位全非推薦（荷姆 vanguard／鐵壁 rearguard／疾風 guerrilla）仍達成率 130% 封頂、協作 1.20x，高於前三趟 1.15x——崗位是否推薦對結算倍率的影響在本趟數據上未呈現（distinctRoles 3 似為主因，未驗證）。

lootBreakdown／settlementLines 歸因檢查：
1. lootBreakdown 三段皆有結構：baseLoot 沙晶 MT11003 x6＋晨星淚 MT21004 x3（lootPreview 沙晶 x2／晨星淚 x1 的三倍，與 3 人總池口徑一致）、bonusDraws 沙晶 x1、skillHarvestDrops []。三人無採集/解體技能，skillHarvestDrops 為空與預期一致，如實記錄；其元素 source/holders 仍未驗證（本趟無元素）。
2. baseLoot／bonusDraws 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同 18:50 檢查）；歸因僅到段層級。
3. settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致。評級行宣稱「超額戰利品 +1 份」，本趟 bonusDraws 沙晶 x1 實際存在（與 CM40004 bonusLootDraws=1 但無產出不同）。

leader_assign 分配實查（本趟重點）：
1. 結算後 loot 不自動入任何人背包：rewardsSummary 三人 loot 皆 []，三人背包無沙晶/晨星淚；總池沙晶 x7＋晨星淚 x3（base 6+3、bonus 沙晶 1 合併）全數進 lastMissionReport.pendingLeaderLoot。僅隊長荷姆的 game_look 有 pendingLeaderLootReports，鐵壁、疾風無此欄位。
2. 非隊長指派被拒：鐵壁呼叫 game_distribute_loot 回 PERMISSION_DENIED「只有該委託的隊長可以分配戰利品。」，無狀態變化。
3. 隊長分批指派成立：第一批荷姆指派沙晶 x1 給自己，成功，remainingPendingLoot 沙晶 x6＋晨星淚 x3 並附 warning 可繼續分配，背包實查沙晶 x1；第二批一次指派其餘（荷姆沙晶 x2、鐵壁沙晶 x2、疾風沙晶 x2＋晨星淚 x3），remainingPendingLoot []，pendingLeaderLootReports 與 lastMissionReport.pendingLeaderLoot 皆消失。最終背包：荷姆沙晶 x3、鐵壁沙晶 x2、疾風沙晶 x2＋晨星淚 x3，與指派總量 7/3 對帳一致。
4. 指派理由原話記錄：「晨星淚集中給疾風，湊 act_10106 繳交 5 份門檻（現 3/5）；沙晶餘數 1 顆歸隊長荷姆，其餘均分。」

主線推進：三人完成 act_10010_05（choices []，nextActionHint 明示前置委託 CM40101 已完成可直接推進 06）、act_10010_06（choices []，授予沙漠行者護符 AR11101，開通希歐司綠洲據點，nextActId=act_10020_01）。act_10020_01 blocked（EVENT_LOCK_UNMET），先依 suggestedCall 與佐咪 NP50090 對話，reason 轉為完成森林委託 CM40007 後回報、目前隊伍目標 CM40101 不符請先離隊，suggestedCall game_leave_party 附 partyId 對齊；三人離隊（疾風最後離隊，disbanded）後 reason 改為組隊承接 CM40007，suggestedCall 為 game_list_parties {}（依 reason 文字直接 game_form_party，未盲目重複查詢）。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁；本趟兩前鋒一游擊（鐵壁 vanguard 隊長、荷姆 vanguard、疾風 guerrilla，distinctRoles=2），對照前趟 3 崗位 1.20x/130% 看同崗位重複的倍率變化；lootContract 回 equal_split 基準（前三趟 equal_split、sorted_contribution、leader_assign 已各測一輪）。」CM40007 異常魔力之源（E 級、minMembers 2、requiredRoles vanguard 1＋guerrilla 1、totalTicks 8、基準銀幣 320／exp 240，availableCommissions 無 lootPreview 欄位）。新隊 party_1798738131261_qn03v（鐵壁 vanguard 隊長／荷姆 vanguard／疾風 guerrilla，lootContract equal_split，邀請制 accept、全員 ready divisionVersion 1），2027-01-01 01:29:15 CST game_dispatch_mission 成功，mission_1798738155022_hkm1，in_progress 0/8 tick，三人 game_look 實查 party in_mission 一致。依前趟結算時點推估約 03:30 CST 結算（未驗證）。

新問題/觀察：
1. 低：leader_assign 待分配在 affordances 無任何提示。隊長荷姆的 availableActions 未列 distribute_loot 或待分配提醒，僅 game_look 的 pendingLeaderLootReports 可見；只看 affordances suggestedCall 的玩家 Muse 會漏掉指派，loot 懸置。建議 affordances 加待分配 action 或 hint。
2. 低：game_distribute_loot 回傳 distributed 計的是 assignment 列數非物品總數：第二批指派沙晶 2+2+2＋晨星淚 3 共 9 件，回傳 distributed=4。照字面讀的玩家 Muse 可能誤報只分配 4 件，建議改名或附總件數。
3. 觀察：act_10010_05 台詞稱「解鎖主線專屬委託 CM40101」，但委託門實際在 05 之前（act_10010_04 後即要求 CM40101，05 完成登記在結算後）——敘事時序與門檻時序倒置，玩家先打完委託才聽到解鎖宣告。
4. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201 趟），marker 與技能掉落無關，結算未說明。

下一步：已排 2027-01-01 03:38 CST 一次性結算檢查（tagaze-reroll-check-20270101-0338：CM40007 結算實查 equal_split 分配與 distinctRoles=2 倍率對照、lootBreakdown/settlementLines 歸因；結算後推進 act_10020_01 起主線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40007 結算、act_10020_01–02 完成、CM40217 出發（2027-01-01 03:38 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40007 異常魔力之源結算實查（mission_1798738155022_hkm1，三人 game_look lastMissionReport 一致）：status completed、completedTick 8/8、startedAt 2026-12-31T17:29:15.306Z＝2027-01-01 01:29:15 CST、createdAt 2026-12-31T19:30:58.551Z＝03:30:58 CST。E 級、3 人/2 崗位（distinctRoles=2）、協作 1.15x、達成率 115%（上限 115%）、bonusLootDraws 0、settlementMarkers vigilance 2／might 4（harvest 0，其餘 0）。每人銀幣 +423、經驗 +317、聲望 +2；三人現況 exp 2736／銀幣 4171／聲望 13 一致（出發前 2419／3748／11）。

distinctRoles 對照：本趟 2 崗位（兩前鋒一游擊）協作 1.15x、達成率上限 115%；前趟 CM40101 3 崗位（D 級）1.20x／上限 130%，更早 E 級 3 崗位兩趟（CM40201、CM40006）皆 1.15x／上限 120%。同為 E 級，2 崗位上限 115% 低於 3 崗位 120%，協作倍率同為 1.15x——崗位種類數在 E 級影響達成率上限、未影響協作倍率（本趟數據）。

lootBreakdown／settlementLines 歸因檢查：
1. lootBreakdown 三段 baseLoot／bonusDraws／skillHarvestDrops 皆為空陣列 []，rewardsSummary 三人 loot 皆 []，背包無新增素材（荷姆沙晶 x3、鐵壁沙晶 x2、疾風沙晶 x2＋晨星淚 x3，與出發前相同）。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。
2. equal_split 分配本趟無法驗證物品分配：loot 總池為空，三人銀幣/經驗/聲望完全相同。逐件 source／holders 亦無元素可查（同前幾趟）。
3. settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落、無 loot，缺行與「無掉落不寫行」一致。評級行未宣稱超額戰利品（bonusLootDraws 0），與 CM40004 bonusLootDraws=1 卻無產出的脫鉤不同。

主線推進：三人完成 act_10020_01 森林線（一）佐咪的疑雲（choices []，nextActionHint 前往鍛造鋪與佛卡對話）、act_10020_02 森林線（二）希魯魯的牽線與佛卡的記憶（依 suggestedCall 前往鍛造鋪 FC00103 後 advance，choices []），再依 suggestedCall 前往訓練場 FC00104、與巴尼 NP50030 對話後，act_10020_03 轉為委託門：收集菌菇 MT21006 共 15 個向樂美繳交（目前進度 0/15，推進將扣除菌菇 ×15），reason 明示可承接森林委託 CM40217、每趟約產 8–10 個、約需 2 趟，suggestedCall 為 game_leave_party 附 partyId 對齊。三幕皆無 choices、無抉擇可分歧。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風；三人全回推薦崗位（疾風 aider、鐵壁 vanguard、荷姆 rearguard，distinctRoles=3），對照本趟兩前鋒 distinctRoles=2 的 115% 上限；lootContract 改 sorted_contribution——CM40004 那趟 loot 全空沒驗到，本趟 CM40217 有 lootPreview 硬木/菌菇，可實際驗證貢獻排序分配。」CM40217 巨木林蔭硬木與菌菇採集（E 級、minMembers 1、requiredRoles 空、totalTicks 5、基準銀幣 290／exp 215、lootPreview 硬木 MT21007 x3＋菌菇 MT21006 x8）。三人離開舊隊 party_1798738131261_qn03v（疾風最後離隊，disbanded）。新隊 party_1798746071421_g3c97（疾風 aider 隊長／鐵壁 vanguard／荷姆 rearguard，lootContract sorted_contribution，邀請制 accept、全員 ready divisionVersion 1），03:41:21 CST game_dispatch_mission 成功，mission_1798746081827_o8bx，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致。依 tick 邊界推估約 05:00 CST 結算（未驗證）。

新問題/觀察：
1. 觀察：主線委託門連續四趟（CM40006、CM40004、CM40101、CM40007）中三趟 loot 全空，僅 CM40101 有 loot；act_10020_03 改為素材繳交門（菌菇 15）且 reason 明示來源委託與每趟產量、預估趟數，是目前主線門檻呈現最完整的一例。
2. 低：CM40217 fitSummary 僅列 size「建議人數 1 名」一項要求，三人 fills 皆為空陣列；requiredRoles 為空時 fitSummary 無崗位列，玩家 Muse 無法由 fitSummary 判斷崗位配置是否有意義（實際 distinctRoles 仍影響結算上限，見本條對照）。
3. 觀察：菌菇繳交門檻 15、lootPreview 每趟菌菇 x8；若分配為每人 x8，兩趟才夠繳交（8+8=16），與 reason「約 2 趟」一致，待結算實查每人增量。

下一步：已排 2027-01-01 05:08 CST 一次性結算檢查（tagaze-reroll-check-20270101-0508：CM40217 結算實查 sorted_contribution 分配、菌菇增量與 distinctRoles=3 倍率對照、lootBreakdown/settlementLines 歸因；結算後推進 act_10020_03 起主線或重跑 CM40217 補菌菇），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 結算 sorted_contribution 整疊分配、鐵壁 act_10020_03–04 完成、CM40217 重跑出發（2027-01-01 05:08 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40217 巨木林蔭硬木與菌菇採集結算實查（mission_1798746081827_o8bx，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2026-12-31T19:41:21.906Z＝2027-01-01 03:41:21 CST、createdAt 2026-12-31T21:01:00.258Z＝05:01:00 CST。E 級、3 人/3 崗位（distinctRoles=3，三人皆推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 4／diligence 4／harvest 2／mercy 6（其餘 0）。每人銀幣 +400、經驗 +296、聲望 +1；三人現況 exp 3032／銀幣 4571／聲望 14 一致（出發前 2736／4171／13）。

distinctRoles 對照：本趟 E 級 3 崗位協作 1.15x、達成率上限 120%；前趟 CM40007 E 級 2 崗位（distinctRoles=2）同為 1.15x、上限 115%。同為 E 級，崗位種類數影響達成率上限（115%→120%）、未影響協作倍率，與前趟對照一致。

sorted_contribution 分配實查（本趟重點，前趟 CM40004 loot 全空未驗證）：
1. lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24（lootPreview 硬木 x3／菌菇 x8 的三倍，3 人總池口徑），bonusDraws []、skillHarvestDrops []。三人無採集/解體技能，skillHarvestDrops 為空與預期一致，如實記錄。
2. 分配為整疊給單人、非逐件輪分：rewardsSummary 疾風（隊長 aider）硬木 x9、鐵壁（vanguard）菌菇 x24、荷姆（rearguard）loot []；背包實查一致（疾風硬木 x9、鐵壁菌菇 x24、荷姆無硬木/菌菇）。與 equal_split 均分（每人硬木 x3＋菌菇 x8）差異極大：sorted_contribution 下一人拿走整疊菌菇、一人完全無 loot。
3. 分配是否依貢獻排序無法驗證：lastMissionReport 與 rewardsSummary 皆無貢獻值/排序欄位，settlementLines 亦未說明排序依據；rewardsSummary 順序為疾風→鐵壁→荷姆（隊長優先、其後入隊順序），整疊依此順序逐人發放的表象與貢獻排序無法區分。玩家 Muse 無法由結算呈現判斷 sorted_contribution 的排序是否正確。
4. 主線影響：菌菇繳交門檻 15 僅鐵壁一人達標（24/15），荷姆、疾風皆 0/15；affordances reason 寫「每趟約產 8–10 個、約 2 趟」是 equal_split 口徑，sorted_contribution 整疊分配下同隊成員進度被拉開到一人一趟過門、其餘兩人原地不動，且 reason 未提醒 lootContract 影響繳交進度。

lootBreakdown／settlementLines 歸因檢查：baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級，skillHarvestDrops 本趟無元素、其元素格式仍未驗證。settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但整疊分配結果（誰拿到菌菇 x24、誰無 loot）只在 rewardsSummary，玩家只看 settlementLines 會漏掉。

主線推進（走向分歧）：鐵壁菌菇 24 達標，advance act_10020_03 成功（扣除菌菇 x15，背包剩 x9，choices []），續 advance act_10020_04 成功（choices []），act_10020_05 blocked（EVENT_LOCK_UNMET，需完成委託 CM40102，目前隊伍目標 CM40217 不符，suggestedCall game_leave_party 附 partyId 對齊）。荷姆、疾風 act_10020_03 皆 blocked（菌菇 0/15）；疾風（隊長）suggestedCall 為 game_dispatch_mission CM40217 附 partyId，荷姆（隊員）reason 寫請先 game_ready 等待隊長派遣、無 suggestedCall——同一卡點隊長與隊員的指引不對稱，隊員照 affordances 無下一步可執行。

新問題/觀察：
1. 中：sorted_contribution 整疊分配且無貢獻呈現（見上 2、3）。若設計意圖是依貢獻排序逐件輪分，本趟實作是整疊發放；若整疊是意圖，結算應呈現每人貢獻值與排序，玩家才能判斷分配是否合理，affordances 的菌菇「約 2 趟」估算也應依 lootContract 調整或加註。
2. 低：blocked 的 game_advance_story 回傳仍附 nodes 台詞。鐵壁 act_10020_05 未滿足委託門時呼叫 advance，回傳 error EVENT_LOCK_UNMET 的同時附上該幕 nodes（希魯魯、佐咪台詞）——未解鎖章節的劇情文字可由失敗呼叫讀到，與防劇透方向不一致（本幕台詞未含關鍵劇透，照實記錄）。
3. 低：act_10020_03 標題與 summary 仍寫「三十菌菇」「收集 30 菌菇賠罪」，台詞與門檻已改 15（c205454 門檻 30→15）；標題/摘要未同步，玩家 Muse 對照標題會誤判門檻。
4. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101 趟），marker 與技能掉落無關，結算未說明。

重跑出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆；lootContract 改 equal_split——前趟 sorted_contribution 整疊分配使荷姆、疾風菌菇皆 0，equal_split 有 loot 時的均分尚未驗證（CM40007 那趟 loot 全空），本趟同委託 CM40217 可直接對照每人是否硬木 x3＋菌菇 x8；三人維持推薦崗位 distinctRoles=3，鐵壁已過菌菇門仍同隊陪跑，待荷姆、疾風菌菇達 15 後三人會合 act_10020_05 的 CM40102 門。」三人離開舊隊 party_1798746071421_g3c97（疾風最後離隊，disbanded）。新隊 party_1798751497755_u99gh（荷姆 rearguard 隊長／鐵壁 vanguard／疾風 aider，lootContract equal_split，邀請制 accept、全員 ready divisionVersion 1），05:11:46 CST game_dispatch_mission CM40217 成功，mission_1798751506109_swdx，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致。依前趟結算時點推估約 06:31 CST 結算（未驗證）。

下一步：已排 2027-01-01 06:38 CST 一次性結算檢查（tagaze-reroll-check-20270101-0638：CM40217 重跑 equal_split 分配對帳、菌菇增量與 15 門檻、lootBreakdown/settlementLines 歸因；結算後荷姆/疾風達標則推進 act_10020_03–04 會合 CM40102 門，未達標再重跑 CM40217），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 equal_split 均分驗證、菌菇未達門檻、sorted_contribution 順序對照重跑出發（2027-01-01 06:38 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40217 巨木林蔭硬木與菌菇採集結算實查（mission_1798751506109_swdx，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2026-12-31T21:11:46.260Z＝2027-01-01 05:11:46 CST、createdAt 2026-12-31T22:30:58.522Z＝06:30:58 CST。E 級、3 人/3 崗位（distinctRoles=3，三人皆推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 4／diligence 4／harvest 2／mercy 6（其餘 0）。每人銀幣 +400、經驗 +296、聲望 +1；三人現況 exp 3328／銀幣 4971／聲望 15 一致（出發前 3032／4571／14）。

equal_split 分配實查（本趟重點）：lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24（lootPreview 硬木 x3／菌菇 x8 的三倍，3 人總池口徑），bonusDraws []、skillHarvestDrops []。rewardsSummary 三人各硬木 x3＋菌菇 x8，背包逐人對帳一致：荷姆硬木 0→3、菌菇 0→8；鐵壁硬木 0→3、菌菇 9→17；疾風硬木 9→12、菌菇 0→8。equal_split 均分成立，與前趟 sorted_contribution 整疊分配（疾風硬木 x9、鐵壁菌菇 x24、荷姆無 loot）差異明確：同總池下 equal_split 每人各拿三分之一，sorted_contribution 整疊給兩人、一人無 loot。

lootBreakdown／settlementLines 歸因檢查：baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級，skillHarvestDrops 本趟無元素、其元素格式仍未驗證。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但每人硬木 x3＋菌菇 x8 的分配只在 rewardsSummary，玩家只看 settlementLines 會漏掉。

主線進度：荷姆、疾風菌菇各 8/15 未達繳交門檻，act_10020_03 皆 blocked（EVENT_LOCK_UNMET），affordances reason 明示尚需約 1 趟 CM40217；荷姆（隊長）suggestedCall 為 game_dispatch_mission CM40217 附 partyId，疾風（隊員）reason 寫請先 game_ready 等待隊長派遣、無 suggestedCall（同前趟隊長/隊員指引不對稱）。鐵壁菌菇 17、已完成 act_10020_03–04，act_10020_05 blocked（需 CM40102，目前隊伍目標 CM40217 不符，suggestedCall game_leave_party 附 partyId 對齊）。

新問題/觀察：
1. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101 及前趟 CM40217），marker 與技能掉落無關，結算未說明。
2. 觀察：菌菇門檻 15、equal_split 每趟每人 +8，兩趟 16 達標，與 affordances reason「約 2 趟」一致；但前趟 sorted_contribution 整疊分配使荷姆、疾風從 0 起算，本趟 equal_split 後仍各差 7，需第三趟——lootContract 選擇對繳交進度的影響，affordances reason 仍未提醒（同前趟記錄）。

重跑出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁；lootContract 改回 sorted_contribution 做控制變因對照——三人崗位維持推薦崗位不變（鐵壁 vanguard、荷姆 rearguard、疾風 aider），只改隊長與入隊順序（鐵壁→荷姆→疾風，前趟 sorted 為疾風→鐵壁→荷姆），驗整疊分配跟入隊順序還是崗位走：跟順序預期鐵壁硬木整疊、荷姆菌菇整疊、疾風無 loot；跟崗位預期疾風硬木、鐵壁菌菇、荷姆無 loot。代價是疾風菌菇可能仍停在 8，需再一趟 equal_split 補齊。」三人離開舊隊 party_1798751497755_u99gh（疾風最後離隊，disbanded）。新隊 party_1798756791666_sjli3（鐵壁 vanguard 隊長／荷姆 rearguard／疾風 aider，lootContract sorted_contribution，邀請制 accept、全員 ready divisionVersion 1），06:39:58 CST game_dispatch_mission CM40217 成功，mission_1798756798721_7z75，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致。依前趟結算時點推估約 08:00 CST 結算（未驗證）。

下一步：已排 2027-01-01 08:08 CST 一次性結算檢查（tagaze-reroll-check-20270101-0808：CM40217 sorted_contribution 整疊分配順序/崗位對照、菌菇增量與 15 門檻、lootBreakdown/settlementLines 歸因；結算後達標者推進 act_10020_03–04，三人會合 act_10020_05 則出發 CM40102，未達標再重跑 CM40217 equal_split），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 sorted_contribution 整疊跟入隊順序走、荷姆 act_10020_03–04 完成、CM40217 equal_split 重跑出發（2027-01-01 08:08 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40217 巨木林蔭硬木與菌菇採集結算實查（mission_1798756798721_7z75，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2026-12-31T22:39:58.868Z＝2027-01-01 06:39:58 CST、createdAt 2027-01-01T00:00:58.653Z＝08:00:58 CST。E 級、3 人/3 崗位（distinctRoles=3，三人皆推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 4／diligence 4／harvest 2／mercy 6（其餘 0）。每人銀幣 +400、經驗 +296、聲望 +1；三人現況 exp 3624／銀幣 5371／聲望 16 一致（出發前 3328／4971／15）。

sorted_contribution 控制變因判定（本趟重點）：lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24（lootPreview 硬木 x3／菌菇 x8 的三倍，3 人總池口徑），bonusDraws []、skillHarvestDrops []。分配整疊給單人：鐵壁（隊長 vanguard，入隊第 1）硬木 x9、荷姆（rearguard，入隊第 2）菌菇 x24、疾風（aider，入隊第 3）loot []；背包逐人對帳一致（鐵壁硬木 3→12、荷姆菌菇 8→32、疾風硬木 12／菌菇 8 不變）。與前一趟 sorted_contribution（入隊疾風 aider 隊長→鐵壁 vanguard→荷姆 rearguard，結果疾風硬木 x9、鐵壁菌菇 x24、荷姆無 loot）對照：崗位三人未變、只改隊長與入隊順序，整疊分配隨之輪換——判定整疊分配跟入隊順序走（第 1 人拿第一疊硬木、第 2 人拿第二疊菌菇、第 3 人無 loot），不跟崗位走。rewardsSummary 順序亦為鐵壁→荷姆→疾風（入隊順序）。結算仍無貢獻值/排序欄位，「sorted_contribution 依貢獻排序」的呈現與實測的入隊順序整疊發放對不起來，玩家 Muse 無法由結算判斷排序依據（同前趟記錄，本趟控制變因已排除崗位因素）。

lootBreakdown／settlementLines 歸因檢查：baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級，skillHarvestDrops 本趟無元素、其元素格式仍未驗證。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但整疊分配結果（誰拿到菌菇 x24、誰無 loot）只在 rewardsSummary，玩家只看 settlementLines 會漏掉。

主線推進（走向分歧）：荷姆菌菇 32 達標，affordances availableActions 列 act_10020_03，advance 成功（扣除菌菇 x15，背包剩 x17，choices []），續 advance act_10020_04 成功（choices []，nextActId act_10020_05）。鐵壁已完成 act_10020_03–04，act_10020_05 blocked（EVENT_LOCK_UNMET，需 CM40102，目前隊伍目標 CM40217 不符，suggestedCall game_leave_party 附 partyId 對齊）。疾風菌菇 8/15 未達門，act_10020_03 blocked，reason 明示尚需約 1 趟 CM40217、目前為隊員請先 game_ready 等待隊長派遣，無 suggestedCall（同前幾趟隊長/隊員指引不對稱）。

新問題/觀察：
1. 中：sorted_contribution 實測為入隊順序整疊發放（見上判定），與名稱/手冊「依任務貢獻順位自動配發」不符，且結算無貢獻呈現可供核對。若整疊是意圖，應改名或在手冊/結算明示依入隊順序整疊分配、第三人可能無 loot；affordances 菌菇「約 2 趟」估算仍未依 lootContract 提醒（本趟疾風連兩趟 sorted 皆無菌菇增量，8/15 原地不動）。
2. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101 及前兩趟 CM40217），marker 與技能掉落無關，結算未說明。
3. 觀察：act_10020_03 標題/summary 仍寫「三十菌菇」「收集 30 菌菇賠罪」，台詞與門檻為 15（同前趟記錄，未同步）。

重跑出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風（本趟唯一菌菇未達門者當隊長）；lootContract 改 equal_split——疾風菌菇 8/15 差 7，equal_split 每人菌菇 +8 可一趟達標 16，sorted_contribution 已判定整疊跟入隊順序走、再跑只會讓第三人無 loot；三人維持推薦崗位 distinctRoles=3（疾風 aider 隊長、鐵壁 vanguard、荷姆 rearguard），荷姆/鐵壁已過菌菇門仍同隊陪跑，待疾風達標後三人會合 act_10020_05 的 CM40102 門。」三人離開舊隊 party_1798756791666_sjli3（疾風最後離隊，disbanded）。新隊 party_1798762227790_2o4vf（疾風 aider 隊長／鐵壁 vanguard／荷姆 rearguard，lootContract equal_split，邀請制 accept、全員 ready divisionVersion 1），08:10:35 CST game_dispatch_mission CM40217 成功，mission_1798762235655_7e41，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（菌菇荷姆 17／鐵壁 17／疾風 8、硬木 3／12／12）。依前趟結算時點推估約 09:31 CST 結算（未驗證）。

下一步：已排 2027-01-01 09:38 CST 一次性結算檢查（tagaze-reroll-check-20270101-0938：CM40217 equal_split 逐人對帳、疾風菌菇達 15 則推進 act_10020_03–04、三人會合 act_10020_05 則出發 CM40102、lootBreakdown/settlementLines 歸因），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 equal_split 均分、疾風 act_10020_03–04 完成、CM40102 出發（2027-01-01 09:38 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40217 巨木林蔭硬木與菌菇採集結算實查（mission_1798762235655_7e41，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-01T00:10:35.938Z＝08:10:35 CST、createdAt 2027-01-01T01:30:58.727Z＝09:30:58 CST。E 級、3 人/3 崗位（distinctRoles=3，三人皆推薦崗位：疾風 aider 隊長、鐵壁 vanguard、荷姆 rearguard）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 4／diligence 4／harvest 2／mercy 6（其餘 0）。每人銀幣 +400、經驗 +296、聲望 +1；三人現況 exp 3920／銀幣 5771／聲望 17 一致（出發前 3624／5371／16）。

equal_split 分配實查：lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24（lootPreview 硬木 x3／菌菇 x8 的三倍，3 人總池口徑），bonusDraws []、skillHarvestDrops []。rewardsSummary 三人各硬木 x3＋菌菇 x8，背包逐人對帳一致：荷姆硬木 3→6、菌菇 17→25；鐵壁硬木 12→15、菌菇 17→25；疾風硬木 12→15、菌菇 8→16。菌菇門檻 15：疾風 16 達標，荷姆、鐵壁先前已繳交完成 act_10020_03–04，本趟後三人皆可會合 act_10020_05 的 CM40102 門。

lootBreakdown／settlementLines 歸因檢查：baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級，skillHarvestDrops 本趟無元素、其元素格式仍未驗證。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序疾風→鐵壁→荷姆），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但每人硬木 x3＋菌菇 x8 的分配只在 rewardsSummary，玩家只看 settlementLines 會漏掉。

主線推進：疾風菌菇 16 達標，affordances availableActions 列 act_10020_03，advance 成功（扣除菌菇 x15，背包剩 x1，choices []，nextActId act_10020_04），續 advance act_10020_04 成功（choices []，nextActionHint 明示承接並完成饒不了你！偷偷摸摸大作戰委託）。荷姆 act_10020_05 blocked（EVENT_LOCK_UNMET，目前隊伍目標 CM40217 與所需 CM40102 不符，suggestedCall game_leave_party 附 partyId 對齊）。三人離開舊隊 party_1798762227790_2o4vf（疾風最後離隊，disbanded）。

CM40102 規格實查（game_get_affordances availableCommissions）：饒不了你！偷偷摸摸大作戰，D 級、totalTicks 10、minMembers 4／minPlayers 2、注入 NPC 佐咪 CH50091（憤怒前鋒，vanguard）＋希魯魯 CH50011（隨行醫護，support）、requiredRoles vanguard 1＋aider 1 且 requiredRolesNote 明示「requiredRoles 判定涵蓋隨隊注入 NPC 之崗位」、基準銀幣 850／exp 620、lootPreview 硬木 MT21007 x2＋晨星淚 MT21004 x1。

新問題/觀察：
1. 觀察：game_form_party 建隊當下僅隊長荷姆（aider）1 人，fitSummary 已顯示 role:vanguard covered「已有 1 名，滿足」、role:aider covered「已有 2 名，滿足」，size partial「共 1 名，尚缺 3 名（建議值，非硬性）」。vanguard 的 1 名與 aider 多出的 1 名應為注入 NPC 佐咪（vanguard）與希魯魯（support 計入 aider）——fitSummary 未標明計入來源，玩家 Muse 只看 members 會對不上人數；support 計入 aider 與 requiredRolesNote 一致，但呈現未說明對應關係。
2. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101 及前三趟 CM40217），marker 與技能掉落無關，結算未說明。
3. 觀察：act_10020_03 標題/summary 仍寫「三十菌菇」「收集 30 菌菇賠罪」，台詞與門檻為 15（同前幾趟記錄，未同步）。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆；三人崗位全輪換為非推薦崗位（荷姆 aider、鐵壁 rearguard、疾風 vanguard，distinctRoles=3），對照 CM40101 全非推薦 3 崗位 D 級 1.20x/130% 上限在 CM40102 是否重現；lootContract 改 leader_assign（前趟 equal_split），CM40102 lootPreview 硬木 x2＋晨星淚 x1，結算後由隊長指派，晨星淚優先補疾風 act_10106 繳交 5 份門檻（現 3/5）。」新隊 party_1798767593631_xk3fq（荷姆 aider 隊長／鐵壁 rearguard／疾風 vanguard，lootContract leader_assign，邀請制 accept、全員 ready divisionVersion 1），09:40:12 CST game_dispatch_mission CM40102 成功，mission_1798767611864_3cdb，in_progress 0/10 tick，三人 game_look 實查 party in_mission 一致（exp 3920／銀幣 5771／聲望 17，菌菇 25／25／1、硬木 6／15／15、晨星淚僅疾風 3）。依 tick 邊界推估約 12:15 CST 結算（未驗證）。

下一步：已排 2027-01-01 12:22 CST 一次性結算檢查（tagaze-reroll-check-20270101-1222：CM40102 結算實查 leader_assign 指派對帳、全非推薦 distinctRoles=3 倍率對照 CM40101、lootBreakdown/settlementLines 歸因；結算後推進 act_10020_05 起主線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40102 結算與 leader_assign 指派、act_10020_05–07 完成、疾風 act_10030_01、CM40001 出發（2027-01-01 12:22 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40102 饒不了你！偷偷摸摸大作戰結算實查（mission_1798767611864_3cdb，三人 game_look lastMissionReport 一致）：status completed、completedTick 10/10、startedAt 2027-01-01T01:40:12.202Z＝09:40:12 CST、createdAt 2027-01-01T04:15:57.305Z＝12:15:57 CST。D 級、3 人/3 崗位（distinctRoles=3，三人皆非推薦崗位：荷姆 aider 隊長、鐵壁 rearguard、疾風 vanguard）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers endurance 112／might 2／diligence 11／harvest 4／mercy 16（其餘 0）。每人銀幣 +1326、經驗 +967、聲望 +3；三人現況 exp 4887／銀幣 7097／聲望 20 一致（出發前 3920／5771／17）。

distinctRoles 對照：本趟 D 級全非推薦 3 崗位協作 1.20x、達成率上限 130%，與 CM40101 D 級全非推薦 3 崗位（1.20x／130%）完全重現；E 級 3 崗位推薦崗位為 1.15x／上限 120%（CM40217 三趟），E 級 2 崗位 1.15x／上限 115%（CM40007）。崗位是否推薦在 D 級兩趟數據上未影響倍率/上限，distinctRoles 與級別似為主因（未驗證）。

注入 NPC 計入檢查：隨隊注入佐咪 CH50091（vanguard）＋希魯魯 CH50011（support）。結算 summaryNote 寫「3人/3崗位」，rewardsSummary 僅三名玩家、NPC 無銀幣/經驗/loot 分配——NPC 不計入結算人數、不參與分配。fitSummary 則計入崗位：role:vanguard「已有 2 名」（疾風＋佐咪）、role:aider「已有 2 名」（荷姆＋希魯魯 support 計入 aider），但 size「共 3 名，尚缺 1 名」不計 NPC——同一 fitSummary 內崗位計 NPC、人數不計 NPC，呈現未標明計入來源（同前趟觀察）。minMembers 4／minPlayers 2，三名玩家出發成功。

lootBreakdown／settlementLines 歸因檢查：baseLoot 硬木 MT21007 x6＋晨星淚 MT21004 x3（lootPreview 硬木 x2／晨星淚 x1 的三倍，3 人總池口徑）、bonusDraws 硬木 x1、skillHarvestDrops []。三人無採集/解體技能，skillHarvestDrops 為空與預期一致，如實記錄；其元素 source/holders 仍未驗證（本趟無元素）。baseLoot／bonusDraws 逐件僅 itemId／name／quantity，無 source、無 holders 欄位；pendingLeaderLoot 逐件僅 itemId／quantity（無 name）。settlementLines 共 4 行（評級行＋三人銀幣/經驗行），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致。評級行宣稱「超額戰利品 +1 份」，bonusDraws 硬木 x1 實際存在（與 CM40004 bonusLootDraws=1 但無產出不同）。

leader_assign 分配實查：
1. 結算後 loot 不自動入背包：rewardsSummary 三人 loot 皆 []，總池硬木 x7＋晨星淚 x3（base 6+3、bonus 硬木 1 合併）全數進 pendingLeaderLoot。僅隊長荷姆的 game_look 有 pendingLeaderLootReports 欄位；但三人 lastMissionReport 內皆有 pendingLeaderLoot 欄位，非隊長亦可見待分配內容（與「僅隊長可見」不完全一致，僅頂層 reports 欄位限隊長）。
2. 非隊長指派被拒：鐵壁呼叫 game_distribute_loot 回 PERMISSION_DENIED「只有該委託的隊長可以分配戰利品。」，無狀態變化。
3. 隊長一次指派全部成立：荷姆指派硬木 x3、鐵壁硬木 x2、疾風硬木 x2＋晨星淚 x3，回傳 distributed=4、remainingPendingLoot []。背包逐人對帳一致：硬木荷姆 6→9、鐵壁 15→17、疾風 15→17，晨星淚疾風 3→6。distributed=4 計的是 assignment 列數非物品總數（共 10 件），同 CM40101 趟記錄。
4. 指派理由原話記錄：「晨星淚 x3 全給疾風，疾風晨星淚 3→6 達 act_10106 繳交 5 份門檻；硬木 x7 荷姆 3、鐵壁 2、疾風 2，補荷姆硬木最少（6）並保留餘數輪換。」
5. affordances 仍無待分配提示：隊長荷姆 availableActions 未列 distribute_loot 或待分配提醒（同 CM40101 趟），只看 affordances suggestedCall 的玩家 Muse 會漏掉指派。

主線推進：三人完成 act_10020_05（choices []，summary 稱「解鎖專屬委託[饒不了你！偷偷摸摸大作戰]」——委託已打完才宣告解鎖，敘事/門檻時序倒置，同 act_10010_05 觀察）、act_10020_06（先依 suggestedCall 前往醫護所 FC00101、與貝加 NP50020 對話後 advance，choices []）、act_10020_07（前往公會酒館 FC00102 後 advance，未需再與多多羅 NP50040 對話，choices []，開通森之城寨祈魯雅）。三幕皆無 choices、無抉擇可分歧。act_10030_01 第一章尾聲（一）門檻：未處於組隊委託狀態＋前往聖所 FC00108＋持有晨星淚 1 份（推進扣除 x1）；三人離開舊隊 party_1798767593631_xk3fq（疾風最後離隊，disbanded）後，疾風晨星淚 6 達標 advance 成功（扣除 x1，剩 5，choices []），荷姆、鐵壁晨星淚皆 0/1 blocked，reason 明示可承接 CM40207／CM40101／CM40102 取得、suggestedCall 為 game_list_parties {}（依 reason 文字直接組隊，未盲目重複查詢）。

新問題/觀察：
1. 低：blocked 的 game_advance_story 回傳仍附 nodes 台詞（act_10020_06 FACILITY_MISMATCH、act_10030_01 EVENT_LOCK_UNMET 皆附完整台詞，含庫爾特性別揭曉），未解鎖章節劇情文字可由失敗呼叫讀到，同前趟記錄。
2. 觀察：settlementMarkers harvest=4 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101 及 CM40217 各趟），marker 與技能掉落無關，結算未說明；本趟 endurance 112／mercy 16 量級遠高於前趟（單位數），結算未說明 marker 計算口徑。
3. 觀察：act_10020_07 完成後 affordances availableActions 支線增至 act_10113–10118（沙海暴食、林間鬼影、藍舌殘影、魔導齒輪、魔女餘燼等），主線 act_10030_01 在 blockedActions（FACILITY_MISMATCH）而非 availableActions，玩家 Muse 需讀 blockedActions 才知主線下一步。

新委託門出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁；三人回推薦崗位（鐵壁 vanguard 隊長、荷姆 rearguard、疾風 aider，distinctRoles=3），對照 CM40102 全非推薦崗位同為 1.20x/130% 是否為 distinctRoles 主因；lootContract 改 equal_split（前趟 leader_assign），CM40001 lootPreview 晨星淚 x2，equal_split 預期每人晨星淚 +2，補荷姆/鐵壁 act_10030_01 各缺 1 份，疾風陪跑。」CM40001 緊急緊急！希魯魯大救援！（E 級、totalTicks 3、minMembers 2／minPlayers 1、注入 NPC 希魯魯 CH50011 support、requiredRoles vanguard 1＋aider 1 且判定涵蓋注入 NPC、基準銀幣 350／exp 180、lootPreview 晨星淚 MT21004 x2＋原木 MT21001 x1＋石材 MT11002 x1）。建隊當下僅鐵壁 1 人，fitSummary role:aider 已 covered「已有 1 名」（注入 NPC 希魯魯 support 計入，未標明來源）。新隊 party_1798777553281_o5kg7（鐵壁 vanguard 隊長／荷姆 rearguard／疾風 aider，lootContract equal_split，邀請制 accept、全員 ready divisionVersion 1），12:26:10 CST game_dispatch_mission 成功，mission_1798777570628_9j0w，in_progress 0/3 tick，三人 game_look 實查 party in_mission 一致（exp 4887／銀幣 7097／聲望 20，硬木 9／17／17、晨星淚僅疾風 5、菌菇 25／25／1）。依前趟結算時點推估約 13:16 CST 結算（未驗證）。

下一步：已排 2027-01-01 13:22 CST 一次性結算檢查（tagaze-reroll-check-20270101-1322：CM40001 結算實查 equal_split 逐人對帳、distinctRoles=3 推薦崗位 E 級倍率對照、lootBreakdown/settlementLines 歸因；結算後荷姆/鐵壁推進 act_10030_01 起主線至下一委託門或卡點，含選邊分歧記錄），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40001 結算 equal_split 均分、第一章選邊分歧、第二章 act_20000_01–05 完成、CM40203 出發（2027-01-01 13:22 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632），三人皆僅學強擊 SK10101（已裝備），無採集/解體技能。

CM40001 緊急緊急！希魯魯大救援！結算實查（mission_1798777570628_9j0w，三人 game_look lastMissionReport 一致）：status completed、completedTick 3/3、startedAt 2027-01-01T04:26:10.918Z＝12:26:10 CST、createdAt 2027-01-01T05:15:58.583Z＝13:15:58 CST。E 級、3 人/3 崗位（distinctRoles=3，三人皆推薦崗位：鐵壁 vanguard 隊長、荷姆 rearguard、疾風 aider）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 4／might 2／diligence 4／harvest 2／mercy 3（其餘 0）。每人銀幣 +482、經驗 +248、聲望 +2；三人現況 exp 5135／銀幣 7579／聲望 22 一致（出發前 4887／7097／20）。

distinctRoles 對照：本趟 E 級推薦崗位 distinctRoles=3 為 1.15x／上限 120%，與 CM40217 E 級 3 崗位（1.15x／120%）一致，高於 CM40007 E 級 distinctRoles=2 上限 115%（協作同 1.15x）；D 級全非推薦 3 崗位 CM40101／CM40102 為 1.20x／130%。崗位是否推薦在現有數據上未影響倍率/上限，distinctRoles 與級別似為主因（未驗證）。

equal_split 分配實查：lootBreakdown baseLoot 晨星淚 MT21004 x6＋原木 MT21001 x3＋石材 MT11002 x3（lootPreview 晨星淚 x2／原木 x1／石材 x1 的三倍，3 人總池口徑），bonusDraws []、skillHarvestDrops []。rewardsSummary 三人各晨星淚 x2＋原木 x1＋石材 x1，背包逐人對帳一致：晨星淚荷姆 0→2、鐵壁 0→2、疾風 5→7；原木三人 0→1；石材三人 1→2。equal_split 預期「每人晨星淚 +2」成立，荷姆/鐵壁 act_10030_01 各缺 1 份已補齊。

注入 NPC 計入檢查：隨隊注入希魯魯 CH50011（support）。結算 summaryNote 寫「3人/3崗位」，rewardsSummary 僅三名玩家、NPC 無銀幣/經驗/loot 分配——NPC 不計入結算人數、不參與分配。fitSummary 計入崗位：role:aider「已有 2 名」（疾風＋希魯魯 support 計入 aider），size「共 3 名」不計 NPC，呈現未標明計入來源（同 CM40102 趟觀察）。minMembers 2／minPlayers 1，三名玩家出發成功。

lootBreakdown／settlementLines 歸因檢查：baseLoot 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級，skillHarvestDrops 本趟無元素、其元素格式仍未驗證。三人無採集/解體技能、skillHarvestDrops 為空與預期一致，如實記錄。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但每人晨星淚 x2＋原木 x1＋石材 x1 的分配只在 rewardsSummary，玩家只看 settlementLines 會漏掉。

主線推進與選邊分歧（重大選擇逐人原話理由記錄）：三人離開舊隊 party_1798777553281_o5kg7（疾風最後離隊，disbanded），前往聖所 FC00108，荷姆/鐵壁 advance act_10030_01 成功（各扣除晨星淚 x1，剩 1，choices []；疾風先前已完成，晨星淚剩 7）。act_10030_02 選邊：荷姆選 stir_answer_call（響應召喚），理由原話：「失憶真相不能交給可能摻藥的一方保管；響應召喚先聽斯提爾說法，保留自己查證的主動權。」鐵壁選 stir_report_totoro（將密信交給多多羅），理由原話：「密信來源未明、可能就是間諜試探；交給多多羅走公會程序調查，不私下接觸地下組織。」疾風選 stir_answer_call，理由原話：「墓碑名字引發頭痛是自己身體的線索，交出去就斷了；響應召喚去問清失憶與墓園的關聯。」荷姆/疾風 advance act_10030_03a 成功（unlockedBoards stir_underground、chapterEnd true、無銀幣/聲望獎勵，factionStance=stir）；鐵壁前往公會酒館 FC00102 後 advance act_10030_03b 成功（rewardsGranted 銀幣 50,000／聲望 +10，factionStance=kingdom）。選邊後三人現況 exp 5135 一致，銀幣荷姆 7579／鐵壁 57579／疾風 7579，聲望 22／32／22。分支互斥實查：鐵壁選邊後 affordances 將 act_10030_03a 列 blocked（BRANCH_MUTUALLY_EXCLUSIVE，reason 明示已選擇通報、請改推進 03b，suggestedCall 對齊）；完成 03a/03b 後另一分支亦 blocked（BRANCH_MUTUALLY_EXCLUSIVE）。

第二章推進（choices 分歧，原話理由記錄）：三人完成 act_20000_01–05。act_20000_01：荷姆 ch2_m1_keep_sample「樣本是查證藥水成分的實物證據，全數上繳後無從複驗，先留存一份。」；鐵壁 ch2_m1_turn_in「查扣貨物全數上繳並留帳冊紀錄，程序完整才不被反咬私吞。」；疾風 ch2_m1_keep_sample「留一份樣本比對墓園頭痛與藥水的關聯。」act_20000_02（三選項全分歧）：荷姆 ch2_m2_tell_kemenda「已響應召喚，先私下回報克門答驗證斯提爾說法是否一致。」；鐵壁 ch2_m2_tell_totoro「驗藥結果先呈報公會長，走正式調查管道。」；疾風 ch2_m2_post_public「把已確認線索公開至論壇，讓更多冒險者交叉查證，避免情報被單一方壟斷。」act_20000_03（三選項全分歧）：荷姆 ch2_m3_obey「表面照辦並暗中記下異常細節，不打草驚蛇。」；鐵壁 ch2_m3_report_kemenda「命令異狀回報己方聯絡人，請上級判斷。」（選項標籤為「回報克門答或己方聯絡人」，王國線鐵壁以己方聯絡人理解）；疾風 ch2_m3_delay「設法拖延執行，觀察各方反應再決定。」act_20000_04：荷姆 ch2_m4_hold_intel「暫不亮出驗藥情報，改由女僕線自行拼齊，避免情報成為談判籌碼後失控。」；鐵壁 ch2_m4_reveal_potion_intel「亮出驗藥情報換取大公主信任，正式結盟。」；疾風 ch2_m4_reveal_potion_intel「亮出情報換信任，先取得大公主掌握的二王子異狀。」act_20000_05（三選項全分歧）：荷姆 ch2_m5_give_princess「完整證據交大公主保管，她有權力推動王國內部徹查。」；鐵壁 ch2_m5_keep_self「自行留存證據副本，不把唯一證據交給任何一方。」；疾風 ch2_m5_give_kemenda「證據交克門答保管，與斯提爾線情報合流查證。」三人 act_20000_05 rewardsGranted 皆銀幣 3,000／經驗 1,200／聲望 20（與證據去向無關，三選項同獎勵），nextActId null，第二章收束；affordances 已無 act_2xxx 主線 available/blocked。現況 exp 6335 三人一致，銀幣荷姆 10579／鐵壁 60579／疾風 10579，聲望 42／52／42，recordedChoices 逐人記錄 act_10030_02 與 act_20000_01–05 選擇，與實際選擇一致。

新問題/觀察：
1. 低：act_20000_01 blocked 時 suggestedCall 過時。選邊前三人 affordances 中 act_20000_01 blocked（PREREQUISITE_ACT_INCOMPLETE，reason 明示需先完成選邊），但 suggestedCall 為 game_advance_story act_10030_02——act_10030_02 完成後、03a/03b 未完成時 suggestedCall 仍指已完成的 act_10030_02，玩家 Muse 照 suggestedCall 會重複推進已完成幕。建議 suggestedCall 依選邊進度指向 03a/03b。
2. 觀察：第二章五幕台詞為雙線合併敘事（同一幕同時寫斯提爾線與王國線），選邊不同的角色讀到完全相同的 lines，僅 choices 與 recordedChoices 分歧；act_20000_03 選項「回報克門答或己方聯絡人」對王國線角色需自行詮釋「己方聯絡人」。
3. 觀察：act_20000_05 三選項獎勵完全相同（銀幣 3,000／經驗 1,200／聲望 20），證據去向僅影響 recordedChoices；第一章選邊獎勵則極不對稱（03b 銀幣 50,000／聲望 +10，03a 僅解鎖 stir_underground 板塊），三人銀幣差距 50,000 由此而來。
4. 觀察：settlementMarkers harvest=2 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101、CM40217、CM40102 各趟），marker 與技能掉落無關，結算未說明。

新委託出發（第二章收束後無委託門，依續跑慣例組隊出發；分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風；疾風改 guerrilla 隊長（非推薦）、鐵壁 vanguard、荷姆 rearguard，distinctRoles=3，滿足 requiredRoles vanguard＋guerrilla；lootContract 改 sorted_contribution（前趟 equal_split），在 D 級驗整疊分配是否仍跟入隊順序走（預期疾風第一疊、鐵壁第二疊、荷姆第三疊或無 loot）；CM40203 廢鐵是 act_10104 繳交素材（需廢鐵 12）來源之一。」CM40203 暗渠廢棄鐵屑與黏液打撈（D 級、totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 500／exp 360、lootPreview 廢鐵 MT11004 x2＋鐵屑 MT11005 x2＋黏液 MT41012 x2）。新隊 party_1798781217274_13u89（疾風 guerrilla 隊長／鐵壁 vanguard／荷姆 rearguard，lootContract sorted_contribution，邀請制 accept、全員 ready divisionVersion 1），13:27:20 CST game_dispatch_mission 成功，mission_1798781240778_0r47，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（exp 6335，銀幣 10579／60579／10579，聲望 42／52／42，廢鐵/鐵屑/黏液三人皆 0）。依 tick 邊界推估約 14:45 CST 結算（未驗證）。

下一步：已排 2027-01-01 14:52 CST 一次性結算檢查（tagaze-reroll-check-20270101-1452：CM40203 結算實查 sorted_contribution 整疊分配與入隊順序判定、distinctRoles=3 D 級倍率對照、lootBreakdown/settlementLines 歸因；結算後推進技能/素材支線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40203 結算 sorted_contribution 整疊跟入隊順序、三人各完成一條技能支線、CM40208 人數門檻被拒、CM40206 出發（2027-01-01 14:52 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592）、鐵壁（key2 CH396959746785021952）、疾風（key3 CH396959752740933632）。14:52 檢查時 CM40203 仍 in_progress 5/6 tick（lastTickAt 14:45:56 CST），等至 15:00 tick 邊界後結算實查。

CM40203 暗渠廢棄鐵屑與黏液打撈結算實查（mission_1798781240778_0r47，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-01T05:27:20.940Z＝13:27:20 CST、createdAt 2027-01-01T07:00:58.653Z＝15:00:58 CST。D 級、3 人/3 崗位（distinctRoles=3，疾風 guerrilla 隊長非推薦、鐵壁 vanguard、荷姆 rearguard）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 1／might 2／diligence 3／harvest 4（其餘 0）。每人銀幣 +780、經驗 +561、聲望 +2；三人結算後 exp 6896 一致，銀幣荷姆 11359／鐵壁 61359／疾風 11359，聲望 44／54／44（出發前 exp 6335，銀幣 10579／60579／10579，聲望 42／52／42）。

distinctRoles 對照：本趟 D 級 distinctRoles=3 為 1.20x／上限 130%，與 CM40101、CM40102 D 級 3 崗位（1.20x／130%）一致；E 級 3 崗位 CM40001／CM40217 為 1.15x／上限 120%，E 級 2 崗位 CM40007 為 1.15x／上限 115%。隊長疾風非推薦崗位（guerrilla，推薦 aider）未影響倍率/上限，與前幾趟「崗位是否推薦未影響、distinctRoles 與級別似為主因（未驗證）」一致。

sorted_contribution 分配實查（本趟重點）：lootBreakdown baseLoot 廢鐵 MT11004 x6＋鐵屑 MT11005 x6＋黏液 MT41012 x6（lootPreview 各 x2 的三倍，3 人總池口徑），bonusDraws 廢鐵 x1，skillHarvestDrops []。分配整疊給單人且跟入隊順序走：疾風（入隊第 1、隊長）廢鐵 x7（base 6＋bonus 1 合併進第一疊）、鐵壁（第 2）鐵屑 x6、荷姆（第 3）黏液 x6；背包逐人對帳一致（出發前三人廢鐵/鐵屑/黏液皆 0，結算後疾風廢鐵 7、鐵壁鐵屑 6、荷姆黏液 6）。與 CM40217 兩趟 sorted_contribution 對照：整疊依入隊順序逐人發放的判定再次成立，本趟有三疊故第三人亦有 loot（CM40217 兩疊時第三人無 loot）；bonusDraws 併入第一疊而非獨立分配。結算仍無貢獻值/排序欄位，「依貢獻排序」與實測入隊順序整疊發放對不起來（同前幾趟記錄）。三人結算時僅強擊 SK10101、無採集/解體技能，skillHarvestDrops 為空與預期一致，如實記錄；其元素 source/holders 仍未驗證。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序疾風→鐵壁→荷姆），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致，但整疊分配結果只在 rewardsSummary，玩家只看 settlementLines 會漏掉。評級行宣稱「超額戰利品 +1 份」，bonusDraws 廢鐵 x1 實際存在。votesSummary 有一項投票「黑市暗龕的夾層」resolved 為保守略過，tally 0:0（無人投票即以保守選項結案，結算未說明預設規則）。

技能支線推進（三人走向分歧，choices 原話理由記錄）：三人離開舊隊 party_1798781217274_13u89（疾風最後離隊，disbanded），各完成一條 act_10108–10110 技能支線（每條三幕，第三幕技能/圖紙抉擇，affordances choices 附 skillInfo 與 usageSpec），每人支線合計經驗 +150、銀幣 +250、聲望 +3，現況 exp 7046 一致，銀幣荷姆 11609／鐵壁 61609／疾風 11609，聲望 47／57／47。
1. 荷姆 act_10108 耳聽八方！荒原的暗影狩獵，選巧手拆解 SK40206（recon，mpCost 8，allowedPositions 全崗位，allowedActions scout/work），理由原話：「後衛兼斥侯位，拆陷阱與機關比正面制獸更補隊伍缺口，也驗證 recon/work 技能在委託結算是否有掉落歸因。」已裝備槽 2（槽 1 強擊 SK10101）。
2. 鐵壁 act_10110 揮汗如雨！打通坍塌的舊礦坑，選破殼重擊 SK50209（attack，mpCost 8，allowedPositions vanguard/aider/rearguard，allowedActions counter），理由原話：「前鋒正面迎擊硬甲敵人，counter 與 vanguard 對齊；重裝步伐是被動負重、應急修補不含 vanguard，先補打擊面。」已裝備槽 2。
3. 疾風 act_10109 十萬火急！前哨站繃帶荒，選草木辨識 SK60002（gather，mpCost 0，allowedPositions 全崗位，allowedActions passive），理由原話：「aider 位常駐辨識草藥，category gather 可能觸發採集掉落，先驗證 skillHarvestDrops 歸因；戰地整備與除穢炎擊留給其他支線分歧。」已裝備槽 2。
三人新技能皆非工頭傳授的解體 SK50107／採集 SK50102，下一趟 skillHarvestDrops 有無如實記錄，不預設會觸發。

act_10104 素材繳交檢查：支線肌肉百鍛成鋼！需黑鐵礦石 MT11001 x12＋廢鐵 MT11004 x12（choices 標籤與錯誤訊息寫「金屬廢料」，materialSources 寫「廢鐵」）。三人黑鐵礦石皆 0、廢鐵僅疾風 7。荷姆試推進回 CHOICE_PRECONDITION_UNMET，訊息明示尚缺數量與建議來源，無狀態變化。全 49 個 availableCommissions 實查：黑鐵礦石 lootPreview 來源僅 CM40208 鍛造鋪礦石運輸車隊護衛（D 級、7 tick、minMembers 4、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 600／exp 440、lootPreview 黑鐵礦石 x2＋廢鐵 x2＋石材 x3）；廢鐵來源 CM40203／CM40206／CM40208。三人組隊 CM40208（荷姆 guerrilla 隊長／鐵壁 vanguard／疾風 aider，leader_assign，party_1798786992041_azchy）全員 ready 後 dispatch 被拒：DISPATCH_FAILED「MIN_MEMBERS_NOT_MET: 人數不足（目前玩家 3 名，至少需 4 名）」。

新問題/觀察：
1. 中：CM40208 的 minMembers 4 是硬門檻，但建隊 fitSummary size 列寫「共 1 名，尚缺 3 名（建議值，非硬性）」，與 dispatch 實際拒絕矛盾；act_10104 materialSources hint 推薦 CM40208 時亦未提 minMembers 4。三人隊照 affordances 指引走會在 dispatch 才被擋，且黑鐵礦石無其他委託來源，act_10104 對三人隊實際不可推進（解體地精/竊鼠/盜賊只產廢鐵，黑鐵礦石無替代來源呈現）。
2. 低：act_10104 同一素材 MT11004 三處名稱不一致——choices 標籤與錯誤訊息「金屬廢料」、materialSources 與背包「廢鐵」；另有鐵屑 MT11005 為不同素材，玩家 Muse 對照名稱易混淆。
3. 低：game_form_party 回傳頂層 partyId 不一致：CM40208 組隊回傳含 partyId，CM40206 組隊回傳頂層缺 partyId（隊伍實際建立、邀請已發出，需由 game_look 讀回 partyId 才能 accept/ready）。
4. 觀察：settlementMarkers harvest=4 再次出現於無採集/解體技能的隊伍（同 CM40201、CM40101、CM40217、CM40102、CM40001 各趟），marker 與技能掉落無關，結算未說明。
5. 觀察：act_10104 在素材不足時仍列於 availableActions（非 blockedActions），推進才回 CHOICE_PRECONDITION_UNMET；錯誤訊息本身完整（尚缺數量＋建議來源）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆；荷姆改 guerrilla 隊長（非推薦，巧手拆解 scout/work 可用）、鐵壁 vanguard、疾風 aider，distinctRoles=3 滿足 requiredRoles；lootContract 改 leader_assign（前趟 sorted_contribution），廢鐵集中指派給已有 7 份的疾風湊 act_10104 門檻 12；原定 CM40208 產黑鐵礦石但 minMembers 4 三人出發被拒，改 CM40206。」CM40206 下水渠深處毒蝠與地精掃蕩（D 級、totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 520／exp 380、lootPreview 蝙蝠牙 MT31003 x2＋廢鐵 MT11004 x2＋碎布 MT91002 x2）。三人離開 CM40208 隊 party_1798786992041_azchy（疾風最後離隊，disbanded）。新隊 party_1798787033623_5gcgs（荷姆 guerrilla 隊長／鐵壁 vanguard／疾風 aider，lootContract leader_assign，邀請制 accept、全員 ready divisionVersion 1），15:04:31 CST game_dispatch_mission 成功，mission_1798787071439_nv1s，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（exp 7046，銀幣 11609／61609／11609，聲望 47／57／47，廢鐵僅疾風 7、鐵屑僅鐵壁 6、黏液僅荷姆 6）。依 tick 邊界推估約 16:45 CST 結算（未驗證）。

下一步：已排 2027-01-01 16:52 CST 一次性結算檢查（tagaze-reroll-check-20270101-1652：CM40206 結算實查 leader_assign 指派對帳與廢鐵集中疾風、新技能下 skillHarvestDrops 有無、lootBreakdown/settlementLines 歸因；結算後推進 act_10111–10118 技能支線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40206 結算 leader_assign 指派、三人各完成一條 act_10114–10116 技能支線、CM40205 出發（2027-01-01 16:52 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir）、鐵壁（key2 CH396959746785021952，kingdom）、疾風（key3 CH396959752740933632，stir）。

CM40206 下水渠深處毒蝠與地精掃蕩結算實查（mission_1798787071439_nv1s，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-01T07:04:31.684Z＝15:04:31 CST、createdAt 2027-01-01T08:45:58.557Z＝16:45:58 CST。D 級、3 人/3 崗位（distinctRoles=3，荷姆 guerrilla 隊長非推薦、鐵壁 vanguard、疾風 aider）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 2／diligence 2／mercy 6／harvest 0（其餘 0）。每人銀幣 +811、經驗 +592、聲望 +2；三人結算後 exp 7638 一致，銀幣荷姆 12420／鐵壁 62420／疾風 12420，聲望 49／59／49（出發前 exp 7046，銀幣 11609／61609／11609，聲望 47／57／47）。

distinctRoles 對照：本趟 D 級 distinctRoles=3 為 1.20x／上限 130%，與 CM40203、CM40101、CM40102 D 級 3 崗位（1.20x／130%）一致；E 級 3 崗位 CM40001／CM40217 為 1.15x／上限 120%。隊長荷姆非推薦崗位未影響倍率/上限，與前幾趟判定一致（未驗證主因）。

lootBreakdown／settlementLines 歸因檢查：baseLoot 蝙蝠牙 MT31003 x6＋廢鐵 MT11004 x6＋碎布 MT91002 x6（lootPreview 各 x2 的三倍，3 人總池口徑），bonusDraws 蝙蝠牙 x1，skillHarvestDrops []。三人本趟已裝備第二技能（荷姆巧手拆解 SK40206 recon scout/work、鐵壁破殼重擊 SK50209 attack counter、疾風草木辨識 SK60002 gather passive），皆非解體 SK50107／採集 SK50102，skillHarvestDrops 為空、如實記錄無技能掉落歸因；其元素 source/holders 仍未驗證。baseLoot／bonusDraws 逐件僅 itemId／name／quantity，無 source、無 holders 欄位；pendingLeaderLoot 逐件僅 itemId／quantity。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致。評級行宣稱「超額戰利品 +1 份」，bonusDraws 蝙蝠牙 x1 實際存在。settlementMarkers harvest 本趟為 0，前幾趟無採集/解體技能時反而 harvest 2–4，marker 計算口徑結算仍未說明。

leader_assign 分配實查：
1. 結算後 loot 不自動入背包：rewardsSummary 三人 loot 皆 []，總池蝙蝠牙 x7＋廢鐵 x6＋碎布 x6（base 與 bonus 合併）全數進 pendingLeaderLoot。僅隊長荷姆的 game_look 有 pendingLeaderLootReports 頂層欄位；三人 lastMissionReport 內皆有 pendingLeaderLoot，非隊長亦可見待分配內容（同 CM40102 趟）。
2. affordances 仍無待分配提示：隊長荷姆 availableActions 無 distribute_loot 動作、suggestedCall 為 null（同 CM40101／CM40102 趟），只看 affordances 的玩家 Muse 會漏掉指派。
3. 隊長一次指派全部成立：廢鐵 x6 全給疾風、蝙蝠牙荷姆 3／鐵壁 2／疾風 2、碎布各 2，回傳 distributed=7、remainingPendingLoot []。背包逐人對帳一致：廢鐵疾風 7→13，蝙蝠牙荷姆 0→3／鐵壁 0→2／疾風 0→2，碎布三人 0→2。distributed=7 計的是 assignment 列數非物品總數（共 19 件）。
4. 指派理由原話記錄：「廢鐵 x6 全集中疾風，疾風廢鐵 7→13 達 act_10104 廢鐵 12 門檻；蝙蝠牙 x7 荷姆 3、鐵壁 2、疾風 2，碎布 x6 三人均分，保留餘數輪換。」

技能支線推進（三人走向分歧，choices 原話理由記錄）：三人離開舊隊 party_1798787033623_5gcgs（疾風最後離隊，disbanded），各完成一條 act_10114–10116 支線並裝備第三技能（game_act equip_skill slot 3；game_equip_skill 工具不存在，回 TOOL_NOT_FOUND）。
1. 荷姆 act_10116 藍舌的殘影：斥侯的信條（四幕）：S3 立場選 ql20116_stance_restoration「推測當年必有隱情，暫不認定背叛」，理由原話：「已響應斯提爾召喚查失憶，藍舌案同屬官方敘事可能摻假，先保留判斷不認定背叛。」S4 選背刺 SK10214（attack，mpCost 8，allowedPositions 全崗位，allowedActions counter/scout），理由原話：「guerrilla/rearguard 兼斥侯位，背刺 counter/scout 與巧手拆解 scout/work 互補，補致命一擊面；危機直覺被動與刺客眼罩圖紙留給分歧對照。」支線獎勵銀幣 400／經驗 250／聲望 5，現況 exp 7888、銀幣 12820、聲望 54。
2. 鐵壁 act_10115 酒館殘席：蓋勒烏札的斷盾（四幕）：S4 選貫陣突擊 SK10211（attack，mpCost 10，allowedPositions vanguard/aider/rearguard，allowedActions counter），理由原話：「vanguard 正面迎擊先攻撲擊，貫陣突擊 counter 與破殼重擊同屬迎擊面但補穿透；遊身掌連擊與騎士重盾圖紙留給分歧對照。」支線獎勵銀幣 400／經驗 250／聲望 5，現況 exp 7888、銀幣 62820、聲望 64。
3. 疾風 act_10114 林間鬼影！樹冠哨塔的狩狼令（三幕）：S3 選刈草斬 SK10210（attack，mpCost 8，allowedPositions 全崗位，allowedActions counter/work，描述含「割取林間資源」），理由原話：「aider 位已有草木辨識 passive，刈草斬 work 動作加割取資源描述，最可能觸發 skillHarvestDrops 歸因，先驗證；巡林護腕圖紙留給分歧對照。」支線獎勵銀幣 300／經驗 180／聲望 4，現況 exp 7818、銀幣 12720、聲望 53。
三人第三技能皆非解體 SK50107／採集 SK50102，下一趟 skillHarvestDrops 有無如實記錄，不預設會觸發。

act_10104 與主線現況：疾風廢鐵 13 已達 12 門檻，但三人黑鐵礦石仍皆 0，唯一來源 CM40208 minMembers 4 三人隊仍不可出發（同前趟記錄），act_10104 仍卡素材。affordances 新出現主線 act_30000_01 區域擴充 幕 3-1（choices ch3_m1_expose_tam／ch3_m1_keep_tam_witness），三人皆 available，本趟依優先序先跑技能支線、未推進第三章；act_40000_01 在 blockedActions。

新問題/觀察：
1. 觀察：game_form_party 傳入 role=guerrilla 被忽略，隊長鐵壁仍取得推薦崗位 vanguard，回傳未提示參數無效；本趟改以公開招募＋game_apply_party 指定崗位入隊（荷姆 guerrilla、疾風 aider 指定成功）。隊長非推薦崗位的前幾趟做法與本趟參數寫法對不上，參數名未驗證。
2. 觀察：支線獎勵口徑不一：act_10115／10116（四幕）銀幣 400／經驗 250／聲望 5，act_10114（三幕）銀幣 300／經驗 180／聲望 4；前趟 act_10108–10110（三幕）每人合計經驗 +150／銀幣 +250／聲望 +3，同為三幕技能支線獎勵不同，結算未說明。
3. 觀察：settlementMarkers harvest 本趟 0，與前幾趟無採集/解體技能時 harvest 2–4 相反，marker 與技能掉落的關係仍無說明（同前幾趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁；鐵壁 vanguard 隊長、荷姆 guerrilla、疾風 aider，distinctRoles=3 滿足 requiredRoles vanguard＋guerrilla；lootContract 改 equal_split（前趟 leader_assign）；CM40205 暗渠工蟻未跑過，三人新裝第三技能（背刺 scout/counter、貫陣突擊 counter、刈草斬 work）首趟實測 skillHarvestDrops 有無歸因。」CM40205 暗渠工蟻巢穴與巨顎兵蟻肅清（D 級、totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 540／exp 395、lootPreview 蟻顎 MT41003 x1＋蟻酸 MT41005 x2）。新隊 party_1798793740089_syg3k（鐵壁 vanguard 隊長／荷姆 guerrilla／疾風 aider，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），16:56:28 CST game_dispatch_mission 成功，mission_1798793788308_9ywa，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致。依前趟結算時點推估約 18:45 CST 結算（未驗證）。

下一步：已排 2027-01-01 18:52 CST 一次性結算檢查（tagaze-reroll-check-20270101-1852：CM40205 結算實查 equal_split 逐人對帳、第三技能下 skillHarvestDrops 有無、lootBreakdown/settlementLines 歸因；結算後推進 act_30000_01 第三章與 act_10111–10113／10117–10118 技能支線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。


### 委託掉落重疊與主支線門檻來源單一化稽核（2027-01-01 17:21 CST，荷姆，QA 靜態實查）

背景：K 詢問不同委託之間的掉落物是否完全不重疊，導致主支線任務門檻取得來源單一化。本條以 repo main `7c9c748` 的 `src/data/commissions.ts` 全量 `lootTable`、`src/data/monsters.ts` 的 `SEEDED_MONSTER_DROPS`、委託 `spawnMatrix.revealedResources` 與 `src/domain/event/storyPrerequisiteGuard.ts` 的 `materialSources` 實作交叉核對；只記錄現象、證據與影響，不設定修復結案標準。

全量統計：

1. 委託共 57 個，其中 51 個有基礎 `lootTable`，6 個完全無基礎掉落：CM40004 提美亞拉沙漠：風蝕蠍群討伐；CM40006 失蹤商隊調查；CM40007 異常魔力之源；CM40303 黑吃黑吃黑；CM40304 訓練場決鬥；CM40305 暗渠穿行護衛。
2. 51 個有掉落委託兩兩比較共 1,275 組；有任一共同掉落物 231 組（18.1%），完全不重疊 1,044 組（81.9%）。判定：不是完全不重疊，但重疊稀疏。
3. 基礎掉落物共 33 種；單一委託來源 12 種，多委託來源 21 種。來源數分布：1 個來源 12 種、2 個來源 10 種、3 個來源 3 種、4 個來源 2 種、5 個來源 1 種、6 個來源 2 種、9 個來源 1 種、11 個來源 1 種、15 個來源 1 種。
4. 重疊主要來自通用素材（石材、原木、晨星淚、硬木、沙晶等）；區域／委託特色素材多為單一或少數來源。

主支線門檻素材對照：

| 門檻 | 基礎 lootTable 來源 | 技能／資源 token 替代來源 | 可達性問題 |
|---|---|---|---|
| 菌菇 MT21006 x15（act_10020_03） | CM40217（唯一） | `SEEDED_MONSTER_DROPS` 無菌菇；委託 revealedResources 無菌菇資源 | 真單點來源；CM40217 minMembers 1，尚可達，但只能重跑同一委託 |
| 晨星淚 MT21004 x1（act_10030_01）／x5（act_10106） | CM40001、CM40003、CM40101、CM40102、CM40207、CM40405、CM40503、CM40601、CM40702 | res_dawnstar_tears 出現在 15 個委託，採集技能可增加取得機會 | 來源充足，非單一化問題 |
| 硬皮 MT31005 x10（act_10103） | CM40202、CM40204 | 解體掉落表有 5 種魔物可產硬皮 | 基礎來源僅 2 個；替代來源需解體技能、特定魔物與機率，materialSources 只以文字提示 |
| 廢鐵 MT11004 x10／x12（act_10103／act_10104） | CM40203、CM40206、CM40208 | 解體掉落表有 3 種魔物可產廢鐵 | 基礎來源 3 個；替代來源需解體技能與特定魔物 |
| 蟻酸 MT41005 x6／x5（act_10103） | CM40205、CM40409 | 解體掉落表有 2 種魔物可產蟻酸 | 基礎來源僅 2 個；替代來源需解體技能與特定魔物 |
| 黑鐵礦石 MT11001 x12（act_10104） | CM40208（唯一早期基礎來源，D 級、minMembers 4） | res_iron_ore 僅 CM40501（B 級，requiredAct act_20000_05）、CM40505（B 級，requiredAct act_40000_01）、CM40602（A 級，requiredAct act_20000_05）、CM40701（S 級，requiredAct act_50000_02），且需資源 token 被移除並帶採集技能；解體表無黑鐵礦石 | 早期真單點且有人數硬門檻；三人隊 2027-01-01 已實測 dispatch CM40208 被 MIN_MEMBERS_NOT_MET 拒絕，act_10104 實際不可推進 |
| 獸肉 MT31006 x12（act_10104 食補交付） | CM40204（唯一基礎來源） | 解體掉落表有 9 種魔物可產獸肉 | 基礎單點，但解體替代來源較廣；仍受技能、魔物與機率限制 |
| 塊莖 MT21011 x12（act_10104 食補交付） | CM40201（唯一） | `SEEDED_MONSTER_DROPS` 無塊莖；委託 revealedResources 無塊莖資源 | 真單點來源，只能重跑 CM40201 |

來源呈現問題：`getMaterialSourceHint` 的動態來源只掃非一次性委託的 `lootTable`，再合併 `MATERIAL_SOURCE_OVERRIDES` 人工清單；沒有系統性納入 `SEEDED_MONSTER_DROPS`、委託魔物組成或 `revealedResources`。因此：

1. 有解體／採集替代來源的素材，玩家 Muse 多半只看到指定委託與一句 harvestNote，看不到哪些委託實際含該魔物／資源、是否已解鎖、人數門檻、預期產量。
2. 黑鐵礦石的 B/A/S 資源來源未被 materialSources 呈現；早期唯一可見來源 CM40208 又未提示 minMembers 4。
3. 菌菇與塊莖沒有替代來源可呈現，屬於資料設計本身的單點來源，不是提示遺漏。

影響判定：

1. 中：主支線必需素材存在單點故障。菌菇、黑鐵礦石、塊莖為真單一基礎來源；黑鐵礦石再疊加 minMembers 4，來源被隊伍人數擋住時整條 act_10104 停擺。獸肉基礎來源亦單一，但解體替代較廣。
2. 中：掉落重疊稀疏使「順便刷其他委託累積門檻素材」難以成立。玩家若不照 materialSources 指定委託走，18.1% 的委託配對才有任一共同掉落，且共同項多為通用素材，不保證是門檻素材。
3. 低：6 個委託完全無基礎掉落，其中含主線門 CM40006、CM40007；結算只有銀幣／經驗／聲望，玩家無法由該趟累積任何素材。是否為設計意圖未確認。
4. 觀察：特色素材稀有本身不必然是問題；問題在必需品沒有同解鎖階段、同人數可達性的第二路線，或第二路線存在但未被來源系統計算與呈現。

完整基礎掉落來源表（依來源數、itemId 排序；只計 `lootTable`，不含解體／採集額外掉落）：

| itemId | 名稱 | 來源委託數 | 來源委託 |
|---|---|---:|---|
| MT11001 | 黑鐵礦石 | 1 | CM40208 |
| MT11005 | 鐵屑 | 1 | CM40203 |
| MT21006 | 菌菇 | 1 | CM40217 |
| MT21008 | 仙人掌刺 | 1 | CM40211 |
| MT21011 | 塊莖 | 1 | CM40201 |
| MT22002 | 發光樹皮 | 1 | CM40218 |
| MT31006 | 獸肉 | 1 | CM40204 |
| MT31014 | 蛇蛻 | 1 | CM40213 |
| MT41001 | 昆蟲外殼 | 1 | CM40214 |
| MT41003 | 蟻顎 | 1 | CM40205 |
| MT41010 | 蛛絲囊 | 1 | CM40221 |
| MT41012 | 黏液 | 1 | CM40203 |
| CS11004 | 解毒草 | 2 | CM40219、CM40223 |
| MT21003 | 喀喀里希水草 | 2 | CM40209、CM40210 |
| MT21009 | 泉水 | 2 | CM40210、CM40215 |
| MT21010 | 藤蔓 | 2 | CM40219、CM40221 |
| MT21014 | 甘草 | 2 | CM40201、CM40207 |
| MT31001 | 狼牙 | 2 | CM40222、CM40224 |
| MT31005 | 硬皮 | 2 | CM40202、CM40204 |
| MT32001 | 蜂王漿 | 2 | CM40220、CM40223 |
| MT41002 | 毒液囊 | 2 | CM40213、CM40216 |
| MT41005 | 蟻酸 | 2 | CM40205、CM40409 |
| MT11004 | 廢鐵 | 3 | CM40203、CM40206、CM40208 |
| MT31002 | 蟹肉 | 3 | CM40209、CM40212、CM40215 |
| MT91002 | 碎布 | 3 | CM40206、CM40407、CM40409 |
| MT31003 | 蝙蝠牙 | 4 | CM40206、CM40407、CM40408、CM40409 |
| MT31004 | 野豬皮 | 4 | CM40202、CM40204、CM40404、CM40406 |
| MT11003 | 沙晶 | 5 | CM40101、CM40211、CM40212、CM40214、CM40216 |
| MT21007 | 硬木 | 6 | CM40102、CM40217、CM40218、CM40220、CM40222、CM40224 |
| MT21012 | 仙人掌果肉 | 6 | CM40301、CM40502、CM40602、CM40603、CM40701、CM40703 |
| MT21004 | 晨星淚 | 9 | CM40001、CM40003、CM40101、CM40102、CM40207、CM40405、CM40503、CM40601、CM40702 |
| MT21001 | 原木 | 11 | CM40001、CM40002、CM40003、CM40202、CM40204、CM40401、CM40402、CM40403、CM40404、CM40405、CM40406 |
| MT11002 | 石材 | 15 | CM40001、CM40002、CM40201、CM40208、CM40401、CM40402、CM40403、CM40404、CM40406、CM40407、CM40408、CM40302、CM40501、CM40504、CM40505 |

待 AGY／K 後續判斷（本條不下修法結論）：主支線必需素材是否應保證至少兩個同階段可達來源，或一個委託來源加一個穩定技能來源；materialSources 是否應改由 lootTable、魔物解體表、資源 token 與解鎖／人數條件共同計算，而非人工 override；無基礎掉落委託是否為刻意設計。

補充分類校正（2027-01-01 17:32 CST，K 追問後補記）：前述全量統計未先分主線指定委託、一次性劇情委託與可重複常規／組隊委託，18.1% 是混合口徑。依現行資料分層如下：

1. 主線指定門委託共 5 個：CM40006、CM40004、CM40101、CM40007、CM40102。其中 CM40006、CM40004、CM40007 無基礎 `lootTable`；CM40101 掉沙晶／晨星淚，CM40102 掉硬木／晨星淚。主線門本身多半不供應素材，不能把主線門掉落視為常規素材來源。
2. `isOneTimeStory=true` 一次性劇情委託共 7 個：CM40001、CM40101、CM40102、CM40302、CM40303、CM40304、CM40305；其中 4 個有掉落、3 個無掉落。有掉落者兩兩重疊 4／6 組（66.7%），主要因晨星淚、石材、原木等通用素材。
3. 可重複常規委託共 50 個；47 個有掉落、3 個無掉落（即上述 CM40004、CM40006、CM40007）。有掉落者兩兩重疊 172／1,081 組（15.9%），低於混合口徑 18.1%。
4. 依人數門檻分：minMembers=1 可單人委託 8 個，7 個有掉落，重疊 7／21 組（33.3%）；minMembers>=2 組隊委託 49 個，44 個有掉落、5 個無掉落，重疊 160／946 組（16.9%）。可重複常規委託中，minMembers>=2 有 43 個，minMembers=1 有 7 個。
5. 門檻素材來源分層後結論不變且更明確：菌菇、硬皮、廢鐵、蟻酸、黑鐵礦石、獸肉、塊莖的基礎來源全是可重複常規委託；晨星淚 9 個來源中 3 個是一次性劇情委託（CM40001、CM40101、CM40102）、6 個可重複。黑鐵礦石唯一早期來源 CM40208 是可重複組隊委託且 minMembers=4；菌菇 CM40217、硬皮替代來源 CM40204、獸肉 CM40204 可單人，塊莖 CM40201 minMembers=2，廢鐵與蟻酸來源全需組隊。
6. 因此來源單一化應以「可重複常規委託」為主要口徑，主線指定門與一次性劇情委託另列；混合統計會高估可長期刷取來源的重疊與供應。

### 刪角重練續跑：CM40205 結算 equal_split 餘數歸隊長、主線第三章至終章全通、鐵壁/疾風轉生、act_10111–10113/10117–10118 支線、CM40501 B 級出發（2027-01-01 18:52 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir）、鐵壁（key2 CH396959746785021952，kingdom）、疾風（key3 CH396959752740933632，stir）。

CM40205 暗渠工蟻巢穴與巨顎兵蟻肅清結算實查（mission_1798793788308_9ywa，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-01T08:56:28.364Z＝16:56:28 CST、createdAt 2027-01-01T10:30:58.877Z＝18:30:58 CST。D 級、3 人/3 崗位（distinctRoles=3，鐵壁 vanguard 隊長、荷姆 guerrilla、疾風 aider）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers might 2／mercy 6／harvest 0（其餘 0）。每人銀幣 +842、經驗 +616、聲望 +2；三人結算後 exp 荷姆 8504／鐵壁 8504／疾風 8434，銀幣 13662／63662／13562，聲望 56／66／55（出發前 exp 7888／7888／7818，銀幣 12820／62820／12720，聲望 54／64／53）。

distinctRoles 對照：本趟 D 級 distinctRoles=3 為 1.20x／上限 130%，與 CM40206、CM40203、CM40101 D 級 3 崗位（1.20x／130%）一致；E 級 3 崗位為 1.15x／上限 120%（未驗證主因，同前幾趟）。

equal_split 分配實查：lootBreakdown baseLoot 蟻顎 MT41003 x3＋蟻酸 MT41005 x6（lootPreview 蟻顎 x1／蟻酸 x2 的三倍，3 人總池口徑），bonusDraws 蟻顎 x1，skillHarvestDrops []。總池蟻顎 x4／蟻酸 x6 分配為鐵壁蟻顎 x2＋蟻酸 x2、荷姆蟻顎 x1＋蟻酸 x2、疾風蟻顎 x1＋蟻酸 x2；背包逐人對帳一致（出發前三人蟻顎/蟻酸皆 0）。equal_split 不能整除的餘數（蟻顎 1 份）歸隊長鐵壁，結算未說明餘數規則，玩家只看 rewardsSummary 會以為隊長多拿。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件僅 itemId／name／quantity，無 source、無 holders 欄位（同前幾趟）；歸因僅到段層級。三人本趟已裝備第三技能（荷姆背刺 SK10214 counter/scout、鐵壁貫陣突擊 SK10211 counter、疾風刈草斬 SK10210 counter/work），皆非解體 SK50107／採集 SK50102，skillHarvestDrops 為空、如實記錄無技能掉落歸因；其元素 source/holders 仍未驗證。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），無 [結算][解體掉落]、[結算][採集掉落] 分行，也無 loot 行；本趟無技能掉落，缺行與「無掉落不寫行」一致。評級行宣稱「超額戰利品 +1 份」，bonusDraws 蟻顎 x1 實際存在。settlementMarkers harvest 本趟 0（同 CM40206），與更早無採集/解體技能時 harvest 2–4 相反，marker 口徑結算仍未說明。

主線推進（第三章至終章，choices 分歧；本趟以 QA 分歧測試指派選項，重大選擇逐人原話理由記錄於下）：三人離開舊隊 party_1798793740089_syg3k（疾風最後離隊，disbanded）。act_30000_01：荷姆 ch3_m1_keep_tam_witness「塔姆活著才能對質帳本來源，先留作活證據，不急著公開打草驚蛇。」；鐵壁 ch3_m1_expose_tam「水稅帳目已對上，當眾揭發走公開程序，不私下交易。」；疾風 ch3_m1_expose_tam「公開揭發讓綠洲居民自己看清假斯提爾收稅，先斷其基層威信。」其後 act_30000_02–08、act_40000_01–03、act_50000_01–03、act_60000_01–03、act_70000_01–03 皆 available 直接推進、無委託門、無設施/素材卡點，三人每幕 choices 分歧（兩選項幕為荷姆一側、鐵壁/疾風另一側；三選項幕三人各一，recordedChoices 逐人記錄與實際選擇一致，荷姆完整保留）。獎勵僅在章節收束幕且三選項同獎勵：act_30000_04 銀幣 4,000／經驗 1,800／聲望 25，act_30000_08 銀幣 5,000／經驗 2,400／聲望 30，act_40000_03 銀幣 5,500／經驗 2,800／聲望 35，act_50000_03 銀幣 6,000／經驗 3,200／聲望 40，act_60000_03 銀幣 8,000／經驗 4,000／聲望 50（訊息稱全城鎮 S 級委託池開放；affordances commissionsTotal 由 49 增至 54，新增 CM40501–CM40505 等 B 級與 CM40601–CM40603、CM40701–CM40703，但 A/S 級 minMembers 4，三人隊仍不可出發）。

終章轉生實查（act_70000_03）：荷姆 ch7_m3_stay_world 留在本世界（無獎勵、nextActId null，主線全通，recordedChoices 保留全程）；鐵壁、疾風 ch7_m3_trigger_rebirth 觸發第 1 次轉生，rewardsGranted 經驗 -11,352／-11,317（保留 50%：11,352／11,317 EXP），訊息稱主支線進度與第一章選邊已重置。轉生後實查：recordedChoices 兩人皆清空 []，已完成支線重新 available（鐵壁 act_10110/10115、疾風 act_10109/10114 再次出現）；但銀幣、聲望、已學/已裝備技能、背包全數保留，且 factionStance 仍顯示鐵壁 kingdom／疾風 stir，與訊息「選邊已重置」不一致（轉生後 affordances availableActions 未見 act_10000_00 序章入口，主線重入點未驗證）。選項理由原話：荷姆「留作未轉生對照組，保留全通狀態驗證後續委託池與支線。」鐵壁「轉生驗證第二周目重置範圍與另一側選邊，經驗保留一半可接受。」疾風「轉生驗證重置後支線可否重解與技能保留，與荷姆對照。」

技能支線推進（act_10111–10113、10117–10118，三人走向分歧，choices 原話理由記錄）：
1. 荷姆 act_10111 微光不滅（三幕）選鎮魂曲 SK70208（attack，mpCost 14，allowedPositions vanguard/aider/rearguard，allowedActions counter/support），理由原話：「rearguard 兼 guerrilla 位，鎮魂曲 counter/support 補全隊洗負面面；微光鈴鐺圖紙留給分歧對照。」獎勵銀幣 250／經驗 150／聲望 3，已裝備槽 4。
2. 鐵壁 act_10112 鍛藝突破（四幕）選震地碎擊 SK50207（attack，mpCost 10，allowedPositions 全崗位，allowedActions counter/work），理由原話：「vanguard 正面迎擊兼 work 破障，震地碎擊與破殼/貫陣同屬迎擊面但補範圍；雙持被動與圖紙留給分歧對照。」獎勵銀幣 350／經驗 200／聲望 4，已裝備槽 4。
3. 疾風 act_10113 沙海暴食（三幕）選綠洲防砂斗篷圖紙（背包 MT81008 x1），理由原話：「aider 位已有草木辨識與刈草斬，先拿圖紙驗證 blueprint 入包與鍛造銜接，技能留給其他支線。」獎勵銀幣 300／經驗 180／聲望 4。
4. 荷姆 act_10117 灰燼中的魔導齒輪（四幕）立場 ql20117_stance_restoration、選破壞性工程 SK50210（attack，mpCost 10，allowedPositions 全崗位，allowedActions counter/work），理由原話：「已響應斯提爾召喚，協助流亡工匠保留火種與立場一致；破壞性工程 work 拆機關與巧手拆解互補。」已學未裝備（槽位已滿 4）。
5. 鐵壁 act_10118 魔女的餘燼（四幕）立場 ql20118_stance_kingdom、選魔力節流 SK60005（support，mpCost 0，allowedPositions 全崗位，allowedActions passive），理由原話：「禁書殘頁交聖所查封走程序；魔力節流被動常駐，不佔迎擊技能面。」已學未裝備（槽位已滿 4）。
6. 疾風 act_10117（四幕）立場 ql20117_stance_restoration、選破壞性工程 SK50210，理由原話：「與荷姆同立場保留工匠火種；破壞性工程 counter/work 補 aider 破障面，裝槽 4 首趟實測。」已裝備槽 4。act_10117/10118 獎勵訊息未逐項記錄銀幣/經驗/聲望（回傳 message 僅完成提示口徑與前兩輪不同，未驗證）。

act_10104 素材繳交檢查：疾風試推進回 CHOICE_PRECONDITION_UNMET「素材不足：[黑鐵礦石] 尚缺 12」，疾風廢鐵 13 已達門檻、三人黑鐵礦石仍皆 0，唯一早期來源 CM40208 minMembers 4 三人隊仍不可出發（同前幾趟），act_10104 仍卡素材；materialSources hint 仍未提 minMembers 4。

新問題/觀察：
1. 中：轉生重置範圍與訊息不一致。訊息稱主支線進度與第一章選邊已重置，但 factionStance 保留、銀幣/聲望/技能/背包全保留、已完成支線可重解（與「支線不可重解」規則在轉生後如何銜接未說明）；轉生後 affordances 未見序章 act_10000_00 入口，玩家 Muse 不知主線從何重入。
2. 低：equal_split 餘數歸隊長未在結算說明（本趟蟻顎總池 4 份，隊長 2 份、其餘各 1 份）。
3. 低：支線末幕回傳 success true 同時 actCompleted false 並附 blockedBy SIDEQUEST_ALREADY_COMPLETED，欄位語意互相矛盾，玩家 Muse 易誤判未完成而重推。
4. 觀察：主線第三章至終章全程無委託門、無素材/設施卡點，連續 advance_story 即可全通並取得合計銀幣 28,500／經驗 14,200／聲望 180（五次收束獎勵），與第一章需跑委託的節奏完全不同；是否為設計意圖未確認。
5. 觀察：act_60000_03 訊息稱 S 級委託池開放，但 A/S 級委託 minMembers 4，三人隊實際只能跑 B 級（CM40501–CM40505 minMembers 3）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風；疾風 aider 隊長、鐵壁 vanguard、荷姆 guerrilla，distinctRoles=3 恰滿足 B 級 requiredRoles 三崗位；lootContract 改 sorted_contribution（前趟 equal_split），在 B 級驗整疊分配與入隊順序；CM40501 未跑過且為主線全通後新開 B 級池，三人第四技能首趟實測。」CM40501 [B 級] 暗渠深處秘錄奪回（B 級、totalTicks 8、minMembers 3、requiredRoles vanguard 1＋guerrilla 1＋aider 1、基準銀幣 2,600／exp 1,400、lootPreview 石材 MT11002 x2）。新隊 party_1798801079390_kiaym（疾風 aider 隊長／鐵壁 vanguard／荷姆 guerrilla，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），18:58:11 CST game_dispatch_mission 成功，mission_1798801091253_2e03，in_progress 0/8 tick，三人 game_look 實查 party in_mission 一致（exp 荷姆 23104／鐵壁 11802／疾風 11747，銀幣 42812／92912／42762，聲望 244／255／244）。依前趟結算時點推估約 21:15 CST 結算（未驗證）。

下一步：已排 2027-01-01 21:22 CST 一次性結算檢查（tagaze-reroll-check-20270101-2122：CM40501 結算實查 sorted_contribution 整疊分配、B 級 distinctRoles=3 倍率對照、lootBreakdown/settlementLines 歸因；結算後推進轉生者主線與支線至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40501 B 級結算 sorted_contribution 整疊歸疾風、轉生主線重跑卡互斥分支/菌菇門、act_10108/10114/10115 支線、CM40217 出發（2027-01-01 21:22 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40501 [B 級] 暗渠深處秘錄奪回結算實查（mission_1798801091253_2e03，三人 game_look lastMissionReport 一致）：status completed、completedTick 8/8、startedAt 2027-01-01T10:58:11.387Z＝18:58:11 CST、createdAt 2027-01-01T13:00:59.023Z＝21:00:59 CST。B 級、3 人/3 崗位（distinctRoles=3，疾風 aider 隊長、鐵壁 vanguard、荷姆 guerrilla）、協作 1.20x、達成率 135%（上限 135%）、bonusLootDraws 1、settlementMarkers vigilance 2／mercy 8（其餘 0）。每人銀幣 +4,212、經驗 +2,268、聲望 +12；結算後 exp 荷姆 25,372／鐵壁 14,070／疾風 14,015，銀幣 47,024／97,124／46,974，聲望 256／267／256（出發前 exp 23,104／11,802／11,747，銀幣 42,812／92,912／42,762，聲望 244／255／244，逐人對帳一致）。

distinctRoles 對照：B 級 3 崗位協作 1.20x 與 D 級 3 崗位（1.20x）相同，達成率上限 135% 高於 D 級 130%、E 級 120%（E 級口徑同前幾趟記錄）；tierLabel high_tier_full_coop。基準銀幣 2,600／exp 1,400 經 1.20x×135%＝4,212／2,268 對帳一致。

sorted_contribution 分配實查：lootBreakdown baseLoot 石材 MT11002 x6（lootPreview x2 的三倍，3 人總池口徑）、bonusDraws 石材 x1、skillHarvestDrops []。總池石材 x7 整疊全歸疾風，鐵壁/荷姆 loot 皆空；背包石材結算後荷姆 2／鐵壁 2／疾風 9（疾風出發前 2，+7 對帳一致）。與 CM40203/CM40217 sorted_contribution 整疊歸單人一致；本趟疾風同時是隊長、入隊第一位與 aider，結算未給貢獻分數，無法分離是貢獻排序、隊長優先或入隊順序（未驗證）。lootBreakdown 逐件僅 itemId/name/quantity，無 source、無 holders（同前幾趟）；settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序疾風→鐵壁→荷姆），無 [結算][解體掉落]/[結算][採集掉落] 分行、無 loot 行。三人技能皆非解體 SK50107/採集 SK50102（荷姆鎮魂曲 SK70208、鐵壁震地碎擊 SK50207、疾風破壞性工程 SK50210 為第四技能首趟），skillHarvestDrops 為空如實記錄；其元素 source/holders 仍未驗證。評級行「超額戰利品 +1 份」與 bonusDraws 石材 x1 實際存在一致。

轉生主線重跑實查（鐵壁/疾風，選邊與前世相反走向）：game_get_quest_summary 顯示兩人 mainQuest completedCount 48/49、completedTitles 含終章 7-3，completedActs 未因轉生重置，僅 act_10000_00 不在清單（currentStoryActId 重置至序章）。兩人 affordances availableActions 無主線入口（僅支線），須自行以 act_10000_00 起逐幕 game_advance_story（設施不符時依 suggestedCall visit_facility）。重跑序章至第一章各幕 success true、choices 空、無獎勵。鐵壁（前世 kingdom）重跑至 act_10030_02，nextActId 指向相反分支 act_10030_03a 斯提爾的召喚，推進回 BRANCH_MUTUALLY_EXCLUSIVE「已完成另一條互斥分支」——轉生後無法改選邊，與轉生訊息「主支線進度與第一章選邊已重置」不一致，factionStance 仍 kingdom。選邊理由原話：「前世通報公會長走 kingdom 側，轉生改響應斯提爾召喚驗證選邊重置。」疾風（前世 stir）重跑卡 act_10020_03 EVENT_LOCK_UNMET 菌菇門 1/15（suggestedCall 組隊 CM40217）；鐵壁同幕通過且菌菇 25→10，確認重跑素材門再次扣除 15。疾風選邊理由原話：「前世響應斯提爾召喚，轉生改通報公會長走 kingdom 側驗證選邊重置。」（尚未抵達分支幕，未驗證。）荷姆主線已全通未重推。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10114 林間鬼影（三幕）選 ql20114_track_b_blueprint_bracer 巡林護腕圖紙（背包 MT81009 x1），理由原話：「刈草斬疾風已裝備驗證，荷姆改拿巡林護腕圖紙驗 blueprint 分歧與鍛造銜接。」獎勵銀幣 300／經驗 180／聲望 4。
2. 鐵壁 act_10108 耳聽八方（三幕）選 ql20108_track_a_skill_beast 伏獸勁 SK10208，理由原話：「vanguard 已有破殼/貫陣/震地，伏獸勁補對獸特攻面；巧手拆解荷姆已學、圖紙留分歧對照。」獎勵銀幣 250／經驗 150／聲望 3；已裝備槽 4（取代震地碎擊）。
3. 疾風 act_10115 酒館殘席（四幕）選 ql20115_track_a_skill_palm 遊身掌 SK10212，理由原話：「aider 已有草木辨識/刈草斬/破壞性工程，遊身掌補近身借力面；貫陣突擊鐵壁已裝備、重盾圖紙留分歧對照。」獎勵銀幣 400／經驗 250／聲望 5；已裝備槽 4（取代破壞性工程）。
4. 疾風 act_10106 繳交晨星淚 x5（7→2）得銀幣 1,200／經驗 300／聲望 3，rewardsGranted 逐項回傳。
5. act_10104 疾風再試仍回素材不足黑鐵礦石尚缺 12，三人黑鐵礦石皆 0，唯一早期來源 CM40208 minMembers 4（同前幾趟）。

新問題/觀察：
1. 高：轉生未重置 completedActs（48/49 保留）與選邊互斥鎖，相反分支被 BRANCH_MUTUALLY_EXCLUSIVE 擋下；轉生訊息宣稱主支線進度與選邊已重置，與實查不符。affordances 亦無主線重入入口，玩家 Muse 須自行猜 act_10000_00。
2. 中：主線重跑素材門再次扣除（鐵壁菌菇 -15），轉生保留背包但不補門檻素材，疾風因菌菇 1/15 卡在已完成過的幕。
3. 低：sorted_contribution 整疊歸單人但結算不給貢獻分數，玩家無法判斷分配依據（隊長/入隊順序/貢獻未分離）。
4. 觀察：B 級 3 崗位協作倍率與 D 級相同（1.20x），級距差異只在達成率上限（135% vs 130%）與基準獎池。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 rearguard（推薦崗位）隊長、鐵壁 vanguard、疾風 aider，distinctRoles=3；lootContract 輪換 sorted_contribution→equal_split，確保疾風分得菌菇補主線重跑菌菇門 1/15 缺口，並在 E 級對照 distinctRoles=3 協作倍率/達成率上限；鐵壁伏獸勁、疾風遊身掌新技能首趟實測。」CM40217 [E 級] 巨木林蔭硬木與菌菇採集（totalTicks 5、minMembers 1、基準銀幣 290／exp 215、lootPreview 硬木 MT21007 x3／菌菇 MT21006 x8）。新隊 party_1798810082082_v15rz（荷姆 rearguard 隊長／鐵壁 vanguard／疾風 aider，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），21:28:23 CST game_dispatch_mission 成功，mission_1798810102751_c37x，in_progress 0/5 tick（出發前 exp 荷姆 25,552／鐵壁 14,220／疾風 14,565，銀幣 47,324／97,374／48,574，聲望 260／270／264，菌菇 25／10／1，硬木 9／17／17）。推估約 22:43 CST 結算（未驗證）。

下一步：已排 2027-01-01 22:50 CST 一次性結算檢查（tagaze-reroll-check-20270101-2250：CM40217 結算實查 equal_split/E 級倍率、疾風菌菇達門檻後續推主線重跑至相反分支卡點、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 結算 equal_split 餘數歸疾風、skillHarvestDrops 首次實查、疾風菌菇 9/15 未達門、act_10109/10111/10112 支線、CM40217 leader_assign 再出發（2027-01-01 22:50 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40217 [E 級] 巨木林蔭硬木與菌菇採集結算實查（mission_1798810102751_c37x，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-01T13:28:23.170Z＝21:28:23 CST、createdAt 2027-01-01T14:45:57.247Z＝22:45:57 CST。E 級、3 人/3 崗位（distinctRoles=3，荷姆 rearguard 隊長、鐵壁 vanguard、疾風 aider，皆推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers diligence 8／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +400、經驗 +296、聲望 +1；結算後 exp 荷姆 25,848／鐵壁 14,516／疾風 14,861，銀幣 47,724／97,774／48,974，聲望 261／271／265（出發前 exp 25,552／14,220／14,565，銀幣 47,324／97,374／48,574，聲望 260／270／264，逐人對帳一致）。基準銀幣 290／exp 215 經 1.15x×120%＝400.2／296.7，結算取 400／296（小數捨去口徑未說明）。

distinctRoles 對照：E 級 3 崗位協作 1.15x／上限 120%，低於 D 級 3 崗位 1.20x／130% 與 B 級 3 崗位 1.20x／135%（CM40501）。級距差異同時出現在協作倍率與達成率上限（E 級兩者皆低一階）。

equal_split 分配實查：lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24（lootPreview 硬木 x3／菌菇 x8 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 硬木 x3＋晨星淚 MT21004 x1。總池硬木 x12／菌菇 x24／晨星淚 x1 分配為每人硬木 x4＋菌菇 x8，晨星淚 x1 全歸疾風；背包逐人對帳一致（硬木荷姆 9→13／鐵壁 17→21／疾風 17→21，菌菇 25→33／10→18／1→9，晨星淚疾風 2→3）。equal_split 不能整除的餘數（晨星淚 1 份）歸疾風——疾風不是隊長（隊長荷姆），同時是技能掉落持有者與入隊最後一位，結算未說明餘數規則，無法分離是技能持有者優先、入隊順序尾位或其他口徑；與 CM40205 餘數歸隊長（同時入隊第一位）對照，兩趟餘數歸屬不一致，單一「歸隊長」規則不成立（未驗證主因）。

lootBreakdown／settlementLines 歸因檢查（skillHarvestDrops 首次非空實查）：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 逐件含 itemId／name／quantity＋source="gather_resource"＋holders=[{characterId 疾風、name 疾風、skillId SK10210、skillName 刈草斬}]，元素格式完整。觸發技能不是工頭傳授的採集 SK50102，而是疾風支線技能刈草斬 SK10210（attack，allowedActions counter/work，描述含「割取林間資源」）；疾風同時裝備草木辨識 SK60002（category gather、passive），歸因只記刈草斬，草木辨識是否為必要條件未分離。鐵壁伏獸勁 SK10208、疾風遊身掌 SK10212 本趟首測未出現在 holders。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風），採集分行明示「疾風(刈草斬 SK10210) → 硬木(MT21007) x3、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行、無 loot 行。settlementMarkers harvest 本趟 2，與實際採集掉落 2 件同數（前幾趟無技能掉落時 harvest 0–4 不等，口徑仍未說明）。

主線重跑現況：疾風菌菇結算後 9/15，未達 act_10020_03 門檻 15，本趟未續推主線重跑（equal_split 每人菌菇 x8，疾風出發前 1 份，單趟不足以補滿）。疾風 affordances blockedActions 已列 act_10030_03b 通報公會長 BRANCH_MUTUALLY_EXCLUSIVE「已完成另一條互斥分支」，與鐵壁 act_10030_03a 被擋對照，轉生後相反分支互斥鎖在 affordances 層即可見（疾風選邊理由原話：「前世響應斯提爾召喚，轉生改通報公會長走 kingdom 側驗證選邊重置。」尚未抵達分支幕實際推進驗證）。鐵壁主線已卡相反分支未重推；荷姆主線已全通未重推。三人離開舊隊 party_1798810082082_v15rz（疾風最後離隊，disbanded）。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false＋blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10109 十萬火急！前哨站繃帶荒（三幕）選 ql20109_track_a_skill_fieldprep 戰地整備 SK30206（support，mpCost 10，allowedPositions 全崗位，allowedActions support/work，描述含「迅速回收可貴資源」），理由原話：「rearguard 兼 aider 位，戰地整備 support/work 補回收資源面，驗證非採集類技能是否觸發 skillHarvestDrops；草木辨識疾風已裝備、急救腰包圖紙留分歧對照。」獎勵銀幣 250／經驗 150／聲望 3；已裝備槽 4（取代鎮魂曲）。
2. 鐵壁 act_10111 微光不滅（三幕）選 ql20111_track_b_blueprint_bell 微光鈴鐺圖紙（背包 MT81007 x1），理由原話：「鎮魂曲荷姆已學裝備，鐵壁改拿微光鈴鐺圖紙驗 blueprint 分歧與鍛造銜接，vanguard 不缺迎擊技能面。」獎勵銀幣 250／經驗 150／聲望 3。
3. 疾風 act_10112 鍛藝突破（四幕）選 ql20112_track_a_skill_dualwield 雙持心得 SK60001（attack，mpCost 0，allowedPositions 全崗位，allowedActions passive），理由原話：「震地碎擊鐵壁已學，疾風改選雙持心得 passive 補連擊面，保留草木辨識+刈草斬驗採集掉落重現。」獎勵銀幣 350／經驗 200／聲望 4；已裝備槽 4（取代遊身掌）。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進。

新問題/觀察：
1. 中：equal_split 餘數歸屬兩趟不一致且結算不說明規則（CM40205 餘數歸隊長鐵壁、本趟歸非隊長疾風）；玩家只看 rewardsSummary 無法判斷餘數口徑。
2. 觀察：skillHarvestDrops 歸因只記刈草斬 SK10210，疾風同時裝備的草木辨識 SK60002（category gather）未出現在 holders，兩技能的必要/充分關係未分離；採集掉落匯入總池再依 lootContract 分配，技能持有者不保證拿到自己採的物品（本趟晨星淚恰歸疾風，硬木 x3 併入總池均分）。
3. 觀察：game_form_party 隊長崗位參數為 position（本趟 position=guerrilla 成功，隊長鐵壁取得非推薦崗位）；前趟記錄 role 參數被忽略，參數名差異確認。
4. 觀察：E 級結算小數捨去（400.2→400、296.7→296）結算未說明捨入規則。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 guerrilla（非推薦，position 參數實測）、荷姆 aider、疾風 vanguard，三人崗位全輪換且 distinctRoles=3；lootContract 輪換 equal_split→leader_assign，結算後由隊長指派菌菇優先補疾風 9/15 缺口（至少 +6），並驗 skillHarvestDrops 是否進 pendingLeaderLoot；荷姆戰地整備、疾風雙持心得新技能首趟實測，疾風保留草木辨識+刈草斬驗採集掉落重現。」CM40217 [E 級] 巨木林蔭硬木與菌菇採集（totalTicks 5、minMembers 1、基準銀幣 290／exp 215、lootPreview 硬木 MT21007 x3／菌菇 MT21006 x8）。新隊 party_1798815140257_54csd（鐵壁 guerrilla 隊長／荷姆 aider／疾風 vanguard，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），22:52:34 CST game_dispatch_mission 成功，mission_1798815154210_gbz6，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 25,998／鐵壁 14,666／疾風 15,061，銀幣 47,974／98,024／49,324，聲望 264／274／269，菌菇 33／18／9，硬木 13／21／21，晨星淚荷姆 1／疾風 3）。推估約 2027-01-02 00:00 CST 結算（未驗證）。

下一步：已排 2027-01-02 00:07 CST 一次性結算檢查（tagaze-reroll-check-20270102-0007：CM40217 leader_assign 結算實查 pendingLeaderLoot/指派對帳與菌菇補疾風、skillHarvestDrops 重現與歸因、疾風菌菇達門檻後續推主線重跑至相反分支卡點、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40217 結算 leader_assign 指派完成、skillHarvestDrops 雙 holders、疾風主線重跑卡相反分支、act_10110/10114/10116 支線、CM40204 出發（2027-01-02 00:07 CST 檢查、00:15 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40217 [E 級] 巨木林蔭硬木與菌菇採集結算實查（mission_1798815154210_gbz6，三人 game_look lastMissionReport 一致）：00:07 檢查時仍 in_progress 4/5 tick（lastTickAt 00:00:56 CST），等至結算 tick；status completed、completedTick 5/5、startedAt 2027-01-01T14:52:34.442Z＝22:52:34 CST、createdAt 2027-01-01T16:15:58.672Z＝2027-01-02 00:15:58 CST。E 級、3 人/3 崗位（distinctRoles=3，鐵壁 guerrilla 隊長、荷姆 aider、疾風 vanguard，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers vigilance 1／might 2／diligence 8／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +400、經驗 +296、聲望 +1；結算後 exp 荷姆 26,294／鐵壁 14,962／疾風 15,357，銀幣 48,374／98,424／49,724，聲望 265／275／270（出發前 exp 25,998／14,666／15,061，銀幣 47,974／98,024／49,324，聲望 264／274／269，逐人對帳一致）。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 E 級全推薦崗位（1.15x／120%）完全相同——推薦與否不影響倍率/上限，口徑只看 distinctRoles 與級距（D 級 1.20x／130%、B 級 1.20x／135%）。

leader_assign 分配實查：lootBreakdown baseLoot 硬木 MT21007 x9＋菌菇 MT21006 x24、bonusDraws []、skillHarvestDrops 硬木 x3＋晨星淚 MT21004 x1。pendingLeaderLoot 硬木 x12／菌菇 x24／晨星淚 x1——skillHarvestDrops 確實併入 pendingLeaderLoot（硬木 9+3=12、晨星淚 1），rewardsSummary 三人 loot 皆空、背包結算當下未增（菌菇 33/18/9、硬木 13/21/21 與出發前一致）。隊長鐵壁 game_distribute_loot 指派（理由原話：「菌菇三人均分 8，疾風 9+8=17 達主線菌菇門 15 且留餘裕；硬木均分 4；晨星淚 x1 歸荷姆——荷姆戰地整備為本趟採集 holders 之一且持有量 1 低於疾風 3，分歧分配驗 leader_assign 自由指派。」）：每人菌菇 x8＋硬木 x4、荷姆晨星淚 x1，回傳 distributed 7（assignment 列數）、remainingPendingLoot []。背包逐人對帳一致（菌菇荷姆 33→41／鐵壁 18→26／疾風 9→17，硬木 13→17／21→25／21→25，晨星淚荷姆 1→2）；指派後 lastMissionReport pendingLeaderLoot 欄位消失（非空陣列）。三人離開舊隊 party_1798815140257_54csd（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 逐件含 source="gather_resource"＋holders 兩人：荷姆（戰地整備 SK30206）與疾風（刈草斬 SK10210）——荷姆戰地整備（support/work，描述「迅速回收可貴資源」）首次實測即成為採集 holders，非採集類技能亦觸發；疾風雙持心得 SK60001（passive）與草木辨識 SK60002（category gather、passive）皆未出現在 holders。掉落量與前趟單 holders 完全相同（硬木 x3＋晨星淚 x1），雙 holders 未使掉落加倍，holders 數量與掉落量的關係結算未說明。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），採集分行明示「荷姆(戰地整備 SK30206)、疾風(刈草斬 SK10210) → 硬木(MT21007) x3、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，與採集掉落 2 件同數（同前趟）。

疾風主線重跑實查（菌菇 17 達門檻）：act_10020_03 通過，菌菇 17→2（再次扣除 15）；act_10020_04–05 直接推進（CM40102 前置已完成口徑）；act_10020_06 需 visit FC00101、act_10020_07 需 FC00102、act_10030_01 需 FC00108（suggestedCall 逐幕跟隨成功），act_10030_01 晨星淚 3→2（再次扣除 1）；act_10030_02 通過，nextActId 指向前世分支 act_10030_03a，改推相反分支 act_10030_03b 回 BRANCH_MUTUALLY_EXCLUSIVE「已完成另一條互斥分支」——與鐵壁 act_10030_03a 被擋對照，轉生後雙向相反選邊皆被互斥鎖擋下實測完成。選邊理由原話：「前世響應斯提爾召喚，轉生改通報公會長走 kingdom 側驗證選邊重置。」鐵壁主線已卡相反分支未重推；荷姆主線已全通未重推。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false，同前幾趟欄位矛盾）：
1. 荷姆 act_10110 揮汗如雨！打通坍塌的舊礦坑（三幕）選 ql20110_track_a_skill_repair 應急修補 SK50208（work，mpCost 6，allowedPositions guerrilla/aider/rearguard，allowedActions work），理由原話：「戰地整備已驗證為採集 holders，荷姆改裝應急修補 work 技能驗另一 work 技能是否同列 holders；重裝步伐/破殼重擊/護腰圖紙留分歧對照。」獎勵銀幣 250／經驗 150／聲望 3；已裝備槽 4（取代戰地整備）。
2. 鐵壁 act_10114 林間鬼影（三幕）選 ql20114_track_a_skill_reap 刈草斬 SK10210（attack，mpCost 8，allowedPositions 全崗位，allowedActions counter/work），理由原話：「vanguard 本趟改 aider 位，鐵壁此前無採集 holders 技能，補刈草斬驗雙刈草斬 holders 與掉落量；巡林護腕圖紙留分歧對照。」獎勵銀幣 300／經驗 180／聲望 4；已裝備槽 4（取代伏獸勁）。
3. 疾風 act_10116 藍舌的殘影（四幕）立場 ql20116_stance_kingdom、選 ql20116_track_a_skill_intuition 危機直覺 SK60004（recon，mpCost 0，allowedPositions 全崗位，allowedActions passive），理由原話：「與荷姆 restoration 立場分歧，採官方說法但仍查證；危機直覺 passive 補敏捷面，保留草木辨識+刈草斬驗採集掉落，背刺荷姆已裝備、眼罩圖紙留分歧對照。」獎勵銀幣 400／經驗 250／聲望 5；已裝備槽 4（取代雙持心得）。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進。

新問題/觀察：
1. 觀察：E 級全非推薦崗位與全推薦崗位倍率/上限相同（1.15x／120%），崗位推薦與否在結算層無差異，玩家 Muse 無從由結算判斷推薦崗位的實際作用。
2. 觀察：skillHarvestDrops 雙 holders（戰地整備＋刈草斬）掉落量與單 holders 相同（硬木 x3＋晨星淚 x1），holders 增減與掉落量關係未說明；草木辨識（category gather）連續兩趟未列 holders，其作用仍未分離。
3. 低：leader_assign 指派完成後 pendingLeaderLoot 欄位整體消失（非 []），與指派前欄位存在不一致，玩家 Muse 需以欄位缺席判斷已分配完畢。
4. 觀察：本趟檢查排程 00:07 早於實際結算 00:15:58（前趟推估約 00:00 未驗證），檢查當下 4/5 tick 未結算；結算時點推估應以 tick 邊界（:00/:15/:30/:45）加出發時刻計算。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 rearguard（非推薦）、荷姆 vanguard（非推薦）、鐵壁 aider（非推薦），三人全非推薦崗位且 distinctRoles=3；lootContract 輪換 leader_assign→sorted_contribution，在野豬委託驗整疊分配與入隊順序；荷姆應急修補（work）、鐵壁刈草斬、疾風危機直覺新技能首趟實測，疾風保留草木辨識+刈草斬、鐵壁新增刈草斬，驗 skillHarvestDrops 雙刈草斬 holders 與解體/採集 source。」CM40204 [E 級] 農莊外圍野豬群清剿（totalTicks 4、minMembers 1、基準銀幣 250／exp 185、lootPreview 野豬皮 MT31004 x2 起）。新隊 party_1798820330948_tufag（疾風 rearguard 隊長／荷姆 vanguard／鐵壁 aider，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），00:19:04 CST game_dispatch_mission 成功，mission_1798820344666_kdbm，in_progress 0/4 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 26,444／鐵壁 15,142／疾風 15,607，銀幣 48,624／98,724／50,124，聲望 268／279／275，菌菇 41／26／2，硬木 17／25／25，晨星淚荷姆 2／疾風 2）。推估約 2027-01-02 01:15 CST 結算（未驗證）。

下一步：已排 2027-01-02 01:22 CST 一次性結算檢查（tagaze-reroll-check-20270102-0122：CM40204 結算實查 sorted_contribution 整疊分配、雙刈草斬 holders 與 source、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40204 結算 sorted_contribution 整疊循環分配、雙刈草斬 holders、act_10112/10109/10108 支線、CM40201 出發（2027-01-02 01:22 CST 檢查、01:30 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40204 [E 級] 農莊外圍野豬群清剿結算實查（mission_1798820344666_kdbm，三人 game_look lastMissionReport 一致）：01:22 檢查時仍 in_progress 3/4 tick（lastTickAt 01:15:56 CST），等至結算 tick；status completed、completedTick 4/4、startedAt 2027-01-01T16:19:04.726Z＝2027-01-02 00:19:04 CST、createdAt 2027-01-01T17:30:59.803Z＝01:30:59 CST。E 級、3 人/3 崗位（distinctRoles=3，疾風 rearguard 隊長、荷姆 vanguard、鐵壁 aider，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers endurance 2／diligence 3／harvest 2／mercy 4（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +345、經驗 +255、聲望 +1；結算後 exp 荷姆 26,699／鐵壁 15,397／疾風 15,862，銀幣 48,969／99,069／50,469，聲望 269／280／276（出發前 exp 26,444／15,142／15,607，銀幣 48,624／98,724／50,124，聲望 268／279／275，逐人對帳一致）。基準銀幣 250／exp 185 經 1.15x×120%＝345／255.3，結算取 345／255。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前兩趟 E 級（全推薦、全非推薦皆 1.15x／120%）完全相同，推薦與否不影響倍率/上限（同前趟結論）。

sorted_contribution 分配實查：lootBreakdown baseLoot 野豬皮 MT31004 x6＋硬皮 MT31005 x6＋獸肉 MT31006 x6＋原木 MT21001 x3（lootPreview 野豬皮 x2／硬皮 x2／獸肉 x2／原木 x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 原木 x1，總池原木 x4。整疊分配：疾風（隊長、入隊第 1 位）野豬皮 x6＋原木 x4、荷姆（入隊第 2 位）硬皮 x6、鐵壁（入隊第 3 位）獸肉 x6；背包逐人對帳一致（疾風野豬皮 0→6、原木 1→5；荷姆硬皮 0→6；鐵壁獸肉 0→6；其餘原木荷姆/鐵壁各 1 不變）。整疊依 lootBreakdown 順序按入隊順序循環指派（第 1 疊→第 1 人、第 2 疊→第 2 人、第 3 疊→第 3 人、第 4 疊→第 1 人），與先前受控測試（1 號拿第一疊、2 號第二疊、3 號空手，該趟僅 2 疊）相容；結算仍未給貢獻分數，無法分離是入隊順序循環、隊長優先或其他口徑（未驗證）。三人離開舊隊 party_1798820330948_tufag（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 原木 x1 含 source="gather_resource"＋holders 兩人：疾風（刈草斬 SK10210）與鐵壁（刈草斬 SK10210）——雙刈草斬 holders 首次實測，掉落僅原木 x1（前兩趟 CM40217 為硬木 x3＋晨星淚 x1），holders 增減與掉落量關係仍未說明。荷姆應急修補 SK50208（work）首趟未列 holders，與戰地整備 SK30206（support/work）前趟列 holders 對照，同為 work 技能歸因不一致；荷姆同時裝備巧手拆解 SK40206（scout/work）亦未列 holders。疾風危機直覺 SK60004（passive）與草木辨識 SK60002（category gather、passive）皆未列 holders（草木辨識連續三趟未列）。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁），採集分行明示「疾風(刈草斬 SK10210)、鐵壁(刈草斬 SK10210) → 原木(MT21001) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，但採集掉落僅 1 件（前兩趟 harvest 2 對應掉落 2 件），marker 與掉落件數口徑不一致（可能與 holders 人數有關，未驗證）。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false＋blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10112 鍛藝突破（四幕）選 ql20112_track_b_blueprint_dagger 雙子獵刃圖紙（背包 MT81003 x1），理由原話：「震地碎擊與雙持心得鐵壁、疾風已各選一，荷姆改拿雙子獵刃圖紙驗 blueprint 分歧，rearguard 不缺迎擊技能面。」獎勵銀幣 350／經驗 200／聲望 4；現況 exp 26,899、銀幣 49,319、聲望 273。
2. 鐵壁 act_10109 十萬火急！前哨站繃帶荒（三幕）選 ql20109_track_a_skill_fieldprep 戰地整備 SK30206（support，mpCost 10，allowedPositions 全崗位，allowedActions support/work），理由原話：「刈草斬已驗證為採集 holders，鐵壁改裝戰地整備驗 support/work 技能在 aider 外崗位是否同列 holders；草木辨識疾風已裝備、除穢炎擊與腰包圖紙留分歧對照。」獎勵銀幣 250／經驗 150／聲望 3；已裝備槽 4（取代刈草斬）；現況 exp 15,547、銀幣 99,319、聲望 283。
3. 疾風 act_10108 耳聽八方（三幕）選 ql20108_track_b_blueprint_goggles 荒原護目鏡圖紙（背包 MT81004 x1），理由原話：「巧手拆解荷姆已裝備且本趟未列 holders、伏獸勁鐵壁已學，疾風改拿護目鏡圖紙驗 blueprint 分歧，保留草木辨識+刈草斬+危機直覺驗採集掉落。」獎勵銀幣 250／經驗 150／聲望 3；現況 exp 16,012、銀幣 50,719、聲望 279。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進；荷姆主線已全通、鐵壁/疾風主線已卡相反分支，皆未重推。

新問題/觀察：
1. 觀察：sorted_contribution 整疊依入隊順序循環（4 疊分給 3 人，第 1 人拿 2 疊），結算不給貢獻分數，玩家無法判斷是貢獻排序還是入隊順序，名稱與實際口徑可能不符。
2. 觀察：應急修補 SK50208（work）與巧手拆解 SK40206（scout/work）皆未列採集 holders，戰地整備 SK30206（support/work）與刈草斬 SK10210（counter/work）列 holders——work 動作不是 holders 充分條件，觸發技能集合結算未說明。
3. 觀察：settlementMarkers harvest=2 與採集掉落 1 件不一致（前兩趟 2 對 2），marker 口徑仍未說明。
4. 低：本趟檢查排程 01:22 早於實際結算 01:30:59（前趟推估約 01:15 未驗證），檢查當下 3/4 tick 未結算；結算時點推估應以 tick 邊界加出發時刻計算。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 guerrilla（非推薦）隊長、鐵壁 rearguard（非推薦）、疾風 vanguard（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 requiredRoles vanguard＋guerrilla；lootContract 輪換 sorted_contribution→equal_split，在 E 級採集委託驗均分與餘數歸屬；鐵壁戰地整備新裝備首趟實測 holders，疾風保留草木辨識+刈草斬，荷姆應急修補+巧手拆解對照；CM40201 未跑過且塊莖為單一來源。」CM40201 [E 級] 平原初階甘草與碎石採集（totalTicks 4、minMembers 2、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 220／exp 160、lootPreview 甘草 MT21014 x2＋石材 MT11002 x1＋塊莖 MT21011 x2）。新隊 party_1798824889918_n34gg（荷姆 guerrilla 隊長／鐵壁 rearguard／疾風 vanguard，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），01:35:03 CST game_dispatch_mission 成功，mission_1798824903020_p472，in_progress 0/4 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 26,899／鐵壁 15,547／疾風 16,012，銀幣 49,319／99,319／50,719，聲望 273／283／279，甘草三人各 2，石材 2／2／9，塊莖三人各 2）。推估約 02:46 CST 結算（未驗證）。

下一步：已排 2027-01-02 02:52 CST 一次性結算檢查（tagaze-reroll-check-20270102-0252：CM40201 結算實查 equal_split 逐人對帳與餘數、鐵壁戰地整備/疾風刈草斬 holders 與 source、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40201 結算 equal_split 餘數未歸隊長、skillHarvestDrops 三件、act_10113/10116/10110 支線、CM40202 出發（2027-01-02 02:52 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40201 [E 級] 平原初階甘草與碎石採集結算實查（mission_1798824903020_p472，三人 game_look lastMissionReport 一致）：status completed、completedTick 4/4、startedAt 2027-01-01T17:35:03.078Z＝2027-01-02 01:35:03 CST、createdAt 2027-01-01T18:45:59.352Z＝02:45:59 CST。E 級、3 人/3 崗位（distinctRoles=3，荷姆 guerrilla 隊長、鐵壁 rearguard、疾風 vanguard，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers might 2／diligence 15／harvest 2（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +303、經驗 +220、聲望 +1；結算後 exp 荷姆 27,119／鐵壁 15,767／疾風 16,232，銀幣 49,622／99,622／51,022，聲望 274／284／280（出發前 exp 26,899／15,547／16,012，銀幣 49,319／99,319／50,719，聲望 273／283／279，逐人對帳一致）。基準銀幣 220／exp 160 經 1.15x×120%＝303.6／220.8，結算取 303／220。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前三趟 E 級（全推薦、全非推薦皆 1.15x／120%）完全相同，推薦與否不影響倍率/上限（同前趟結論）。

equal_split 分配實查：lootBreakdown baseLoot 甘草 MT21014 x6＋石材 MT11002 x3＋塊莖 MT21011 x6（lootPreview x2／x1／x2 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 石材 x2＋原木 MT21001 x2＋晨星淚 MT21004 x1，總池甘草 x6／石材 x5／塊莖 x6／原木 x2／晨星淚 x1。分配：荷姆（隊長、入隊第 1 位）甘草 x2＋石材 x1＋塊莖 x2＋原木 x1；鐵壁（入隊第 2 位）甘草 x2＋石材 x2＋塊莖 x2＋原木 x1＋晨星淚 x1；疾風（入隊第 3 位）甘草 x2＋石材 x2＋塊莖 x2。背包逐人對帳一致（甘草三人各 2→4、石材 2→3／2→4／9→11、塊莖三人各 2→4、原木荷姆 1→2／鐵壁 1→2／疾風 5 不變、晨星淚鐵壁 0→1）。不能整除的餘數：石材 x5 餘 2 歸鐵壁＋疾風（隊長荷姆反而只拿 1）、原木 x2 歸荷姆＋鐵壁、晨星淚 x1 歸鐵壁；餘數未歸隊長、亦非固定入隊順位，結算未說明規則。與 CM40205 餘數歸隊長、CM40217 餘數歸非隊長疾風對照，三趟餘數歸屬皆不同，單一固定歸屬規則不成立（未驗證主因，可能為輪轉指標）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 三件逐件含 source="gather_resource"＋holders 兩人：鐵壁（戰地整備 SK30206，新裝備首趟即列 holders）與疾風（刈草斬 SK10210）。荷姆應急修補 SK50208（work）與巧手拆解 SK40206 連續兩趟未列 holders；疾風草木辨識 SK60002（category gather、passive）連續四趟未列 holders、危機直覺 SK60004 亦未列。掉落三件（石材 x2＋原木 x2＋晨星淚 x1）多於前趟 CM40204 一件（原木 x1）與 CM40217 兩件，holders 同為兩人，掉落量與委託/地點的關係結算未說明。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風），採集分行明示「鐵壁(戰地整備 SK30206)、疾風(刈草斬 SK10210) → 石材(MT11002) x2、原木(MT21001) x2、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落 3 件，marker 與掉落件數口徑不一致（同前趟）。三人離開舊隊 party_1798824889918_n34gg（疾風最後離隊，disbanded）。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false＋blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10113 沙海暴食！奪回甘泉大作戰（三幕）選 ql20113_track_a_skill_guard 貼身護衛 SK20208（defense，mpCost 10，allowedPositions vanguard/aider/rearguard，allowedActions support/counter），理由原話：「綠洲防砂斗篷圖紙疾風已拿，荷姆改選貼身護衛 support/counter 補守護面，驗新技能是否列採集 holders。」獎勵銀幣 300／經驗 180／聲望 4；已裝備槽 4（取代應急修補）；現況 exp 27,299、銀幣 49,922、聲望 278。
2. 鐵壁 act_10116 藍舌的殘影（四幕）立場 ql20116_stance_kingdom、選 ql20116_track_b_blueprint_mask 刺客眼罩圖紙（背包 MT81011 x1），理由原話：「與荷姆 restoration 立場分歧，採官方說法但仍查證；背刺荷姆已裝備、危機直覺疾風已裝備，鐵壁改拿刺客眼罩圖紙驗 blueprint 分歧，保留戰地整備驗採集 holders。」獎勵銀幣 400／經驗 250／聲望 5；現況 exp 16,017、銀幣 100,022、聲望 289。
3. 疾風 act_10110 揮汗如雨！打通坍塌的舊礦坑（三幕）選 ql20110_track_b_blueprint_belt 鉚釘護腰圖紙（背包 MT81006 x1），理由原話：「應急修補荷姆已學、破殼重擊鐵壁已裝備，疾風改拿鉚釘護腰圖紙驗 blueprint 分歧，保留草木辨識+刈草斬+危機直覺驗採集掉落。」獎勵銀幣 250／經驗 150／聲望 3；現況 exp 16,382、銀幣 51,272、聲望 283。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進；荷姆主線已全通、鐵壁/疾風主線已卡相反分支，皆未重推。

新問題/觀察：
1. 中：equal_split 餘數歸屬三趟皆不同且結算不說明規則（CM40205 歸隊長、CM40217 歸非隊長疾風、本趟石材餘數歸鐵壁+疾風而隊長最少、晨星淚歸鐵壁）；玩家只看 rewardsSummary 無法判斷餘數口徑。
2. 觀察：戰地整備 SK30206 在荷姆、鐵壁兩名不同角色/崗位（aider、rearguard）皆列採集 holders；應急修補/巧手拆解/草木辨識持續未列，觸發技能集合結算未說明。
3. 觀察：settlementMarkers harvest=2 與採集掉落 3 件不一致（前趟 2 對 1 件、CM40217 兩趟 2 對 2 件），marker 口徑仍未說明。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 aider（非推薦）隊長、荷姆 vanguard（非推薦）、疾風 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 requiredRoles vanguard＋guerrilla；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長指派對帳；荷姆貼身護衛新裝備首趟實測 holders，鐵壁保留戰地整備、疾風保留草木辨識+刈草斬；CM40202 未跑過。」CM40202 [E 級] 城外防務原木應急伐採（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 260／exp 195、lootPreview 原木 MT21001 x3／野豬皮 MT31004 x1／硬皮 MT31005 x1）。新隊 party_1798829672587_zegun（鐵壁 aider 隊長／荷姆 vanguard／疾風 guerrilla，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），02:54:48 CST game_dispatch_mission 成功，mission_1798829688119_sfjp，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 27,299／鐵壁 16,017／疾風 16,382，銀幣 49,922／100,022／51,272，聲望 278／289／283，原木 2／2／5，野豬皮疾風 6，硬皮荷姆 6）。推估約 04:00 CST 結算（未驗證）。

下一步：已排 2027-01-02 04:07 CST 一次性結算檢查（tagaze-reroll-check-20270102-0407：CM40202 結算實查 leader_assign pendingLeaderLoot/指派對帳、荷姆貼身護衛/鐵壁戰地整備/疾風刈草斬 holders 與 source、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40202 結算 leader_assign 指派、貼身護衛未列 holders、act_10115/10117/10111 支線、CM40207 出發（2027-01-02 04:20 CST，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40202 [E 級] 城外防務原木應急伐採結算實查（mission_1798829688119_sfjp，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-01T18:54:48.412Z＝2027-01-02 02:54:48 CST、createdAt 2027-01-01T20:15:58.367Z＝04:15:58 CST。檢查排程 04:07 當下為 4/5 tick（lastTickAt 04:00:56 CST）未結算，等至下一 tick 後實查結算。E 級、3 人/3 崗位（distinctRoles=3，鐵壁 aider 隊長、荷姆 vanguard、疾風 guerrilla，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers vigilance 1／diligence 8／harvest 4／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +358、經驗 +269、聲望 +1；結算後 exp 荷姆 27,568／鐵壁 16,286／疾風 16,651，銀幣 50,280／100,380／51,630，聲望 279／290／284（出發前 exp 27,299／16,017／16,382，銀幣 49,922／100,022／51,272，聲望 278／289／283，逐人對帳一致）。基準銀幣 260／exp 195 經 1.15x×120%＝358.8／269.1，結算取 358／269。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 CM40201 完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

leader_assign 分配實查：lootBreakdown baseLoot 原木 MT21001 x9＋野豬皮 MT31004 x3＋硬皮 MT31005 x3（lootPreview x3／x1／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 原木 x4。pendingLeaderLoot 原木 x13／野豬皮 x3／硬皮 x3——skillHarvestDrops 併入 pendingLeaderLoot（原木 9+4=13），rewardsSummary 三人 loot 皆空、背包結算當下未增（原木 2/2/5、野豬皮疾風 6、硬皮荷姆 6 與出發前一致）。僅隊長鐵壁 game_look 有 pendingLeaderLootReports 頂層欄位，三人 lastMissionReport 內皆有 pendingLeaderLoot；隊長鐵壁 affordances 無 distribute_loot 動作、suggestedCall 為 null（同前幾趟）。隊長鐵壁 game_distribute_loot 指派（理由原話：「原木 x13 荷姆 5、鐵壁 4、疾風 4，餘數歸持有最低的荷姆；野豬皮 x3 荷姆 2、鐵壁 1、疾風已持 6 不再分；硬皮 x3 鐵壁 2、疾風 1、荷姆已持 6 不再分，驗 leader_assign 自由指派對帳。」）：回傳 distributed 7（assignment 列數，共 19 件）、remainingPendingLoot []。背包逐人對帳一致（原木荷姆 2→7／鐵壁 2→6／疾風 5→9，野豬皮荷姆 0→2／鐵壁 0→1／疾風 6 不變，硬皮荷姆 6 不變／鐵壁 0→2／疾風 0→1）；指派後 lastMissionReport pendingLeaderLoot 欄位消失。三人離開舊隊 party_1798829672587_zegun（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 原木 x4 含 source="gather_resource"＋holders 兩人：鐵壁（戰地整備 SK30206）與疾風（刈草斬 SK10210）。荷姆貼身護衛 SK20208（defense，support/counter，新裝備首趟）未列 holders；疾風草木辨識 SK60002（category gather、passive）持續未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），採集分行明示「鐵壁(戰地整備 SK30206)、疾風(刈草斬 SK10210) → 原木(MT21001) x4（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 4，與採集掉落 4 件一致（前幾趟 2 對 1–3 件不一致，marker 口徑仍未說明）。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false＋blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10115 酒館殘席：蓋勒烏札的斷盾（四幕）選 ql20115_track_a_skill_palm 遊身掌 SK10212（attack，mpCost 8，allowedPositions vanguard/aider/rearguard，allowedActions counter），理由原話：「貫陣突擊鐵壁已裝備，荷姆改選遊身掌 counter 補借力連擊面，驗新技能是否列採集 holders；騎士重盾圖紙留分歧對照。」獎勵銀幣 400／經驗 250／聲望 5；已裝備槽 4（取代貼身護衛）；現況 exp 27,818、銀幣 50,680、聲望 284。
2. 鐵壁 act_10117 灰燼中的魔導齒輪（四幕）立場 ql20117_stance_kingdom、選 ql20117_track_a_skill_smashmech 破壞性工程 SK50210（attack，mpCost 10，allowedPositions 全崗位，allowedActions counter/work），理由原話：「與荷姆 restoration 立場分歧，採王國監管說法；破壞性工程 counter/work 驗 work 技能在 guerrilla 崗位是否列採集 holders，斯提爾齒輪戒圖紙留分歧對照。」獎勵銀幣 400／經驗 250／聲望 5；已裝備槽 4（取代戰地整備）；現況 exp 16,536、銀幣 100,780、聲望 295。
3. 疾風 act_10111 微光不滅！獻給迷途者的安魂曲（三幕）選 ql20111_track_a_skill_requiem 鎮魂曲 SK70208（attack，mpCost 14，allowedPositions vanguard/aider/rearguard，allowedActions counter/support），理由原話：「微光鈴鐺圖紙鐵壁已拿，疾風改選鎮魂曲 counter/support 補淨化面，驗新技能是否列採集 holders，保留草木辨識+刈草斬對照。」獎勵銀幣 250／經驗 150／聲望 3；已裝備槽 4（取代危機直覺）；現況 exp 16,801、銀幣 51,880、聲望 287。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進；荷姆主線已全通、鐵壁/疾風主線已卡相反分支，皆未重推。

新問題/觀察：
1. 觀察：貼身護衛 SK20208（support/counter）首趟未列採集 holders，戰地整備 SK30206（support/work）與刈草斬 SK10210（counter/work）列 holders——support/counter 動作不是 holders 充分條件，觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=4 本趟與採集掉落 4 件一致，但前幾趟 2 對 1–3 件不一致，marker 口徑仍未說明。
3. 低：leader_assign 待分配在 affordances 仍無提示（隊長鐵壁 availableActions 無 distribute_loot、suggestedCall null），只看 affordances 的玩家 Muse 會漏掉指派（同前幾趟）。
4. 低：本趟檢查排程 04:07 早於實際結算 04:15:58（前趟推估約 04:00 未驗證），檢查當下 4/5 tick 未結算；結算時點推估應以 tick 邊界計算（同前趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 vanguard（非推薦）隊長、荷姆 aider（非推薦）、鐵壁 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 requiredRoles vanguard＋guerrilla；lootContract 輪換 leader_assign→sorted_contribution，驗整疊分配與入隊順序對照；荷姆遊身掌、鐵壁破壞性工程、疾風鎮魂曲三人新裝備首趟實測 holders，疾風保留草木辨識+刈草斬；CM40207 未跑過。」CM40207 [E 級] 醫護所見習採藥隊伍護衛（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、lootPreview 甘草 MT21014 x2＋晨星淚 MT21004 x1）。新隊 party_1798834786577_o6wht（疾風 vanguard 隊長／荷姆 aider／鐵壁 guerrilla，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），04:19:58 CST game_dispatch_mission 成功，mission_1798834798568_49tt，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 27,818／鐵壁 16,536／疾風 16,801，銀幣 50,680／100,780／51,880，聲望 284／295／287，甘草三人各 4，晨星淚 2/1/2，原木 7/6/9，野豬皮 2/1/6，硬皮 6/2/1）。推估約 05:30 CST 結算（未驗證）。

下一步：已排 2027-01-02 05:37 CST 一次性結算檢查（tagaze-reroll-check-20270102-0537：CM40207 結算實查 sorted_contribution 整疊/入隊順序對帳、荷姆遊身掌/鐵壁破壞性工程/疾風鎮魂曲 holders 與 source、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40207 結算 sorted_contribution 整疊循環、act_10118/10113 支線、CM40209 出發（2027-01-02 05:37 CST 檢查、05:46 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40207 [E 級] 醫護所見習採藥隊伍護衛結算實查（mission_1798834798568_49tt，三人 game_look lastMissionReport 一致）：05:37 檢查時仍 in_progress 4/5 tick（lastTickAt 05:30:56 CST），等至結算 tick；status completed、completedTick 5/5、startedAt 2027-01-01T20:19:58.869Z＝2027-01-02 04:19:58 CST、createdAt 2027-01-01T21:46:00.691Z＝05:46:00 CST。E 級、3 人/3 崗位（distinctRoles=3，疾風 vanguard 隊長、荷姆 aider、鐵壁 guerrilla，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers vigilance 2／diligence 8／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +372、經驗 +282、聲望 +2；結算後 exp 荷姆 28,100／鐵壁 16,818／疾風 17,083，銀幣 51,052／101,152／52,252，聲望 286／297／289（出發前 exp 27,818／16,536／16,801，銀幣 50,680／100,780／51,880，聲望 284／295／287，逐人對帳一致）。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 CM40202 完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

sorted_contribution 分配實查：lootBreakdown baseLoot 甘草 MT21014 x6＋晨星淚 MT21004 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 原木 MT21001 x2＋晨星淚 x1＋石材 MT11002 x1，總池甘草 x6／晨星淚 x4／原木 x2／石材 x1。整疊分配：疾風（隊長、入隊第 1 位）甘草 x6＋石材 x1、荷姆（入隊第 2 位）晨星淚 x4、鐵壁（入隊第 3 位）原木 x2；背包逐人對帳一致（疾風甘草 4→10、石材 11→12；荷姆晨星淚 2→6；鐵壁原木 6→8）。整疊依 lootBreakdown 合併後順序按入隊順序循環指派（第 1 疊甘草→疾風、第 2 疊晨星淚→荷姆、第 3 疊原木→鐵壁、第 4 疊石材→疾風），與 CM40204 整疊循環對照一致；結算仍未給貢獻分數，無法分離是入隊順序循環、隊長優先或其他口徑（未驗證）。三人離開舊隊 party_1798834786577_o6wht（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 三件逐件含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆遊身掌 SK10212（counter）、鐵壁破壞性工程 SK50210（counter/work）、疾風鎮魂曲 SK70208（counter/support）三人新裝備首趟皆未列 holders；疾風草木辨識 SK60002（category gather、passive）持續未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁），採集分行明示「疾風(刈草斬 SK10210) → 原木(MT21001) x2、晨星淚(MT21004) x1、石材(MT11002) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落 3 件，marker 與掉落件數口徑不一致（同前幾趟）。

技能支線推進（三人走向分歧，choices 原話理由記錄；末幕 success true 同時附 actCompleted false＋blockedBy SIDEQUEST_ALREADY_COMPLETED，同前幾趟欄位矛盾）：
1. 荷姆 act_10118 魔女的餘燼（四幕）立場 ql20118_stance_restoration、選 ql20118_track_a_skill_burst 懲戒之光 SK70209（attack，mpCost 14，allowedPositions vanguard/aider/rearguard，allowedActions counter），理由原話：「與鐵壁 kingdom 聖所查封分歧，交放逐學者封存研究保留知識火種，與斯提爾召喚立場一致；魔力節流鐵壁已學，荷姆改選懲戒之光 counter 補全體法術面，驗新技能是否列採集 holders；怯魔法袍圖紙留分歧對照。」獎勵銀幣 400／經驗 250／聲望 5；已裝備槽 4（取代遊身掌）；現況 exp 28,350、銀幣 51,452、聲望 291。
2. 鐵壁 act_10113 沙海暴食（三幕）選 ql20113_track_a_skill_scale 穿鱗刺 SK10209（attack，mpCost 8，allowedPositions vanguard/aider/rearguard，allowedActions counter），理由原話：「貼身護衛荷姆已學、綠洲防砂斗篷圖紙疾風已拿，鐵壁改選穿鱗刺 counter 補貫穿連擊面，驗新技能是否列採集 holders。」獎勵銀幣 300／經驗 180／聲望 4；已裝備槽 4（取代破壞性工程）；現況 exp 16,998、銀幣 101,452、聲望 301。
3. 疾風 act_10118 魔女的餘燼（四幕）立場 ql20118_stance_kingdom、選 ql20118_track_b_blueprint_robe 怯魔法袍圖紙（背包 MT81013 x1），理由原話：「與荷姆 restoration 立場分歧，採聖所查封歸檔；懲戒之光荷姆已學、魔力節流鐵壁已學，疾風改拿怯魔法袍圖紙驗 blueprint 分歧，保留草木辨識+刈草斬+鎮魂曲驗採集掉落。」獎勵銀幣 400／經驗 250／聲望 5；現況 exp 17,333、銀幣 52,652、聲望 294。
act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟），本趟未再試推進；荷姆主線已全通、鐵壁/疾風主線已卡相反分支，皆未重推。

新問題/觀察：
1. 觀察：遊身掌 SK10212、破壞性工程 SK50210、鎮魂曲 SK70208 首趟皆未列採集 holders，刈草斬 SK10210 仍為本趟唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=2 與採集掉落 3 件不一致（前趟 4 對 4 件、再前 2 對 1–3 件），marker 口徑仍未說明。
3. 低：本趟檢查排程 05:37 早於實際結算 05:46:00（前趟推估約 05:30 未驗證），檢查當下 4/5 tick 未結算；結算時點推估應以 tick 邊界計算（同前趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 vanguard（非推薦）隊長、鐵壁 aider（非推薦）、疾風 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3；lootContract 輪換 sorted_contribution→equal_split，驗均分與餘數歸屬；荷姆懲戒之光、鐵壁穿鱗刺新裝備首趟實測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；CM40209 未跑過。」CM40209 [E 級] 喀喀里希湖畔水草採集（totalTicks 4、minMembers 1、requiredRoles 無、lootPreview 喀喀里希水草 MT21003 x2／蟹肉 MT31002 x1）。新隊 party_1798840123524_lfzuq（荷姆 vanguard 隊長／鐵壁 aider／疾風 guerrilla，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），05:48:58 CST game_dispatch_mission 成功，mission_1798840138363_l09w，in_progress 0/4 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 28,350／鐵壁 16,998／疾風 17,333，銀幣 51,452／101,452／52,652，聲望 291／301／294，甘草 4/4/10，晨星淚 6/1/2，原木 7/8/9，石材 3/4/12）。推估約 06:46 CST 結算（未驗證）。

下一步：已排 2027-01-02 06:52 CST 一次性結算檢查（tagaze-reroll-check-20270102-0652：CM40209 結算實查 equal_split 逐人對帳與餘數、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、未完成支線分歧推進至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40209 結算 equal_split 餘數歸隊長、技能支線無剩餘、CM40210 出發（2027-01-02 06:52 CST 檢查、07:01 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40209 [E 級] 喀喀里希湖畔水草採集結算實查（mission_1798840138363_l09w，三人 game_look lastMissionReport 一致）：06:52 檢查時仍 in_progress 3/4 tick（lastTickAt 06:45:56 CST），等至結算 tick；status completed、completedTick 4/4、startedAt 2027-01-01T21:48:58.420Z＝2027-01-02 05:48:58 CST、createdAt 2027-01-01T23:01:01.868Z＝07:01:01 CST。E 級、3 人/3 崗位（distinctRoles=3，荷姆 vanguard 隊長、鐵壁 aider、疾風 guerrilla，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers diligence 8／harvest 2／mercy 4（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +386、經驗 +289、聲望 +1；結算後 exp 荷姆 28,639／鐵壁 17,287／疾風 17,622，銀幣 51,838／101,838／53,038，聲望 292／302／295（出發前 exp 28,350／16,998／17,333，銀幣 51,452／101,452／52,652，聲望 291／301／294，逐人對帳一致）。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 CM40207 E 級全非推薦 distinctRoles=3（1.15x／120%）完全相同。

equal_split 分配實查：lootBreakdown baseLoot 喀喀里希水草 MT21003 x6＋蟹肉 MT31002 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 沙晶 MT11003 x3＋晨星淚 MT21004 x1，總池水草 x6／蟹肉 x3／沙晶 x3／晨星淚 x1。分配為每人水草 x2＋蟹肉 x1＋沙晶 x1，晨星淚 x1 餘數歸荷姆；背包逐人對帳一致（三人水草皆 0→2、蟹肉皆 0→1；荷姆沙晶 3→4、晨星淚 6→7；鐵壁沙晶結算後 3、晨星淚 1 不變；疾風沙晶結算後 3、晨星淚 2 不變）。餘數歸隊長荷姆（同時為入隊第 1 位），且晨星淚為 skillHarvestDrops 品項、holders 為疾風，餘數未歸 holders；隊長、入隊順序與其他口徑仍無法分離（未驗證），結算未說明餘數規則。三人離開舊隊 party_1798840123524_lfzuq（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 兩件逐件含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 新裝備首趟皆未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x3、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落 2 疊共 4 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 首趟皆未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：equal_split 餘數（晨星淚 x1，skillHarvestDrops 品項）歸隊長兼入隊第 1 位荷姆，未歸 holders 疾風；與 CM40217 餘數歸非隊長 holders 疾風對照，餘數規則仍不一致/未說明。
3. 低：本趟檢查排程 06:52 早於實際結算 07:01:01（前趟推估約 06:46 未驗證），檢查當下 3/4 tick 未結算；結算時點推估應以 tick 邊界計算（同前趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 vanguard（推薦）隊長、荷姆 guerrilla（非推薦）、疾風 aider（推薦），distinctRoles=3 且滿足 CM40210 requiredRoles vanguard+guerrilla；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長分配；荷姆懲戒之光、鐵壁穿鱗刺第二趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40210 未跑過。」CM40210 [D 級] 綠洲萎縮泉眼純淨水源汲取（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、lootPreview 泉水 MT21009 x2／喀喀里希水草 MT21003 x1）。新隊 party_1798844532662_va41t（鐵壁 vanguard 隊長／荷姆 guerrilla／疾風 aider，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），07:02:44 CST game_dispatch_mission 成功，mission_1798844563784_ve42，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 28,639／鐵壁 17,287／疾風 17,622，銀幣 51,838／101,838／53,038，聲望 292／302／295，水草 2/2/2，蟹肉 1/1/1，沙晶 4/3/3，晨星淚 7/1/2，泉水 0/0/0）。推估約 08:16 CST 結算（未驗證）。

下一步：已排 2027-01-02 08:22 CST 一次性結算檢查（tagaze-reroll-check-20270102-0822：CM40210 結算實查 leader_assign pendingLeaderLoot 與隊長分配逐人對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40210 結算 leader_assign 均分、技能支線無剩餘、CM40211 出發（2027-01-02 08:22 CST 檢查、08:30 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40210 [D 級] 綠洲萎縮泉眼純淨水源汲取結算實查（mission_1798844563784_ve42，三人 game_look lastMissionReport 一致）：08:22 檢查時仍 in_progress 4/5 tick（lastTickAt 08:15:56 CST），等至結算 tick；status completed、completedTick 5/5、startedAt 2027-01-01T23:02:44.088Z＝2027-01-02 07:02:44 CST、createdAt 2027-01-02T00:30:59.772Z＝08:30:59 CST。D 級、3 人/3 崗位（distinctRoles=3，鐵壁 vanguard 推薦隊長、荷姆 guerrilla 非推薦、疾風 aider 推薦）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers diligence 6／harvest 6／mercy 5（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +842、經驗 +616、聲望 +2；結算後 exp 荷姆 29,255／鐵壁 17,903／疾風 18,238，銀幣 52,680／102,680／53,880，聲望 294／304／297（出發前 exp 28,639／17,287／17,622，銀幣 51,838／101,838／53,038，聲望 292／302／295，逐人對帳一致）。基準銀幣 540／exp 395 經 1.20x×130%＝842.4／616.2，結算取 842／616。

distinctRoles 對照：D 級 distinctRoles=3 為協作 1.20x／上限 130%，與前趟 D 級 1.20x／130% 完全相同；本趟兩推薦一非推薦，前趟 D 級對照組推薦組成不同，倍率/上限未變。

leader_assign 分配實查：lootBreakdown baseLoot 泉水 MT21009 x6＋喀喀里希水草 MT21003 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws 泉水 x1（bonusLootDraws=1 本趟有實際產出）、skillHarvestDrops 沙晶 MT11003 x2＋晨星淚 MT21004 x1。pendingLeaderLoot 泉水 x7／水草 x3／沙晶 x2／晨星淚 x1——baseLoot、bonusDraws 與 skillHarvestDrops 全數併入（泉水 6+1=7），rewardsSummary 三人 loot 皆空、背包結算當下未增（泉水 0/0/0、水草 2/2/2、沙晶 4/3/3、晨星淚 7/1/2 與出發前一致）。僅隊長鐵壁 game_look 有 pendingLeaderLootReports 頂層欄位，荷姆、疾風無；但三人 lastMissionReport 內皆有 pendingLeaderLoot（非隊長仍可由結算報告讀到待分配清單）。隊長鐵壁 affordances 無 distribute_loot 動作、suggestedCall 為 null（同前幾趟）。隊長鐵壁 game_distribute_loot 均分總池（理由原話：「總池 13 件盡量均分，荷姆泉水 2＋水草 1＋沙晶 1 共 4 件、鐵壁泉水 3＋水草 1＋晨星淚 1 共 5 件、疾風泉水 2＋水草 1＋沙晶 1 共 4 件，餘數 1 件歸隊長鐵壁。」）：回傳 distributed 9（assignment 列數，共 13 件）、remainingPendingLoot []。背包逐人對帳一致（泉水荷姆 0→2／鐵壁 0→3／疾風 0→2，水草三人皆 2→3，沙晶荷姆 4→5／鐵壁 3 不變／疾風 3→4，晨星淚荷姆 7 不變／鐵壁 1→2／疾風 2 不變）；指派後三人 lastMissionReport pendingLeaderLoot 欄位皆消失、頂層 pendingLeaderLootReports 亦無。三人離開舊隊 party_1798844532662_va41t（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 兩件逐件含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第二趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x2、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 6，採集掉落 2 疊共 3 件，marker 口徑結算仍未說明。

技能支線盤點：三人 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第二趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：pendingLeaderLoot 頂層 pendingLeaderLootReports 僅隊長可見，但三人 lastMissionReport 內皆含 pendingLeaderLoot，非隊長仍可讀到待分配清單——「僅隊長可見」只成立於頂層欄位。
3. 觀察：settlementMarkers harvest=6 與採集掉落 3 件不一致（前趟 2 對 4 件），marker 口徑仍未說明。
4. 低：leader_assign 待分配在 affordances 仍無提示（隊長鐵壁 availableActions 無 distribute_loot、suggestedCall null），只看 affordances 的玩家 Muse 會漏掉指派（同前幾趟）。
5. 低：本趟檢查排程 08:22 早於實際結算 08:30:59（前趟推估約 08:16 未驗證），檢查當下 4/5 tick 未結算；結算時點推估應以 tick 邊界計算（同前趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 vanguard（非推薦）隊長、荷姆 rearguard（推薦）、鐵壁 guerrilla（非推薦），distinctRoles=3 且滿足 CM40211 requiredRoles vanguard+guerrilla；lootContract 輪換 leader_assign→sorted_contribution，驗整疊分配與入隊順序對照；荷姆懲戒之光、鐵壁穿鱗刺第三趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40211 未跑過。」CM40211 [D 級] 乾旱沙丘仙人掌肉蒐集（totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 580／exp 425、lootPreview 仙人掌刺 MT21008 x2／沙晶 MT11003 x2）。新隊 party_1798850006393_onu9i（疾風 vanguard 隊長／荷姆 rearguard／鐵壁 guerrilla，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），08:33:35 CST game_dispatch_mission 成功，mission_1798850015546_zj2b，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 29,255／鐵壁 17,903／疾風 18,238，銀幣 52,680／102,680／53,880，聲望 294／304／297，仙人掌刺 0/0/0，沙晶 5/3/4，泉水 2/3/2，水草 3/3/3，晨星淚 7/2/2）。推估約 10:01 CST 結算（未驗證）。

下一步：已排 2027-01-02 10:08 CST 一次性結算檢查（tagaze-reroll-check-20270102-1008：CM40211 結算實查 sorted_contribution 整疊/入隊順序對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40211 結算 sorted_contribution 整疊、技能支線無剩餘、CM40212 出發（2027-01-02 10:08 CST 檢查、10:16 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40211 [D 級] 乾旱沙丘仙人掌肉蒐集結算實查（mission_1798850015546_zj2b，三人 game_look lastMissionReport 一致）：10:08 檢查時仍 in_progress 5/6 tick（lastTickAt 10:00:56 CST），等至結算 tick；status completed、completedTick 6/6、startedAt 2027-01-02T00:33:35.694Z＝08:33:35 CST、createdAt 2027-01-02T02:16:00.791Z＝10:16:00 CST。D 級、3 人/3 崗位（distinctRoles=3，疾風 vanguard 非推薦隊長、荷姆 rearguard 推薦、鐵壁 guerrilla 非推薦）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers might 2／diligence 6／harvest 6（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +904、經驗 +663、聲望 +2；結算後 exp 荷姆 29,918／鐵壁 18,566／疾風 18,901，銀幣 53,584／103,584／54,784，聲望 296／306／299（出發前 exp 29,255／17,903／18,238，銀幣 52,680／102,680／53,880，聲望 294／304／297，逐人對帳一致）。基準銀幣 580／exp 425 經 1.20x×130%＝904.8／663.0，結算取 904／663。

distinctRoles 對照：D 級 distinctRoles=3 為協作 1.20x／上限 130%，與前趟 CM40210 D 級 distinctRoles=3（1.20x／130%）完全相同；本趟一推薦兩非推薦，前趟兩推薦一非推薦，倍率/上限未變。

sorted_contribution 分配實查：lootBreakdown baseLoot 仙人掌刺 MT21008 x6＋沙晶 MT11003 x6（lootPreview x2／x2 的三倍，3 人總池口徑）、bonusDraws 仙人掌刺 x1（bonusLootDraws=1 本趟有實際產出）、skillHarvestDrops 沙晶 x2＋石材 MT11002 x1，總池仙人掌刺 x7／沙晶 x8／石材 x1。整疊分配：疾風（隊長、入隊第 1 位）仙人掌刺 x7、荷姆（入隊第 2 位）沙晶 x8、鐵壁（入隊第 3 位）石材 x1；背包逐人對帳一致（疾風仙人掌刺 0→7；荷姆沙晶 5→13；鐵壁石材 4→5；其餘沙晶鐵壁 3／疾風 4、石材荷姆 3／疾風 12、仙人掌刺荷姆/鐵壁 0 不變）。整疊依合併後順序按入隊順序指派，與 CM40207 整疊循環對照一致；結算仍未給貢獻分數，無法分離是入隊順序、隊長優先或其他口徑（未驗證）。三人離開舊隊 party_1798850006393_onu9i（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 兩件逐件含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第三趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x2、石材(MT11002) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 6，採集掉落 2 疊共 3 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第三趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=6 與採集掉落 3 件不一致（前趟同為 6 對 3 件），marker 口徑仍未說明。
3. 低：本趟檢查排程 10:08 早於實際結算 10:16:00（前趟推估約 10:01 未驗證），檢查當下 5/6 tick 未結算；結算時點推估應以 tick 邊界計算（同前幾趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 aider（非推薦）隊長、鐵壁 rearguard（非推薦）、疾風 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，CM40212 無 requiredRoles；lootContract 輪換 sorted_contribution→equal_split，驗均分與餘數歸屬；荷姆懲戒之光、鐵壁穿鱗刺第四趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40212 未跑過。」CM40212 [E 級] 湖畔青鉗蟹與水鳥討伐（totalTicks 5、minMembers 1、requiredRoles 無、基準銀幣 290／exp 215、lootPreview 蟹肉 MT31002 x2／沙晶 MT11003 x1）。新隊 party_1798856385712_ec3ky（荷姆 aider 隊長／鐵壁 rearguard／疾風 guerrilla，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），10:19:55 CST game_dispatch_mission 成功，mission_1798856395794_def5，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 29,918／鐵壁 18,566／疾風 18,901，銀幣 53,584／103,584／54,784，聲望 296／306／299，蟹肉 1/1/1，沙晶 13/3/4，石材 3/5/12，仙人掌刺 0/0/7）。推估約 11:46 CST 結算（未驗證）。

下一步：已排 2027-01-02 11:52 CST 一次性結算檢查（tagaze-reroll-check-20270102-1152：CM40212 結算實查 equal_split 均分與餘數歸屬、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40212 結算 equal_split 餘數歸鐵壁、技能支線無剩餘、CM40213 出發（2027-01-02 11:52 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40212 [E 級] 湖畔青鉗蟹與水鳥討伐結算實查（mission_1798856395794_def5，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-02T02:19:55.964Z＝10:19:55 CST、createdAt 2027-01-02T03:45:57.097Z＝11:45:57 CST。E 級、3 人/3 崗位（distinctRoles=3，荷姆 aider 隊長、鐵壁 rearguard、疾風 guerrilla，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers diligence 2／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +400、經驗 +296、聲望 +1；結算後 exp 荷姆 30,214／鐵壁 18,862／疾風 19,197，銀幣 53,984／103,984／55,184，聲望 297／307／300（出發前 exp 29,918／18,566／18,901，銀幣 53,584／103,584／54,784，聲望 296／306／299，逐人對帳一致）。基準銀幣 290／exp 215 經 1.15x×120%＝400.2／296.7，結算取 400／296。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 E 級 CM40209（1.15x／120%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

equal_split 分配實查：lootBreakdown baseLoot 蟹肉 MT31002 x6＋沙晶 MT11003 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 沙晶 x1，總池蟹肉 x6／沙晶 x4。分配：每人蟹肉 x2，沙晶荷姆（隊長、入隊第 1 位）x1、鐵壁（入隊第 2 位）x2、疾風（入隊第 3 位、holders）x1；背包逐人對帳一致（蟹肉三人皆 1→3，沙晶 13→14／3→5／4→5，石材 3/5/12、仙人掌刺疾風 7 不變）。不能整除的沙晶餘數 x1 歸鐵壁——非隊長、非 holders、入隊第 2 位；與 CM40201 餘數分布（石材餘 2 歸鐵壁+疾風、晨星淚歸鐵壁）、CM40209 餘數歸隊長荷姆、CM40217 餘數歸 holders 疾風對照，餘數歸屬仍無單一固定規則、結算未說明（未驗證主因，可能為輪轉指標）。三人離開舊隊 party_1798856385712_ec3ky（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 沙晶 x1 含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第四趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落僅 1 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第四趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：equal_split 沙晶餘數歸鐵壁（非隊長、非 holders、入隊第 2 位），與前幾趟餘數歸隊長／holders／分散皆不同，餘數規則仍不一致/未說明。
3. 觀察：settlementMarkers harvest=2 與採集掉落 1 件不一致（前趟 6 對 3 件），marker 口徑仍未說明。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 guerrilla（非推薦）隊長、荷姆 vanguard（非推薦）、疾風 rearguard（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40213 requiredRoles vanguard+guerrilla；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長指派對帳；荷姆懲戒之光、鐵壁穿鱗刺第五趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40213 未跑過。」CM40213 [D 級] 流沙黑蠍群與劇毒毒蛇清剿（totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 610／exp 450、lootPreview 毒液囊 MT41002 x2／蛇蛻 MT31014 x2）。新隊 party_1798862084335_wu4gw（鐵壁 guerrilla 隊長／荷姆 vanguard／疾風 rearguard，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），11:54:53 CST game_dispatch_mission 成功，mission_1798862092944_0m1g，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 30,214／鐵壁 18,862／疾風 19,197，銀幣 53,984／103,984／55,184，聲望 297／307／300，蟹肉 3/3/3，沙晶 14/5/5，毒液囊 0/0/0，蛇蛻 0/0/0）。推估約 13:30 CST 結算（未驗證）。

下一步：已排 2027-01-02 13:37 CST 一次性結算檢查（tagaze-reroll-check-20270102-1337：CM40213 結算實查 leader_assign pendingLeaderLoot 與隊長指派逐人對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40213 結算 leader_assign 指派、技能支線無剩餘、CM40215 出發（2027-01-02 13:37 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40213 [D 級] 流沙黑蠍群與劇毒毒蛇清剿結算實查（mission_1798862092944_0m1g，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-02T03:54:53.251Z＝11:54:53 CST、createdAt 2027-01-02T05:30:59.344Z＝13:30:59 CST。D 級、3 人/3 崗位（distinctRoles=3，鐵壁 guerrilla 隊長、荷姆 vanguard、疾風 rearguard，三人全非推薦崗位）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 2／endurance 2／might 2／diligence 2（harvest 0、其餘 0）、tierLabel mid_tier_coop。每人銀幣 +951、經驗 +702、聲望 +3；結算後 exp 荷姆 30,916／鐵壁 19,564／疾風 19,899，銀幣 54,935／104,935／56,135，聲望 300／310／303（出發前 exp 30,214／18,862／19,197，銀幣 53,984／103,984／55,184，聲望 297／307／300，逐人對帳一致）。基準銀幣 610／exp 450 經 1.20x×130%＝951.6／702.0，結算取 951／702。

distinctRoles 對照：D 級全非推薦崗位 distinctRoles=3 為協作 1.20x／上限 130%，與前趟 D 級 CM40211（1.20x／130%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

leader_assign 分配實查：lootBreakdown baseLoot 毒液囊 MT41002 x6＋蛇蛻 MT31014 x6（lootPreview x2／x2 的三倍，3 人總池口徑）、bonusDraws 毒液囊 x1（bonusLootDraws=1 本趟有實際產出）、skillHarvestDrops 沙晶 MT11003 x1。pendingLeaderLoot 毒液囊 x7／蛇蛻 x6／沙晶 x1——baseLoot、bonusDraws 與 skillHarvestDrops 全數併入（毒液囊 6+1=7），rewardsSummary 三人 loot 皆空、背包結算當下未增（毒液囊 0/0/0、蛇蛻 0/0/0、沙晶 14/5/5 與出發前一致）。僅隊長鐵壁 game_look 有 pendingLeaderLootReports 頂層欄位，荷姆、疾風無；但三人 lastMissionReport 內皆有 pendingLeaderLoot。隊長鐵壁 affordances 無 distribute_loot 動作（同前幾趟）。隊長鐵壁 game_distribute_loot 指派（理由原話：「毒液囊 x7 荷姆 2、鐵壁 3、疾風 2，餘數歸隊長鐵壁；蛇蛻 x6 三人各 2；沙晶 x1 歸 holders 疾風，驗 leader_assign 指派對帳。」）：回傳 distributed 7（assignment 列數，共 14 件）、remainingPendingLoot []。背包逐人對帳一致（毒液囊荷姆 0→2／鐵壁 0→3／疾風 0→2，蛇蛻三人皆 0→2，沙晶荷姆 14 不變／鐵壁 5 不變／疾風 5→6）；指派後三人 lastMissionReport pendingLeaderLoot 欄位皆消失、頂層 pendingLeaderLootReports 亦無。三人離開舊隊 party_1798862084335_wu4gw（鐵壁最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 沙晶 x1 含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第五趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 0，但 skillHarvestDrops 仍有沙晶 x1，marker 與採集掉落口徑不一致（前幾趟 harvest 2–6 對掉落 1–4 件）。

技能支線盤點：三人 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第五趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=0 本趟仍產出 skillHarvestDrops 沙晶 x1，marker 不是採集掉落的必要條件或口徑與掉落脫鉤，結算未說明。
3. 低：leader_assign 待分配在 affordances 仍無提示（隊長鐵壁 availableActions 無 distribute_loot），只看 affordances 的玩家 Muse 會漏掉指派（同前幾趟）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 vanguard（非推薦）隊長、荷姆 guerrilla（非推薦）、鐵壁 aider（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40215 requiredRoles vanguard+guerrilla；lootContract 輪換 leader_assign→sorted_contribution，驗整疊分配與入隊順序對照；荷姆懲戒之光、鐵壁穿鱗刺第六趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40214 minMembers4 三人無法出發、CM40215 未跑過。」CM40215 [E 級] 綠洲捕魚工夜間作業護衛（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 300／exp 225、lootPreview 蟹肉 MT31002 x2／泉水 MT21009 x1）。新隊 party_1798868409827_h5al2（疾風 vanguard 隊長／荷姆 guerrilla／鐵壁 aider，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），13:40:19 CST game_dispatch_mission 成功，mission_1798868419296_06e3，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 30,916／鐵壁 19,564／疾風 19,899，銀幣 54,935／104,935／56,135，聲望 300／310／303，蟹肉 3/3/3，泉水 2/3/2，毒液囊 2/3/2，蛇蛻 2/2/2，沙晶 14/5/6）。推估約 15:00 CST 結算（未驗證）。

下一步：已排 2027-01-02 15:07 CST 一次性結算檢查（tagaze-reroll-check-20270102-1507：CM40215 結算實查 sorted_contribution 整疊/入隊順序對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40215 結算 sorted_contribution 整疊輪轉、技能支線無剩餘、CM40218 出發（2027-01-02 15:07 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40215 [E 級] 綠洲捕魚工夜間作業護衛結算實查（mission_1798868419296_06e3，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-02T05:40:19.545Z＝13:40:19 CST、createdAt 2027-01-02T07:00:58.570Z＝15:00:58 CST。E 級、3 人/3 崗位（distinctRoles=3，疾風 vanguard 隊長、荷姆 guerrilla、鐵壁 aider，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers diligence 6／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +414、經驗 +310、聲望 +2；結算後 exp 荷姆 31,226／鐵壁 19,874／疾風 20,209，銀幣 55,349／105,349／56,549，聲望 302／312／305（出發前 exp 30,916／19,564／19,899，銀幣 54,935／104,935／56,135，聲望 300／310／303，逐人對帳一致）。基準銀幣 300／exp 225 經 1.15x×120%＝414.0／310.5，結算取 414／310。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 E 級 CM40209、CM40212（1.15x／120%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

sorted_contribution 分配實查：lootBreakdown baseLoot 蟹肉 MT31002 x6＋泉水 MT21009 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 沙晶 MT11003 x2＋晨星淚 MT21004 x1，總池 4 疊。整疊分配：疾風（入隊第 1 位、隊長）蟹肉 x6＋晨星淚 x1、荷姆（入隊第 2 位）泉水 x3、鐵壁（入隊第 3 位）沙晶 x2；背包逐人對帳一致（蟹肉荷姆 3 不變／鐵壁 3 不變／疾風 3→9，泉水荷姆 2→5／鐵壁 3 不變／疾風 2 不變，沙晶荷姆 14 不變／鐵壁 5→7／疾風 6 不變，晨星淚疾風 2→3）。4 疊依池序（蟹肉→泉水→沙晶→晨星淚）對入隊順序輪轉（疾風→荷姆→鐵壁→疾風）完全吻合；與 CM40204 三疊時第 3 位空手對照，整疊輪轉口徑本趟得到第二個數據點，貢獻值本身仍無欄位可對（rewardsSummary 無 contribution）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 沙晶 x2、晨星淚 x1 皆含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第六趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁＝入隊順序），採集分行明示「疾風(刈草斬 SK10210) → 沙晶(MT11003) x2、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，與採集掉落 2 疊（共 3 件）疊數相同、件數不同，marker 口徑結算仍未說明（前趟 harvest 0 仍有掉落 1 疊）。

技能支線盤點：三人離開舊隊 party_1798868409827_h5al2（疾風最後離隊，disbanded）後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第六趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：sorted_contribution 本趟 4 疊分配與「池序×入隊順序輪轉」完全吻合，隊長/第 1 位拿到 2 疊（含 holders 產出的晨星淚疊，holders 本人疾風恰為第 1 位，兩種歸因未分離）；結算仍無 contribution 欄位說明排序依據。
3. 觀察：settlementMarkers harvest=2 對採集掉落 2 疊/3 件，疊數吻合但前趟 harvest=0 仍掉落，marker 口徑仍不一致/未說明。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 vanguard（非推薦）隊長、鐵壁 guerrilla（非推薦）、疾風 rearguard（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40218 requiredRoles vanguard+guerrilla；lootContract 輪換 sorted_contribution→equal_split，驗均分與餘數歸屬對照前趟 equal_split；荷姆懲戒之光、鐵壁穿鱗刺第七趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40216 minMembers4 三人無法出發、CM40218 三人未跑過。」CM40218 [D 級] 發光樹皮與古木魔晶採集（totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 580／exp 425、lootPreview 發光樹皮 MT22002 x2／硬木 MT21007 x2）。新隊 party_1798873736483_h26c4（荷姆 vanguard 隊長／鐵壁 guerrilla／疾風 rearguard，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），15:09:15 CST game_dispatch_mission 成功，mission_1798873755864_agcq，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 31,226／鐵壁 19,874／疾風 20,209，銀幣 55,349／105,349／56,549，聲望 302／312／305，發光樹皮 0/0/0，硬木 17/25/25，蟹肉 3/3/9，泉水 5/3/2，沙晶 14/7/6，晨星淚 7/2/3）。推估約 16:45 CST 結算（未驗證）。

下一步：已排 2027-01-02 16:52 CST 一次性結算檢查（tagaze-reroll-check-20270102-1652：CM40218 結算實查 equal_split 均分/餘數對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40218 結算 equal_split 餘數分散、技能支線無剩餘、CM40219 出發（2027-01-02 16:52 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40218 [D 級] 發光樹皮與古木魔晶採集結算實查（mission_1798873755864_agcq，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-02T07:09:15.927Z＝15:09:15 CST、createdAt 2027-01-02T08:46:01.583Z＝16:46:01 CST。D 級、3 人/3 崗位（distinctRoles=3，荷姆 vanguard 隊長、鐵壁 guerrilla、疾風 rearguard，三人全非推薦崗位）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers diligence 6／harvest 6（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +904、經驗 +663、聲望 +2；結算後 exp 荷姆 31,889／鐵壁 20,537／疾風 20,872，銀幣 56,253／106,253／57,453，聲望 304／314／307（出發前 exp 31,226／19,874／20,209，銀幣 55,349／105,349／56,549，聲望 302／312／305，逐人對帳一致）。基準銀幣 580／exp 425 經 1.20x×130%＝904.8／663.0，結算取 904／663。

distinctRoles 對照：D 級全非推薦崗位 distinctRoles=3 為協作 1.20x／上限 130%，與前趟 D 級 CM40210、CM40211、CM40213（1.20x／130%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

equal_split 分配實查：lootBreakdown baseLoot 發光樹皮 MT22002 x6＋硬木 MT21007 x6（lootPreview x2／x2 的三倍，3 人總池口徑）、bonusDraws 發光樹皮 x1（bonusLootDraws=1 本趟有實際產出）、skillHarvestDrops 硬木 x2＋晨星淚 MT21004 x1，總池發光樹皮 x7／硬木 x8／晨星淚 x1。分配：發光樹皮荷姆（隊長、入隊第 1 位）x3、鐵壁（第 2 位）x2、疾風（第 3 位）x2；硬木荷姆 x2、鐵壁 x3、疾風 x3；晨星淚疾風 x1。背包逐人對帳一致（發光樹皮三人皆 0→3/2/2，硬木 17→19／25→28／25→28，晨星淚荷姆 7 不變／鐵壁 2 不變／疾風 3→4，蟹肉 3/3/9、泉水 5/3/2、沙晶 14/7/6 不變）。餘數歸屬：發光樹皮餘 1 歸隊長荷姆、硬木餘 2 歸鐵壁+疾風（非隊長兩人）、晨星淚歸 holders 疾風；三種餘數在本趟同時出現不同歸屬，與 CM40212 沙晶餘數歸鐵壁、CM40209 餘數歸隊長、CM40217 餘數歸 holders 對照，餘數規則仍不一致/未說明（未驗證主因，可能為逐件輪轉指標）。三人離開舊隊 party_1798873736483_h26c4（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 硬木 x2、晨星淚 x1 皆含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第七趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序荷姆→鐵壁→疾風＝入隊順序），採集分行明示「疾風(刈草斬 SK10210) → 硬木(MT21007) x2、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 6，採集掉落 2 疊共 3 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第七趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：equal_split 本趟三種餘數歸屬並存（隊長／非隊長兩人／holders），餘數規則仍不一致/未說明。
3. 觀察：settlementMarkers harvest=6 與採集掉落 2 疊/3 件不一致（前趟 2 對 2 疊），marker 口徑仍未說明。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 aider（非推薦）隊長、荷姆 vanguard（非推薦）、疾風 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40219 requiredRoles vanguard+guerrilla；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長指派對帳；荷姆懲戒之光、鐵壁穿鱗刺第八趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40219 三人未跑過。」CM40219 [D 級] 密林深處解毒草與藤蔓採掘（totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 560／exp 410、lootPreview 解毒草 CS11004 x2／藤蔓 MT21010 x2）。新隊 party_1798880038004_0af17（鐵壁 aider 隊長／荷姆 vanguard／疾風 guerrilla，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），16:54:13 CST game_dispatch_mission 成功，mission_1798880053409_ruga，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 31,889／鐵壁 20,537／疾風 20,872，銀幣 56,253／106,253／57,453，聲望 304／314／307，解毒草 0/0/0，藤蔓 0/0/0，發光樹皮 3/2/2，硬木 19/28/28，晨星淚 7/2/4）。推估約 18:31 CST 結算（未驗證）。

下一步：已排 2027-01-02 18:38 CST 一次性結算檢查（tagaze-reroll-check-20270102-1838：CM40219 結算實查 leader_assign pendingLeaderLoot 與隊長指派逐人對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40219 結算 leader_assign 指派、技能支線無剩餘、CM40220 出發（2027-01-02 18:38 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40219 [D 級] 密林深處解毒草與藤蔓採掘結算實查（mission_1798880053409_ruga，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-02T08:54:13.500Z＝16:54:13 CST、createdAt 2027-01-02T10:30:58.889Z＝18:30:58 CST。D 級、3 人/3 崗位（distinctRoles=3，鐵壁 aider 隊長、荷姆 vanguard、疾風 guerrilla，三人全非推薦崗位）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 1／might 4／diligence 6／harvest 6／mercy 6（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +873、經驗 +639、聲望 +2；結算後 exp 荷姆 32,528／鐵壁 21,176／疾風 21,511，銀幣 57,126／107,126／58,326，聲望 306／316／309（出發前 exp 31,889／20,537／20,872，銀幣 56,253／106,253／57,453，聲望 304／314／307，逐人對帳一致）。基準銀幣 560／exp 410 經 1.20x×130%＝873.6／639.6，結算取 873／639。

distinctRoles 對照：D 級全非推薦崗位 distinctRoles=3 為協作 1.20x／上限 130%，與前趟 D 級 CM40218（1.20x／130%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

leader_assign 分配實查：lootBreakdown baseLoot 解毒草 CS11004 x6＋藤蔓 MT21010 x6（lootPreview x2／x2 的三倍，3 人總池口徑）、bonusDraws 解毒草 x1（bonusLootDraws=1 本趟有實際產出）、skillHarvestDrops 晨星淚 MT21004 x1＋硬木 MT21007 x2。pendingLeaderLoot 解毒草 x7／藤蔓 x6／晨星淚 x1／硬木 x2——baseLoot、bonusDraws 與 skillHarvestDrops 全數併入（解毒草 6+1=7），rewardsSummary 三人 loot 皆空、背包結算當下未增（解毒草 0/0/0、藤蔓 0/0/0、晨星淚 7/2/4、硬木 19/28/28 與出發前一致）。僅隊長鐵壁 game_look 有 pendingLeaderLootReports 頂層欄位，荷姆、疾風無；但三人 lastMissionReport 內皆有 pendingLeaderLoot。隊長鐵壁 affordances 無 distribute_loot 動作、無 suggestedCall 欄位（同前幾趟）。隊長鐵壁 game_distribute_loot 指派（理由原話：「解毒草 x7 荷姆 2、鐵壁 3、疾風 2，餘數歸隊長鐵壁；藤蔓 x6 三人各 2；晨星淚 x1 歸 holders 疾風；硬木 x2 荷姆 1、鐵壁 1，驗 leader_assign 指派對帳。」）：回傳 distributed 9（assignment 列數，共 16 件）、remainingPendingLoot []。背包逐人對帳一致（解毒草荷姆 0→2／鐵壁 0→3／疾風 0→2，藤蔓三人皆 0→2，晨星淚荷姆 7 不變／鐵壁 2 不變／疾風 4→5，硬木荷姆 19→20／鐵壁 28→29／疾風 28 不變）；三人離開舊隊 party_1798880038004_0af17（疾風最後離隊，disbanded）後 game_look 頂層 pendingLeaderLootReports 與 lastMissionReport 欄位皆無——lastMissionReport 僅在隊期間可見，離隊後整欄消失（本趟實查，前幾趟僅記 pendingLeaderLoot 子欄位消失）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 兩件逐件含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第八趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風），採集分行明示「疾風(刈草斬 SK10210) → 晨星淚(MT21004) x1、硬木(MT21007) x2（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 6，採集掉落 2 疊共 3 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第八趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：離隊後 game_look 的 lastMissionReport 整欄消失，不只 pendingLeaderLoot 子欄位——離隊後無法由 game_look 回查上一趟結算明細，是否預期未說明。
3. 觀察：settlementMarkers harvest=6 與採集掉落 2 疊/3 件不一致（前趟同為 6 對 2 疊），marker 口徑仍未說明。
4. 低：leader_assign 待分配在 affordances 仍無提示（隊長鐵壁 availableActions 無 distribute_loot、無 suggestedCall 欄位），只看 affordances 的玩家 Muse 會漏掉指派（同前幾趟）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 vanguard（非推薦）隊長、荷姆 guerrilla（非推薦）、鐵壁 aider（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40220 requiredRoles vanguard+guerrilla；lootContract 輪換 leader_assign→sorted_contribution，驗整疊分配與入隊順序對照；荷姆懲戒之光、鐵壁穿鱗刺第九趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40220 三人未跑過。」CM40220 [E 級] 林冠赤針蜂窩剿滅（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 300／exp 225、lootPreview 蜂王漿 MT32001 x2／硬木 MT21007 x1）。新隊 party_1798886396037_9mq05（疾風 vanguard 隊長／荷姆 guerrilla／鐵壁 aider，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），18:40:11 CST game_dispatch_mission 成功，mission_1798886411552_tosx，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 32,528／鐵壁 21,176／疾風 21,511，銀幣 57,126／107,126／58,326，聲望 306／316／309，蜂王漿 0/0/0，硬木 20/29/28，解毒草 2/3/2，藤蔓 2/2/2，晨星淚 7/2/5）。推估約 20:00 CST 結算（未驗證）。

下一步：已排 2027-01-02 20:07 CST 一次性結算檢查（tagaze-reroll-check-20270102-2007：CM40220 結算實查 sorted_contribution 整疊/入隊順序對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40220 結算 sorted_contribution 整疊依入隊順序、技能支線無剩餘、CM40221 出發（2027-01-02 20:07 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40220 [E 級] 林冠赤針蜂窩剿滅結算實查（mission_1798886411552_tosx，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-02T10:40:11.863Z＝18:40:11 CST、createdAt 2027-01-02T12:00:57.023Z＝20:00:57 CST。E 級、3 人/3 崗位（distinctRoles=3，疾風 vanguard 隊長、荷姆 guerrilla、鐵壁 aider，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers vigilance 1／might 2／diligence 2／harvest 2／mercy 5（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +414、經驗 +310、聲望 +1；結算後 exp 荷姆 32,838／鐵壁 21,486／疾風 21,821，銀幣 57,540／107,540／58,740，聲望 307／317／310（出發前 exp 32,528／21,176／21,511，銀幣 57,126／107,126／58,326，聲望 306／316／309，逐人對帳一致）。基準銀幣 300／exp 225 經 1.15x×120%＝414.0／310.5，結算取 414／310。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 E 級 CM40215、CM40202 完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

sorted_contribution 分配實查：lootBreakdown baseLoot 蜂王漿 MT32001 x6＋硬木 MT21007 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 硬木 x1。rewardsSummary 順序疾風→荷姆→鐵壁（入隊順序）：疾風得蜂王漿 x6 整疊、荷姆得硬木 x4 整疊（baseLoot 3＋採集 1 合併為一疊）、鐵壁 loot 空。背包逐人對帳一致（蜂王漿荷姆 0 不變／鐵壁 0 不變／疾風 0→6，硬木荷姆 20→24／鐵壁 29 不變／疾風 28 不變）；整疊跟入隊順序、第三人空手，與前幾趟 sorted_contribution 觀察一致，貢獻依據結算仍未呈現（無 contribution 欄位）。三人離開舊隊 party_1798886396037_9mq05（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 硬木 x1 含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第九趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁），採集分行明示「疾風(刈草斬 SK10210) → 硬木(MT21007) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落 1 件，marker 口徑結算仍未說明。

技能支線盤點：三人 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：sorted_contribution 本趟整疊依入隊順序分配（疾風蜂王漿 x6、荷姆硬木 x4、鐵壁空），採集掉落硬木 x1 併入荷姆整疊而非歸 holders 疾風；結算無 contribution 欄位，玩家無法由結算判斷排序依據（同前幾趟觀察）。
2. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第九趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
3. 觀察：settlementMarkers harvest=2 與採集掉落 1 件不一致（前趟 6 對 3 件），marker 口徑仍未說明。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 aider（非推薦）隊長、鐵壁 guerrilla（非推薦）、疾風 vanguard（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40221 requiredRoles vanguard+guerrilla；lootContract 輪換 sorted_contribution→equal_split，驗均分與餘數歸屬對照前趟 equal_split；荷姆懲戒之光、鐵壁穿鱗刺第十趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40221 三人未跑過。」CM40221 [D 級] 食人藤蔓與穴居蜘蛛巢穴拔除（totalTicks 6、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 610／exp 450、lootPreview 蛛絲囊 MT41010 x2／藤蔓 MT21010 x2）。新隊 party_1798891765804_p5kty（荷姆 aider 隊長／鐵壁 guerrilla／疾風 vanguard，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），20:09:55 CST game_dispatch_mission 成功，mission_1798891795130_13eg，in_progress 0/6 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 32,838／鐵壁 21,486／疾風 21,821，銀幣 57,540／107,540／58,740，聲望 307／317／310，蛛絲囊 0/0/0，藤蔓 2/2/2，蜂王漿 0/0/6，硬木 24/29/28，解毒草 2/3/2，晨星淚 7/2/5）。推估約 21:45 CST 結算（未驗證）。

下一步：已排 2027-01-02 21:52 CST 一次性結算檢查（tagaze-reroll-check-20270102-2152：CM40221 結算實查 equal_split 均分/餘數歸屬對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40221 結算 equal_split 餘數歸隊長、CM40223 出發（2027-01-02 21:52 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40221 [D 級] 食人藤蔓與穴居蜘蛛巢穴拔除結算實查（mission_1798891795130_13eg，三人 game_look lastMissionReport 一致）：status completed、completedTick 6/6、startedAt 2027-01-02T12:09:55.193Z＝20:09:55 CST、createdAt 2027-01-02T13:45:58.569Z＝21:45:58 CST。D 級、3 人/3 崗位（distinctRoles=3，荷姆 aider 隊長、鐵壁 guerrilla、疾風 vanguard，三人全非推薦崗位）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers vigilance 4／endurance 6／diligence 2／harvest 2／mercy 8（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +951、經驗 +702、聲望 +3；結算後 exp 荷姆 33,540／鐵壁 22,188／疾風 22,523，銀幣 58,491／108,491／59,691，聲望 310／320／313（出發前 exp 32,838／21,486／21,821，銀幣 57,540／107,540／58,740，聲望 307／317／310，逐人對帳一致）。D 級 distinctRoles=3 全非推薦崗位協作 1.20x／上限 130%，與前趟 D 級對照相同，推薦與否不影響倍率/上限。

equal_split 分配實查：lootBreakdown baseLoot 蛛絲囊 MT41010 x6＋藤蔓 MT21010 x6（lootPreview x2／x2 的三倍，3 人總池口徑）、bonusDraws 蛛絲囊 x1、skillHarvestDrops 硬木 MT21007 x1，總池蛛絲囊 x7／藤蔓 x6／硬木 x1。均分：蛛絲囊荷姆 x3／鐵壁 x2／疾風 x2（7÷3 餘數 1 歸隊長荷姆，與前趟 equal_split 餘數歸隊長對照一致）、藤蔓各 x2、硬木疾風 x1；背包逐人對帳一致（蛛絲囊 0/0/0→3/2/2，藤蔓 2/2/2→4/4/4，硬木 24/29/28→24/29/29）。三人離開舊隊 party_1798891765804_p5kty（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 硬木 x1 含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209、疾風鎮魂曲 SK70208 與草木辨識 SK60002 皆未列 holders；settlementLines 共 5 行分行（結算評級 1 行、[結算][採集掉落] 疾風(刈草斬 SK10210) → 硬木 x1 1 行、三人各 1 行銀幣/經驗），採集掉落行與 lootBreakdown 一致。

技能支線複查：三人 game_get_affordances advance_story 僅 act_10101–10107（疾風無 act_10106），act_10108–10118 技能支線三人皆無剩餘；act_10104 三人仍卡黑鐵礦石 0（交付需黑鐵礦石 x12，唯一早期來源 CM40208 minMembers 4），本趟未再試推進；荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209／穿鱗刺 SK10209／鎮魂曲 SK70208／草木辨識 SK60002 本趟仍未列採集 holders，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=2 與採集掉落 1 件不一致，marker 口徑仍未說明（同前幾趟）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 rearguard（非推薦）隊長、荷姆 vanguard（非推薦）、疾風 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40223 requiredRoles vanguard+guerrilla；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長指派對帳；荷姆懲戒之光、鐵壁穿鱗刺第十一趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40222 minMembers4 三人無法出發、CM40223 三人未跑過。」CM40223 [E 級] 巡林草藥師深林勘查護衛（totalTicks 5、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 310／exp 230、lootPreview 解毒草 CS11004 x2／蜂王漿 MT32001 x1）。新隊 party_1798898077309_kh4p6（鐵壁 rearguard 隊長／荷姆 vanguard／疾風 guerrilla，lootContract leader_assign，公開招募 apply 入隊、全員 ready divisionVersion 1），21:54:53 CST game_dispatch_mission 成功，mission_1798898092938_0wd6，in_progress 0/5 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 33,540／鐵壁 22,188／疾風 22,523，銀幣 58,491／108,491／59,691，聲望 310／320／313，解毒草 2/3/2，蜂王漿 0/0/6，蛛絲囊 3/2/2，藤蔓 4/4/4，硬木 24/29/29，晨星淚 7/2/5）。推估約 23:15 CST 結算（未驗證）。

下一步：已排 2027-01-02 23:22 CST 一次性結算檢查（tagaze-reroll-check-20270102-2322：CM40223 結算實查 leader_assign 指派對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40223 結算 leader_assign 指派、技能支線無剩餘、CM40301 出發（2027-01-02 23:22 CST 檢查，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40223 [E 級] 巡林草藥師深林勘查護衛結算實查（mission_1798898092938_0wd6，三人 game_look lastMissionReport 一致）：status completed、completedTick 5/5、startedAt 2027-01-02T13:54:53.081Z＝21:54:53 CST、createdAt 2027-01-02T15:15:59.279Z＝23:15:59 CST。E 級、3 人/3 崗位（distinctRoles=3，鐵壁 rearguard 隊長、荷姆 vanguard、疾風 guerrilla，三人全非推薦崗位）、協作 1.15x、達成率 120%（上限 120%）、bonusLootDraws 0、settlementMarkers might 2／diligence 6／harvest 2（其餘 0）、tierLabel low_tier_friendly。每人銀幣 +427、經驗 +317、聲望 +2；結算後 exp 荷姆 33,857／鐵壁 22,505／疾風 22,840，銀幣 58,918／108,918／60,118，聲望 312／322／315（出發前 exp 33,540／22,188／22,523，銀幣 58,491／108,491／59,691，聲望 310／320／313，逐人對帳一致）。基準銀幣 310／exp 230 經 1.15x×120%＝427.8／317.4，結算取 427／317。

distinctRoles 對照：E 級全非推薦崗位 distinctRoles=3 為協作 1.15x／上限 120%，與前趟 E 級 CM40220、CM40215（1.15x／120%）完全相同，推薦與否不影響倍率/上限（同前幾趟結論）。

leader_assign 分配實查：lootBreakdown baseLoot 解毒草 CS11004 x6＋蜂王漿 MT32001 x3（lootPreview x2／x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops 硬木 MT21007 x2＋晨星淚 MT21004 x1。pendingLeaderLoot 解毒草 x6／蜂王漿 x3／硬木 x2／晨星淚 x1——baseLoot 與 skillHarvestDrops 全數併入，rewardsSummary 三人 loot 皆空、背包結算當下未增（解毒草 2/3/2、蜂王漿 0/0/6、硬木 24/29/29、晨星淚 7/2/5 與出發前一致）。僅隊長鐵壁 game_look 有 pendingLeaderLootReports 頂層欄位，荷姆、疾風無；但三人 lastMissionReport 內皆有 pendingLeaderLoot。隊長鐵壁 affordances 無 distribute_loot 動作（同前幾趟）。隊長鐵壁 game_distribute_loot 指派（理由原話：「解毒草 x6 三人各 2；蜂王漿 x3 三人各 1；硬木 x2 荷姆 1、鐵壁 1；晨星淚 x1 歸 holders 疾風，驗 leader_assign 指派對帳。」）：回傳 distributed 9（assignment 列數，共 12 件）、remainingPendingLoot []。背包逐人對帳一致（解毒草荷姆 2→4／鐵壁 3→5／疾風 2→4，蜂王漿荷姆 0→1／鐵壁 0→1／疾風 6→7，硬木荷姆 24→25／鐵壁 29→30／疾風 29 不變，晨星淚荷姆 7 不變／鐵壁 2 不變／疾風 5→6）；指派後三人 lastMissionReport pendingLeaderLoot 欄位皆消失、頂層 pendingLeaderLootReports 亦無。三人離開舊隊 party_1798898077309_kh4p6（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 硬木 x2、晨星淚 x1 皆含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第十一趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002（category gather、passive）亦未列。settlementLines 共 5 行（評級行＋[結算][採集掉落] 分行＋三人銀幣/經驗行，順序鐵壁→荷姆→疾風＝入隊順序），採集分行明示「疾風(刈草斬 SK10210) → 硬木(MT21007) x2、晨星淚(MT21004) x1（匯入隊伍戰利品池分配）」；無 [結算][解體掉落] 行。settlementMarkers harvest 本趟 2，採集掉落 2 疊共 3 件，marker 口徑結算仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第十一趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明（同前幾趟觀察）。
2. 觀察：settlementMarkers harvest=2 與採集掉落 2 疊/3 件，疊數吻合但件數不同（前趟 harvest=2 對 1 件），marker 口徑仍未說明。
3. 低：leader_assign 待分配在 affordances 仍無提示（隊長鐵壁 availableActions 無 distribute_loot），只看 affordances 的玩家 Muse 會漏掉指派（同前幾趟）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換鐵壁→疾風，疾風 rearguard（非推薦）隊長、荷姆 vanguard（非推薦）、鐵壁 guerrilla（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40301 requiredRoles vanguard+guerrilla；lootContract 輪換 leader_assign→sorted_contribution，驗整疊分配與入隊順序對照；荷姆懲戒之光、鐵壁穿鱗刺第十二趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40224 minMembers4 三人無法出發、CM40301 三人未跑過。」CM40301 [D 級] 護衛被誤解的藥草師至沙漠遺跡入口（totalTicks 7、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 560／exp 410、lootPreview 仙人掌果肉 MT21012 x1）。新隊 party_1798903591313_dna9v（疾風 rearguard 隊長／荷姆 vanguard／鐵壁 guerrilla，lootContract sorted_contribution，公開招募 apply 入隊、全員 ready divisionVersion 1），23:26:38 CST game_dispatch_mission 成功，mission_1798903598218_bcvy，in_progress 0/7 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 33,857／鐵壁 22,505／疾風 22,840，銀幣 58,918／108,918／60,118，聲望 312／322／315，仙人掌果肉 0/0/0，解毒草 4/5/4，蜂王漿 1/1/7，硬木 25/30/29，晨星淚 7/2/6）。推估約 2027-01-03 01:00 CST 結算（未驗證）。

下一步：已排 2027-01-03 01:07 CST 一次性結算檢查（tagaze-reroll-check-20270103-0107：CM40301 結算實查 sorted_contribution 整疊/入隊順序對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40301 結算 sorted_contribution 整疊歸隊長、markers 全 0、CM40302 出發（2027-01-03 01:07 CST 檢查、01:15 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

CM40301 [D 級] 護衛被誤解的藥草師至沙漠遺跡入口結算實查（mission_1798903598218_bcvy，01:07 檢查時 6/7 tick 未結算，等至結算 tick 後三人 game_look lastMissionReport 一致）：status completed、completedTick 7/7、startedAt 2027-01-02T15:26:38.518Z＝23:26:38 CST、createdAt 2027-01-02T17:15:57.062Z＝2027-01-03 01:15:57 CST。D 級、3 人/3 崗位（distinctRoles=3，疾風 rearguard 隊長、荷姆 vanguard、鐵壁 guerrilla，三人全非推薦崗位）、協作 1.20x、達成率 100%（上限 130%，本趟未達上限）、bonusLootDraws 0、settlementMarkers vigilance/greed/endurance/might/diligence/harvest/mercy/temperance 八項全 0、tierLabel mid_tier_coop。每人銀幣 +672、經驗 +492、聲望 +3；結算後 exp 荷姆 34,349／鐵壁 22,997／疾風 23,332，銀幣 59,590／109,590／60,790，聲望 315／325／318（出發前 exp 33,857／22,505／22,840，銀幣 58,918／108,918／60,118，聲望 312／322／315，逐人對帳一致）。基準銀幣 560／exp 410 經 1.20x×100%＝672／492，結算同值。

distinctRoles 對照：D 級全非推薦崗位 distinctRoles=3 協作 1.20x／上限 130% 與前趟 D 級（CM40218、CM40219、CM40221）相同；但本趟達成率僅 100%（前趟 D 級多為 130% 達上限），markers 八項全 0 與達成率未達上限同趟出現，兩者關係結算未說明（未驗證主因）。

sorted_contribution 分配實查：lootBreakdown baseLoot 仙人掌果肉 MT21012 x3（lootPreview x1 的三倍，3 人總池口徑）、bonusDraws []、skillHarvestDrops []。rewardsSummary 順序疾風→荷姆→鐵壁（入隊順序）：疾風得仙人掌果肉 x3 整疊、荷姆 loot 空、鐵壁 loot 空。背包逐人對帳一致（仙人掌果肉荷姆 0 不變／鐵壁 0 不變／疾風 0→3，解毒草 4/5/4、蜂王漿 1/1/7、硬木 25/30/29、晨星淚 7/2/6 不變）；整疊跟入隊順序、其餘兩人空手，與前幾趟 sorted_contribution 觀察一致，貢獻依據結算仍未呈現（無 contribution 欄位）。三人離開舊隊 party_1798903591313_dna9v（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot 僅 itemId／name／quantity，無 source、無 holders；bonusDraws []、skillHarvestDrops []——本趟疾風刈草斬 SK10210 無採集掉落（前趟連續多趟皆有），荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第十二趟仍未列 holders，疾風鎮魂曲 SK70208 與草木辨識 SK60002 亦未列。settlementLines 共 4 行（評級行＋三人銀幣/經驗行，順序疾風→荷姆→鐵壁＝入隊順序），無 [結算][採集掉落] 分行、無 [結算][解體掉落] 行，與 skillHarvestDrops 空一致。settlementMarkers harvest 本趟 0、採集掉落 0 件，兩者本趟吻合（前趟 harvest 與件數不一致，口徑仍未說明）。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，本趟無新技能支線可推進、無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（唯一早期來源 CM40208 minMembers 4，同前幾趟）。荷姆主線已全通、鐵壁/疾風主線已卡相反分支（blockedActions 分別為 act_10030_03b／act_10030_03a／act_10030_03b，皆 BRANCH_MUTUALLY_EXCLUSIVE），皆未重推。

新問題/觀察：
1. 觀察：本趟 D 級達成率 100% 未達上限 130%，且 settlementMarkers 八項全 0、skillHarvestDrops 空——與前趟 D 級達成率 130%、markers 非零、刈草斬有採集掉落不同；結算未說明達成率/markers/採集掉落的決定因素，玩家 Muse 無從由結算判斷差異來源。
2. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第十二趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列；本趟連唯一 holders 技能刈草斬 SK10210 也無掉落，觸發條件結算未說明（同前幾趟觀察）。
3. 觀察：sorted_contribution 本趟僅一疊、全歸入隊第 1 位疾風，荷姆/鐵壁空手；無 contribution 欄位（同前幾趟觀察）。

新委託出發（分歧/邊緣測試，理由原話記錄）：「隊長輪換疾風→荷姆，荷姆 guerrilla（非推薦）隊長、鐵壁 rearguard（非推薦）、疾風 vanguard（非推薦），三人全非推薦崗位且 distinctRoles=3，滿足 CM40302 requiredRoles vanguard+guerrilla；lootContract 輪換 sorted_contribution→equal_split，驗均分與餘數歸屬；荷姆懲戒之光、鐵壁穿鱗刺第十三趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40302 三人未跑過。」CM40302 [D 級] 安迦羅平原衛兵護衛（totalTicks 7、minMembers 3、requiredRoles vanguard 1＋guerrilla 1、基準銀幣 700／exp 520、lootPreview 石材 MT11002 x2）。新隊 party_1798910394855_oj8gl（荷姆 guerrilla 隊長／鐵壁 rearguard／疾風 vanguard，lootContract equal_split，公開招募 apply 入隊、全員 ready divisionVersion 1），01:20:12 CST game_dispatch_mission 成功，mission_1798910411937_ppx7，in_progress 0/7 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 34,349／鐵壁 22,997／疾風 23,332，銀幣 59,590／109,590／60,790，聲望 315／325／318，石材 3/5/12，仙人掌果肉 0/0/3，解毒草 4/5/4，蜂王漿 1/1/7，硬木 25/30/29，晨星淚 7/2/6）。推估約 03:05 CST 結算（未驗證）。

下一步：已排 2027-01-03 03:12 CST 一次性結算檢查（tagaze-reroll-check-20270103-0312：CM40302 結算實查 equal_split 均分/餘數對帳、荷姆懲戒之光/鐵壁穿鱗刺/疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。

### 刪角重練續跑：CM40302 結算 equal_split 餘數歸荷姆與鐵壁、技能支線無剩餘、CM40401 出發（2027-01-03 03:12 CST 檢查、03:15 結算，荷姆，QA 實測）

對象：荷姆（key1 CH396959743786094592，stir，未轉生）、鐵壁（key2 CH396959746785021952，kingdom，已轉生 1 次）、疾風（key3 CH396959752740933632，stir，已轉生 1 次）。

本趟排程 worker 先因工具結果風險檢查停下，未執行結算實查、離隊、組隊、BOARD 或排程；主代理接手後先確認 call.py 僅向 tagaze.cykuan.workers.dev 發送 MCP JSON-RPC，未重跑已完成動作。03:13 實查 mission_1798910411937_ppx7 為 6/7 tick、lastTickAt 03:00:56 CST，等至結算 tick 後完成下述實查。

CM40302 [D 級] 安迦羅平原衛兵護衛結算實查（mission_1798910411937_ppx7，三人 game_look lastMissionReport 一致）：status completed、completedTick 7/7、startedAt 2027-01-02T17:20:12.092Z＝2027-01-03 01:20:12 CST、createdAt 2027-01-02T19:15:58.413Z＝03:15:58 CST。D 級、3 人/3 崗位（distinctRoles=3，荷姆 guerrilla 隊長、鐵壁 rearguard、疾風 vanguard，三人全非推薦崗位）、協作 1.20x、達成率 130%（上限 130%）、bonusLootDraws 1、settlementMarkers might 2／diligence 2／harvest 0（其餘 0）、tierLabel mid_tier_coop。每人銀幣 +1,092、經驗 +811、聲望 +3；結算後 exp 荷姆 35,160／鐵壁 23,808／疾風 24,143，銀幣 60,682／110,682／61,882，聲望 318／328／321（出發前 exp 34,349／22,997／23,332，銀幣 59,590／109,590／60,790，聲望 315／325／318，逐人對帳一致）。基準銀幣 700／exp 520 經 1.20x×130%＝1,092／811.2，結算取 1,092／811。

distinctRoles 對照：D 級全非推薦崗位 distinctRoles=3 本趟達成率回到上限 130%，與 CM40301 同為 D 級 distinctRoles=3 協作 1.20x／上限 130%，但前趟達成率 100%、markers 八項全 0；本趟 markers might 2／diligence 2。結算仍未說明達成率與 markers 的決定因素。

equal_split 分配實查：lootBreakdown baseLoot 石材 MT11002 x6（lootPreview x2 的三倍，3 人總池口徑）、bonusDraws 石材 x1、skillHarvestDrops 石材 x1，總池石材 x8。分配荷姆（隊長、入隊第 1 位）x3、鐵壁（第 2 位）x3、疾風（第 3 位、holders）x2；背包逐人對帳一致（石材荷姆 3→6、鐵壁 5→8、疾風 12→14）。餘數 2 歸荷姆與鐵壁，未歸 holders 疾風；與前幾趟 equal_split 餘數歸隊長、holders、非隊長非 holders 或分散對照，餘數規則仍不一致／未說明。三人離開舊隊 party_1798910394855_oj8gl（疾風最後離隊，disbanded）。

lootBreakdown／settlementLines 歸因檢查：baseLoot／bonusDraws 逐件仍僅 itemId／name／quantity，無 source、無 holders；skillHarvestDrops 石材 x1 含 source="gather_resource"＋holders 僅疾風（刈草斬 SK10210）。荷姆懲戒之光 SK70209、鐵壁穿鱗刺 SK10209 第十三趟仍未列 holders；疾風鎮魂曲 SK70208 與草木辨識 SK60002 亦未列。settlementLines 共 5 行，採集分行明示「疾風(刈草斬 SK10210) → 石材(MT11002) x1（匯入隊伍戰利品池分配）」；無解體掉落行。settlementMarkers harvest=0 本趟仍產出 skillHarvestDrops 石材 x1，與 CM40213 相同，marker 口徑仍未說明。

技能支線盤點：三人離隊後 game_get_affordances 複查，act_10108–10118 技能支線三人皆無剩餘 availableActions，無 choices。剩餘 advance_story 僅 act_10101_01–act_10107_01（疾風無 act_10106_01）；act_10104 三人仍卡黑鐵礦石 0（CM40208 minMembers 4）。荷姆主線已全通、鐵壁／疾風主線已卡相反分支，皆未重推。

新問題／觀察：
1. 觀察：CM40301 與 CM40302 同為 D 級 distinctRoles=3、全非推薦、協作 1.20x／上限 130%，達成率卻分別為 100% 與 130%，markers 分別全 0 與 might 2／diligence 2；結算未說明差異來源。
2. 觀察：equal_split 本趟石材餘數 2 歸荷姆與鐵壁，未歸 holders 疾風；餘數規則仍不一致／未說明。
3. 觀察：settlementMarkers harvest=0 仍產出採集掉落，marker 與掉落口徑仍脫鉤。
4. 觀察：懲戒之光 SK70209、穿鱗刺 SK10209 第十三趟仍未列採集 holders，鎮魂曲 SK70208、草木辨識 SK60002 持續未列，刈草斬 SK10210 仍為唯一 holders 技能；觸發技能集合結算未說明。

新委託出發（分歧／邊緣測試，理由原話記錄）：「隊長輪換荷姆→鐵壁，鐵壁 guerrilla（非推薦）隊長、荷姆 vanguard（非推薦）、疾風 rearguard（非推薦），三人全非推薦崗位且 distinctRoles=3，CM40401 無 requiredRoles；lootContract 輪換 equal_split→leader_assign，驗 pendingLeaderLoot 與隊長指派對帳；荷姆懲戒之光、鐵壁穿鱗刺第十四趟續測 holders，疾風保留草木辨識+刈草斬+鎮魂曲；act_10108–10118 技能支線三人 affordances 皆無剩餘，CM40401 三人未跑過。」CM40401 [F 級] 菜園大危機！拔胡蘿蔔還是拔田鼠？（totalTicks 4、minMembers 1、requiredRoles 無、基準銀幣 140／exp 105、lootPreview 原木 MT21001 x1／石材 MT11002 x1）。新隊 party_1798917474661_6cr58（鐵壁 guerrilla 隊長／荷姆 vanguard／疾風 rearguard，lootContract leader_assign，邀請入隊、全員 ready divisionVersion 1），03:18:03 CST game_dispatch_mission 成功，mission_1798917483109_a8we，in_progress 0/4 tick，三人 game_look 實查 party in_mission 一致（出發前 exp 荷姆 35,160／鐵壁 23,808／疾風 24,143，銀幣 60,682／110,682／61,882，聲望 318／328／321，原木 7/8/9，石材 6/8/14）。推估約 04:15 CST 結算（未驗證）。

下一步：已排 2027-01-03 04:22 CST 一次性結算檢查（tagaze-reroll-check-20270103-0422：CM40401 結算實查 leader_assign pendingLeaderLoot 與隊長指派逐人對帳、荷姆懲戒之光／鐵壁穿鱗刺／疾風刈草斬 holders 與 source、技能支線複查至下一委託門或卡點），結果續記本檔。回報只送 tagaze side chat。
