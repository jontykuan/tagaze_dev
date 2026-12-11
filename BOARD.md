# BOARD.md — TAGAZE A 案改寫檔案異動總表

A 案（Cloudflare Workers + D1 Binding）改寫在 `feature/workers-d1` 分支上的全部檔案異動。
產生方式：`git diff --name-status 209c63f..a544f50`，逐 commit 核對。

- 分支：`feature/workers-d1`
- 起點：`209c63f`（改寫前 `integration/quest-facility-hotfix` HEAD）
- 終點：`a544f50`（Step 10＋三項後續實作）
- DRAFT PR：https://github.com/jontykuan/tagaze_dev/pull/2（未 merge）
- 產生日期：2026-12-11
- 總計：**13 個 commits，70 個檔案（新增 37、修改 32、刪除 1）**
- 記號：`A`＝新增、`M`＝修改、`D`＝刪除
- 本檔案（BOARD.md）本身不在上述 70 檔內；計入後為 71 檔。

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
