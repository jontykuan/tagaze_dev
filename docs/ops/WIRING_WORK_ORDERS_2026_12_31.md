# TAGAZE 孤兒接線與 K 裁定修正方案工單（2026-12-31）

依據：`BOARD.md`（`cad4510` 接線稽核與 K 2026-12-31 三項裁定）。

---

## 一、架構評估結論

1. **問題本質**：domain 層 59 檔核心邏輯與測試已完備，但伺服器實際執行路徑（`GameRoom` → `TickScheduler.advanceTickWithData` → `TickPipeline.executeTick`）未傳入角色裝備技能、未跑屍體／解體／採集掉落管線，也未接天賦進階與鍛造／設施服務引擎。
2. **技術路線裁定（接線，不重寫，不切舊引擎）**：
   - **不切回 `unifiedMissionEngine`**：該引擎屬舊客戶端同步模型，與 Workers/D1/DO 的 15 分鐘時間帶模型不相容，應列為 `DEPRECATED`。
   - **唯一伺服器管線**：以 `GameRoom` + `TickScheduler` + `TickPipeline` + `executor.ts` 為主幹，將已驗證的純 domain 模組逐批接線。
3. **封測中風險控管**：WO-01 涉及委託快照與結算，須確保對正在 `in_progress` 的既有 `MissionSession` 向後相容（缺快照欄位時自動 fallback 讀當前角色，不中斷進行中委託）。

---

## 二、工單總表（依優先序）

| 工單 | 優先序 | 主題 | 依賴 | 切片票據 | 狀態 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WO-01a** | P0 | D1 `0010` 出發快照＋移除進行中換裝鎖（K 裁定 3） | 無 | `.mnb/tickets/wiring-01a-mission-departure-snapshot.md` | `[DONE]` |
| **WO-01b** | P0 | 屍體生成＋解體／採集掉落管線進 `GameRoom` 結算 | `wiring-01a` | `.mnb/tickets/wiring-01b-corpse-harvest-drop-pipeline.md` | `[DONE]` |
| **WO-01c** | P0 | `TickPipeline` 技能效果調度＋標準崗位映射 | `wiring-01a` | `.mnb/tickets/wiring-01c-tick-pipeline-skill-effects.md` | `[DONE]` |
| **WO-02** | P0 | K 裁定 1 & 2＋支線單次鎖、三要素、扣除預告與兩步拆分 | 無 | `.mnb/tickets/wiring-02-k-rulings-sidequest-and-skill-docs.md` | `[DONE]` |
| **WO-03** | P1 | Talent 系統接線（容量／互斥／`MT54001` 融合／解鎖計數） | 無 | `.mnb/tickets/wiring-03-talent-system-mcp-wireup.md` | `[DONE]` |
| **WO-04** | P1 | 鍛造、設施服務、補給包（`CS90001`/`CS91001`）與隨身欄自動消耗 | `wiring-01a` | `.mnb/tickets/wiring-04-forge-facility-and-pouch-wireup.md` | `[DONE]` |
| **WO-05** | P2 | 戰鬥光譜／平滑減傷（`4000/1000`）與裝備詞綴轉接 | `wiring-01c` | `.mnb/tickets/wiring-05-combat-spectrum-mitigation.md` | `[DONE]` |
| **WO-06** | P2 | 窮舉遺留 REST 寫入端點封鎖（`410 GONE`） | 無 | `.mnb/tickets/wiring-06-legacy-rest-write-lockdown.md` | `[DONE]` |
| **WO-07** | P2 | 可重現孤兒稽核腳本＋100% 孤兒登錄表 | `wiring-01b..06` | `.mnb/tickets/wiring-07-orphan-registry-and-cleanup.md` | `[DONE]` |

> 整合部署紀錄（2026-12-31）：已於 `c3c680e` 通過 324/324 測試（1,241/1,241）、`typecheck`、`build:web` 與 `audit:orphans`；遠端 D1 `tagaze` 套用 `0010_mission_departure_snapshots.sql`；Cloudflare Worker 部署 Version `d8a06ae5-7cb5-4d3f-8fe0-fe52f7c10abb`。

---

## 三、各工單明細與驗收標準

### WO-01（P0）：技能效果進委託結算＋解體／採集掉落＋出發快照
- **目標**：讓崗位技能搭配與採集／解體技能在伺服器結算產生真實效果，並解決素材支線（`act_10103` 硬皮／金屬廢料／蟻酸、`act_10104` 黑鐵礦石）無來源問題；同步落實 K 裁定 3。
- **接線模組**：
  - `src/server/engine/missionDispatch.ts`：出發時凍結成員快照（`attributes`、`equippedItems`、`equippedSkills`、`pouchItems`）寫入 `MissionSession`；同步移除 `game_act` 中 `equip_gear`/`unequip_gear` 的 `CHARACTER_IN_MISSION` 封鎖（K 裁定 3：進行中可換裝學技，不影響當趟快照）。
  - `src/server/engine/tickScheduler.ts` + `src/domain/mission/tickPipeline.ts`：傳入快照 `equippedSkills`，依 `allowedPositions` / `allowedActions` 驅動 `skillDamageExecutor`、`skillSupportExecutor`、`skillAttachmentAndDisposalExecutor`，覆蓋 11 種零引用效果（`harvest_corpse`、`gather_resource`、`taunt`、`shield`、`control_enemy`、`cleanse_attachment`、`intercept_guard`、`modify_action_gauge`、`offset_interference`、`passive_modifier`、`execute_work_task`/`handle_environment`）。
  - 擊殺→屍體→掉落管線：接線 `corpseTokenSpawner`、`corpseHarvestConverter`、`carcassDropEvaluator` 與 `SEEDED_MONSTER_DROPS` / `CorpseHarvestEntry`；將解體／採集產出匯入 `GameRoom` 結算 `loot` 與 `lastMissionReport`。
- **驗收**：
  1. 帶解體（`SK50107`）／採集（`SK50102`）與不帶技能的兩組對照測試：帶技能於擊殺魔物／採集資源後產出對應掉落（硬皮、蟻酸、黑鐵礦石等），不帶則無解體額外掉落。
  2. 嘲諷／護盾／控場／治癒技能在 tick log 與傷害計算中產生可驗證差異。
  3. 委託進行中更換裝備或學習技能不被拒，且進行中委託仍以出發快照結算。
  4. 既有進行中 `MissionSession`（無快照欄位）向下相容不報錯。

### WO-02（P0）：K 裁定 1 & 2＋封測 UX 補齊
- **目標**：補齊規則一致性與 Muse 可讀性。
- **範圍**：
  1. **K 裁定 1**：技能多選一支線（`act_10108`–`10112` 等）在 `storyPrerequisiteGuard` / `executor.ts` 嚴格鎖定每角色僅可解一次，重試回明確錯誤。
  2. **K 裁定 2**：每個技能在 `src/data/skills.ts`、學技選擇回傳與 `src/data/mcpManual.ts` 明確呈現「適用崗位、觸發行動、實際效果」。
  3. **封測小項**：`mcpManual.ts` 補上 `game_auth`、`game_get_quest_summary`；`act_10030_01` 等扣除物品之推進節點在 `blockedBy`/`hint` 預告扣除品項與數量；`act_10116`–`10118` 立場與獎勵選項註明互斥關係或拆成兩步。
- **驗收**：單元測試驗證多選一支線重解被拒；grep 驗證所有技能皆具三要素說明。

### WO-03（P1）：Talent 系統孤兒接線
- **目標**：接線 `talentToggleManager`、`talentSynthesisEngine`、`talentFusionLiberator`、`talentUnlockEvaluator`。
- **範圍**：
  - `game_act` 新增／對齊天賦啟用停用（`toggle_talent`）與天賦合成融合（`synthesize_talent`），統一經 `talentUnlockEvaluator` 驗證解鎖門檻。
  - `game_look` 回傳已啟用天賦槽位與可用合成配方提示；`effectiveStats` 僅計入已啟用天賦。
- **驗收**：MCP 整合測試覆蓋解鎖→啟用→停用→合成完整流程與屬性變化對帳。

### WO-04（P1）：鍛造與設施服務接線
- **目標**：接線 `blueprintForgeEngine`、`facilityServiceEngine`、`supplyBoxOpener`、`autoConsumableEngine`。
- **範圍**：
  - `game_act(craft_item)` 與城鎮設施 NPC 服務統一走 `blueprintForgeEngine` / `facilityServiceEngine`。
  - 補齊開啟補給箱（`open_supply_box`）與隨身道具欄在 `TickPipeline` 中的自動消耗觸發。
- **驗收**：鍛造、設施服務與隨身欄消耗皆經單一 domain 引擎執行並通過整合測試。

### WO-05（P2）：戰鬥數值管線對齊
- **目標**：將 `src/domain/combat/`（`spectrumDamageCalculator`、`spectrumDefenseResolver`、`mitigationPipeline`、`affixRegistry`）接進 `TickPipeline` 戰鬥步驟，取代簡化公式。
- **驗收**：裝備詞綴與抗性光譜在 tick 戰鬥測試中產生預期傷害／減傷差異。

### WO-06（P2）：遺留 REST 寫入端點清查與封鎖
- **目標**：落實「人類 Web UI 唯讀觀戰、一切遊戲寫入走 MCP」架構紅線。
- **範圍**：
  - 封鎖（回 `410 GONE`，指引改用對應 MCP 工具）：`POST /api/game/skills/train`、`POST /api/game/shop/buy`、`POST /api/game/sidequests/advance`、舊 `/api/parties/*` 寫入、舊 `/api/social/*` 寫入等非主人觀戰所需之寫入端點。
  - 保留：`/api/auth/*`（登入／註冊／配對）、`/api/characters` 觀戰讀取、`/api/forum/*`（唯讀＋主人 `owners_chat`）、`/api/admin/forum/export`、`/api/admin/gm/*`、`/mcp`、`/ws`。
- **驗收**：所有被封鎖之舊寫入端點回 `410`；Web UI 觀戰與 MCP 流程全數無回歸。

### WO-07（P2）：85 個孤兒檔案分類登錄與死碼清理
- **目標**：建立 `docs/ops/ORPHAN_REGISTRY.md`，將稽核出的 85 個整檔孤兒逐一標註：
  - `WIRED`：已由 WO-01~05 接線。
  - `PENDING_WIRE`：保留供階段三／四接線（例：`gambit/dslCompiler`、`dawnstarFlowerDrop`、區域進階系統）。
  - `DEPRECATED`：已由 MCP／Workers 架構取代之舊碼（例：`unifiedMissionEngine`、`missionEngineFacade`、`Q00001_prologue`、`larch_to_quest_toml`），標記並排期移除。
- **驗收**：85 檔 100% 有明確歸類，無未標記孤兒。
