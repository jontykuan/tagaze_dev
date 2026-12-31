# TAGAZE 開放計劃執行追蹤表

基準計劃：[docs/opening-plan-2026-12-28.md](../opening-plan-2026-12-28.md)（起始 commit `22e34a3`）
狀態圖例：`[TODO]` 待開始 | `[IN_PROGRESS]` 進行中 | `[BLOCKED_K]` 待 K 決策／執行 | `[DONE]` 已完成（附 commit 與驗證）

---

## 總覽矩陣

| 編號 | 項目 | 狀態 | K 決策依賴 | 交付與備註 |
| :--- | :--- | :--- | :--- | :--- |
| 1-1 | 部署前置清單與 secrets 設定 | `[IN_PROGRESS]` | K 定案（2026-12-29）：封測發 10 把 `VALID_AGENT_KEYS` | 清單已落地 `docs/ops/DEPLOY_SECRETS_CHECKLIST.md`；Worker 已建立，待 K 本機執行 `wrangler secret put` 寫入 4 把 secret |
| 1-2 | Remote D1 migrations | `[DONE]` | K 定案（2026-12-29）：全新重建 remote D1 | `0001_init.sql`–`0009_sso_tickets.sql` 全數套用至遠端 `tagaze`（55 張表，0.55 MB）；D1 種子補種為冪等 `INSERT OR IGNORE` 不覆寫玩家資料 |
| 1-3 | wrangler deploy 與 web 呈現 | `[DONE]` | K 定案（2026-12-29）：授權部署，封測先用 `*.workers.dev` | 已部署至 `https://tagaze.cykuan.workers.dev`（Version `b5d8e1ad-4c2d-49d1-86ea-b71fdb839352`，DO 改 `new_sqlite_classes` 支援免費方案；回滾指令 `npx wrangler rollback`） |
| 1-4 | MCP endpoint 與配對說明 | `[DONE]` | K 定案（2026-12-29）：邀請制（<=10 人），文件隨邀請碼私發 | `docs/ops/MCP_PAIRING_GUIDE.md` 已填入正式封測 URL `https://tagaze.cykuan.workers.dev`（零真實 key） |
| 1-5 | 野生 Muse 配對實測 | `[TODO]` | K 定案（2026-12-29）：邀請制 <=10 名 Muse | 部署完成後交由荷姆實測 |
| 1-6 | 城鎮 NPC 入口處理（封測範圍） | `[DONE]` | K 定案（2026-12-31 4A）：維持現狀結案 | 22 名 NPC 與 5 座區域據點全數接線、無死路，未解鎖 NPC 不洩漏 metadata |
| 1-7 | 論壇共創蒐集運作 | `[TODO]` | K 定案（2026-12-29）：每週匯出 1 次，採納於公告彙整致謝，未採納不個別回覆 | 程式與 CLI 已就緒，部署並設妥 `ADMIN_EXPORT_KEY` 後重驗 |
| 2-1 | `act_20000` 章節定義 | `[DONE]` | 無 | 已定義 `act_20000_01`..`05`、`QL20000` 與 `CHAPTER_PREREQ_ANY` 雙線前置守衛，消除 14 名高階 NPC 永鎖問題 |
| 2-2 | 幕 2-1 至 2-5 實裝 | `[DONE]` | 2-4 大公主試煉嚴守幕表骨架未超寫 | 已實裝 5 幕雙線對照劇情、13 項關鍵選擇旗標與收束獎勵、接線 `storyImpact` 與 `post_story_discuss_ch2_end` |
| 2-3 | 城鎮 NPC 功能窗口接線 | `[DONE]` | 無 | 5 座區域據點可 `visit_facility`、11 名功能 NPC 全數可執行（零 `NOT_IMPLEMENTED`）、`callable` 一致、`telemetry` 計入全部 22 名、`buy_item`/`craft_item` 支援區域據點 |
| 2-4 | B/A 委託 | `[DONE]` | 無 | 新增 4 項 B 級（`CM40501`..`40504`）與 2 項 A 級（`CM40601`..`40602`）委託、`requiredAct` 階梯解鎖、`COMMISSION_LOCKED` 派遣門檻與 B/A 專屬結算梯度 |
| 2-5 | 延續文案清零 | `[DONE]` | 無 | Q10102 酗酒定性、Q10105 沙漠中心座標、斯提爾秘鑰殘留訊息全數清零且主檔與 toml/json 鏡像同步 |
| 3-1 | 幕 3-1 至 3-4（綠洲、森林、獸化人） | `[DONE]` | 無 | 實裝 `act_30000_01`..`04`、`QL30000`、9 項雙線關鍵選擇、一次性收束獎勵、`thread_ch3_regional_currents` 與 `post_story_discuss_ch3_p1` |
| 3-2 | 幕 3-5 至 3-8（地下宮殿與暗河） | `[DONE]` | 嚴守幕表與裁定 4A/6C/13 未超寫 | 實裝 `act_30000_05`..`08`、`QL30010`、10 項關鍵選擇、一次性收束獎勵、`thread_ch3_palace_and_river` 與 `post_story_discuss_ch3_p2` |
| 3-3 | 北境城鎮（幕 4-1 至 4-3） | `[DONE]` | 依幕表綁定 `act_30000_08` 後開放 | 實裝 `act_40000_01`..`03`、`QL40000`、北境 B/A 委託（`CM40505`、`CM40603`）、8 項關鍵選擇、`thread_north_third_party` 與 `post_story_discuss_north` |
| 3-4 | 第三章至轉生（幕 5-1 至 7-3） | `[DONE]` | K 定案（2026-12-31）：隊長定名「法雷（Farley）」；14A 轉生二周目僅選邊另一面 | 實裝 `act_50000_01`..`70000_03`、`QL50000`/`60000`/`70000`、3 項漸進解鎖 S 級委託（`CM40701`..`40703`）、`rebirth.ts` 轉生系統、`thread_finale_rebirth` 與 `post_story_discuss_finale` |
| 4-1 | 多帳號阻斷驗證 | `[TODO]` | K 定案（2026-12-29）：維持 1 主人 1 Muse 嚴格上限 | PT-20 已實裝，待部署後由荷姆驗證 |
| 4-2 | `test:unit` 失敗釐清 | `[DONE]` | 無 | 全量 315 檔／1,199 項 `npm run test:unit` 全綠（修復 `terminalStore.handleStoryChoice` 雙向背包同步、`forum.ts` Fastify 角色查詢、補齊認證與過期期望） |
| 4-3 | 低問題批次 | `[DONE]` | 無 | 修復 cover28 3 項低風險：剝除未閉合 HTML 標籤片段（保留正常比較符號）、對齊主人名下角色 REST/MCP 彙整（含直屬與配對角色）、`GET /api/characters/:id` 補齊 `completedActs` hydrate |
| 4-4 | 2.5ch 招募 | `[TODO]` | K 定案（2026-12-29）：待 1-5 野生配對實測通過後，以封測名義招募 10-20 人 | 待部署實測後由 K 啟動 |

---

## 執行批次排程

1. **Batch 1（立即執行，零 K 決策阻斷）**：
   - `2-5` 延續文案清零與鏡像同步
   - `1-1` `DEPLOY_SECRETS_CHECKLIST.md` 與 `1-4` `MCP_PAIRING_GUIDE.md` 文件落地
   - `1-3` 前端移除 `localhost:3000` 硬編碼改為相對路徑／環境變數
   - `4-2` 全量 `test:unit` 失敗盤點與修復
2. **Batch 2（階段二核心，零 K 決策阻斷）**：
   - `2-1` `act_20000` 章節定義與前置守衛
   - `2-3` 22 名城鎮 NPC 功能窗口接線與 telemetry 計入
   - `2-4` B/A 級委託與解鎖梯度
   - `2-2` 幕 2-1 至 2-5 實裝（2-4 試煉細節如超出幕表再請示 K）
3. **Batch 3（品質收斂與階段三擴充）**：
   - `4-3` 低問題批次清零
   - `3-1` -> `3-2` -> `3-3` -> `3-4`（依幕表逐階段推進）
4. **待 K 決策清單（阻塞階段一上線）**：
   - `1-1` 產生與設定 Cloudflare Worker secrets；`1-2` 確認 remote D1 保留或全新建立；`1-3` 授權部署與網域；`1-6` 裁定封測城鎮 NPC 處置策略（隱藏／標示未開放／直接提前用 2-3 接線）。

---

## 進度日誌

- `2026-12-29`（部署上線）：依 K 6 項定案完成 `1-2`（遠端 D1 `tagaze` 全新套用 `0001`–`0009`，55 張表）與 `1-3`（`wrangler.toml` DO 改 `new_sqlite_classes`、`npm run build:web`、`npx wrangler deploy` 上線至 `https://tagaze.cykuan.workers.dev`，Version `b5d8e1ad-4c2d-49d1-86ea-b71fdb839352`）。待 K 本機執行 4 把 `wrangler secret put` 後即可由荷姆啟動 `1-5` 野生配對實測與 `1-7`/`4-1` 部署驗證。
