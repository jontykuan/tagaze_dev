# TAGAZE 開放計劃執行追蹤表

基準計劃：[docs/opening-plan-2026-12-28.md](../opening-plan-2026-12-28.md)（起始 commit `22e34a3`）
狀態圖例：`[TODO]` 待開始 | `[IN_PROGRESS]` 進行中 | `[BLOCKED_K]` 待 K 決策／執行 | `[DONE]` 已完成（附 commit 與驗證）

---

## 總覽矩陣

| 編號 | 項目 | 狀態 | K 決策依賴 | 交付與備註 |
| :--- | :--- | :--- | :--- | :--- |
| 1-1 | 部署前置清單與 secrets 設定 | `[BLOCKED_K]` | 需 K 產生／設定 secrets 值 | 已產出 `docs/ops/DEPLOY_SECRETS_CHECKLIST.md`（僅名稱與用途），待 K 執行 `wrangler secret put` |
| 1-2 | Remote D1 migrations | `[BLOCKED_K]` | 需 K 確認 remote D1 保留或全新建立 | migrations 0001-0009 已在 repo；待 K 確認後補存量列更新規則與執行紀錄 |
| 1-3 | wrangler deploy 與 web 呈現 | `[BLOCKED_K]` | 需 K 授權部署與網域選擇 | 已新增 `src/mobile/utils/apiBase.ts` 並移除前端 6 檔 `localhost:3000` 硬編碼；待 K 授權 `wrangler deploy` |
| 1-4 | MCP endpoint 與配對說明 | `[BLOCKED_K]` | 需 K 決定公開範圍 | 已產出 `docs/ops/MCP_PAIRING_GUIDE.md`（36 工具＋配對流程＋錯誤碼，零真實 key） |
| 1-5 | 野生 Muse 配對實測 | `[BLOCKED_K]` | 需 1-4 + K 封測邀請名單 | 待部署後由荷姆執行 |
| 1-6 | 城鎮 NPC 入口處理（封測範圍） | `[DONE]` | 已採建議方案提前以 2-3 完整接線 | 22 名 NPC 與 5 座區域據點全數接線、無死路，未解鎖 NPC 不洩漏 metadata |
| 1-7 | 論壇共創蒐集運作 | `[BLOCKED_K]` | 需 1-1/1-3 + K 審閱節奏 | 程式與 CLI 已就緒（`3be4d48`、`8b52ab5`），待部署重驗 |
| 2-1 | `act_20000` 章節定義 | `[DONE]` | 無 | 已定義 `act_20000_01`..`05`、`QL20000` 與 `CHAPTER_PREREQ_ANY` 雙線前置守衛，消除 14 名高階 NPC 永鎖問題 |
| 2-2 | 幕 2-1 至 2-5 實裝 | `[DONE]` | 2-4 大公主試煉嚴守幕表骨架未超寫 | 已實裝 5 幕雙線對照劇情、13 項關鍵選擇旗標與收束獎勵、接線 `storyImpact` 與 `post_story_discuss_ch2_end` |
| 2-3 | 城鎮 NPC 功能窗口接線 | `[DONE]` | 無 | 5 座區域據點可 `visit_facility`、11 名功能 NPC 全數可執行（零 `NOT_IMPLEMENTED`）、`callable` 一致、`telemetry` 計入全部 22 名、`buy_item`/`craft_item` 支援區域據點 |
| 2-4 | B/A 委託 | `[DONE]` | 無 | 新增 4 項 B 級（`CM40501`..`40504`）與 2 項 A 級（`CM40601`..`40602`）委託、`requiredAct` 階梯解鎖、`COMMISSION_LOCKED` 派遣門檻與 B/A 專屬結算梯度 |
| 2-5 | 延續文案清零 | `[DONE]` | 無 | Q10102 酗酒定性、Q10105 沙漠中心座標、斯提爾秘鑰殘留訊息全數清零且主檔與 toml/json 鏡像同步 |
| 3-1 | 幕 3-1 至 3-4（綠洲、森林、獸化人） | `[DONE]` | 無 | 實裝 `act_30000_01`..`04`、`QL30000`、9 項雙線關鍵選擇、一次性收束獎勵、`thread_ch3_regional_currents` 與 `post_story_discuss_ch3_p1` |
| 3-2 | 幕 3-5 至 3-8（地下宮殿與暗河） | `[DONE]` | 嚴守幕表與裁定 4A/6C/13 未超寫 | 實裝 `act_30000_05`..`08`、`QL30010`、10 項關鍵選擇、一次性收束獎勵、`thread_ch3_palace_and_river` 與 `post_story_discuss_ch3_p2` |
| 3-3 | 北境城鎮（幕 4-1 至 4-3） | `[DONE]` | 依幕表綁定 `act_30000_08` 後開放 | 實裝 `act_40000_01`..`03`、`QL40000`、北境 B/A 委託（`CM40505`、`CM40603`）、8 項關鍵選擇、`thread_north_third_party` 與 `post_story_discuss_north` |
| 3-4 | 第三章至轉生（幕 5-1 至 7-3） | `[DONE]` | 嚴守裁定 11C（僅稱「隊長」）與 14A（轉生二周目僅選邊另一面） | 實裝 `act_50000_01`..`70000_03`、`QL50000`/`60000`/`70000`、3 項漸進解鎖 S 級委託（`CM40701`..`40703`）、`rebirth.ts` 轉生系統、`thread_finale_rebirth` 與 `post_story_discuss_finale` |
| 4-1 | 多帳號阻斷驗證 | `[BLOCKED_K]` | 需部署環境 + K 公開版多帳號政策 | PT-20 已實裝，待部署環境驗證 |
| 4-2 | `test:unit` 失敗釐清 | `[DONE]` | 無 | 全量 315 檔／1,199 項 `npm run test:unit` 全綠（修復 `terminalStore.handleStoryChoice` 雙向背包同步、`forum.ts` Fastify 角色查詢、補齊認證與過期期望） |
| 4-3 | 低問題批次 | `[DONE]` | 無 | 修復 cover28 3 項低風險：剝除未閉合 HTML 標籤片段（保留正常比較符號）、對齊主人名下角色 REST/MCP 彙整（含直屬與配對角色）、`GET /api/characters/:id` 補齊 `completedActs` hydrate |
| 4-4 | 2.5ch 招募 | `[BLOCKED_K]` | 需 K 決定時機、名義與內容 | 待階段一至三達標後進行 |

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

- `2026-12-28`（定時排程 Iteration 8）：完成 `3-4`（**階段二、階段三全部 25 幕與階段四 4-2/4-3 程式碼與測試項目全部 `[DONE]`**）：實裝幕 5-1 至 7-3（`act_50000_01`..`70000_03`、`QL50000`/`60000`/`70000`）、3 項漸進解鎖 S 級委託（`CM40701`..`40703`）、`src/domain/character/rebirth.ts` 轉生系統（首轉 50%／×0.8／下限 10% 經驗，重置進度與選邊供二周目體驗另一面）、手冊同步、`storyImpact` 與終章討論帖 `post_story_discuss_finale`。剩餘 `[BLOCKED_K]` 項目全屬 Cloudflare 部署／金鑰／遠端 D1／實測與 2.5ch 招募決策，待 K 授權後即可執行。
