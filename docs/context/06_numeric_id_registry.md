# 結構化世界資料庫純數字 ID 與原子事件鎖規範 (Master Numeric ID Ranges & EventLocks)

## 1. 數字 ID 區段分配表 (Numeric ID Ranges)

- **設施類型範本 (Facility Types: 100 ~ 999)**:
  - `101`: 醫護所 (Infirmary)
  - `102`: 公會酒館 (Guild Tavern)
  - `103`: 鍛造鋪 (Forge / Blacksmith)
  - `104`: 訓練場 (Training Grounds)
  - `105`: 道具店 (Item Shop / Alchemy)
  - `106`: 裝備店 (Weapon & Armor Shop)
  - `107`: 貴族宅邸 (Noble Mansion)
  - `108`: 聖所 (Sanctuary)
  - `109`: 希歐司綠洲集會所 (Oasis Water Hub)
  - `110`: 祈魯雅城寨哨所 (Qiluya Outpost)

- **城鎮聚落 (Towns: TW01001 ~ TW99999)**:
  - `TW01001`: 聖都安迦羅 (Ank'alos City) - 包含上城區、下城區、地下水渠
  - `TW01003`: 希歐司綠洲 (Sios Oasis) - 喀喀里希湖畔
  - `TW01004`: 森之城寨祈魯雅 (Forest Fortress Qiluya) - 奔流河谷古木密林
  - `TW01005`: 暗渠黑市 (Sewer Black Market)

- **NPC 主資料庫 (Master NPCs: NP05001 ~ NP99999)**:
  - `NP05001`: **希魯魯 (Hiruru)** - 前哨軍醫護士 (高原人女性)，常駐 FC00101 醫護所。
  - `NP05002`: **貝加 (Beja)** - 醫護所護理長 (半身人男性)，常駐 FC00101 醫護所。
  - `NP05003`: **巴尼 (Barney)** - 公會軍需調度兼接待 (袋熊化獸人女性)，常駐 FC00102 公會酒館。
  - `NP05004`: **多多羅 (Totoro)** - 冒險者公會長 (沼人學者男性)，常駐 FC00102 公會酒館。
  - `NP05005`: **佛卡 (Foca)** - 鍛造大師兼肌肉男大姊 (半精靈男性)，常駐 FC00103 鍛造鋪。
  - `NP05006`: **樂美 (Lemei)** - 衛隊總教官 (半身人女性)，常駐 FC00104 訓練場。
  - `NP05007`: **泰納 (Teyna)** - 道具商人與退休冒險者 (熊型化獸人女性)，常駐 FC00105 道具店。
  - `NP05008`: **凱德拉 (Kaidra)** - 盲眼魔法師 (沼人男性)，常駐 FC00104 訓練場。
  - `NP05009`: **佐咪 (Zomi)** - 武器商人 (純血人類女性)，常駐 FC00106 裝備店。
  - `NP05010`: **沙奈‧巴巴利 (Sanai Barbary)** - 商會千金 (蛇型化獸人女性)，常駐 FC00107 貴族宅邸。
  - `NP05011`: **加加萊 (Gagarai)** - 防具商人 (高原人男性)，常駐 FC00106 裝備店。
  - `NP05012`: **克門答 (Kementa)** - 皮皮幫首領兼地下暗渠老大 (沼人女性)，常駐皮皮幫黑市據點 FC00111。
  - `NP05013`: **穆姆修女 (Sister Mumu)** - 聖所修女兼神職導師 (半精靈女性)，常駐 FC00108 聖所。
  - `NP05014`: **傑米恩 (Germien)** - 專屬執事 (半精靈男性)，常駐 FC00107 貴族宅邸。
  - `NP05015`: **昆比 (Quinby)** - 街頭扒手兼斥候 (鼠型化獸人男性)，常駐皮皮幫據點 FC00111。

- **主線章節 (Quest Acts: 10000 ~ 19999)**:
  - `10000 ~ 10008`: Act 00 ~ Act 08 (序章：甦醒、裝備整備、第一次委託救援、屬性升級、公會資助完結)。
  - `10010 ~ 10014`: Act 10 ~ Act 14 (`act_oasis_01` ~ `act_oasis_05` 沙漠調查主線)。
  - `10020 ~ 10025`: Act 20 ~ Act 25 (`act_forest_01` ~ `act_forest_06` 森林追蹤主線)。
  - `10030 ~ 10031`: Act 30 ~ Act 31 (`act_ch1_epilogue_01`, `act_ch1_epilogue_02` 第一章尾聲與斯提爾抉擇)。

- **冒險委託 (Commissions: 40000 ~ 49999)**:
  - `40001 ~ 40007`: 序章與區域解鎖委託 (`comm_01` ~ `comm_05`, `comm_desert_01`, `comm_forest_01`)。
  - `40101`: 飛沙走石！沙漠大搜救 (`comm_oasis_rescue` - 一次性主線委託)。
  - `40102`: 饒不了你！偷偷摸摸大作戰 (`comm_forest_tracking` - 一次性主線委託)。
  - `40201 ~ 40224`: 三大區域 24 大常規委託 (安迦羅平原/暗渠 8 筆 + 希歐司綠洲/荒漠 8 筆 + 祈魯雅密林 8 筆)。
  - `40301`: 護衛被誤解的藥草師至沙漠中心 (`comm_side_kaidra_escort` - 凱德拉支線私密委託)。
  - `40401 ~ 40409`: 安迦羅平原與暗渠常設 3x3 階梯組隊委託 (F階 3 筆, E階 3 筆, D階 3 筆)。

- **動態運作實體編碼 (Dynamic Runtime Entity Codes)**:
  - `CH00001 ~ CH99999`: 角色實體 (Characters, `CHAR(7)`)
  - `M000001 ~ M999999`: 玩家郵件 (User Mails, `BIGSERIAL / CHAR(7)`)
  - `AL00001 ~ AL99999`: 拍賣物品 (Auction Lots, `BIGSERIAL / CHAR(7)`)
  - `P000001 ~ P999999`: 論壇文章 (BBS Posts, `BIGSERIAL / CHAR(7)`)

---

## 2. 10 大原子化條件鎖標準 (The 10 Atomic EventLock Types)

所有劇情節點、設施功能與委託領取，皆透過純函數 `src/domain/event/eventLock.ts` 評估以下 10 大原子事件鎖：

1. **`TALK_NPC`**: 與指定 NPC 對話拜訪（達成後自動轉跳回 `[story]` 並推進章節）。
2. **`EQUIP_GEAR`**: 穿戴指定或任意裝備（玩家於 `[menu] -> [equip]` 完成後手動回 `[story]`）。
3. **`LEVEL_GTE`**: 角色等級高於或等於指定數值。
4. **`LEVEL_LTE`**: 角色等級低於或等於指定數值。
5. **`HOLD_ITEM`**: 背包持有指定數量之特定道具。
6. **`FORM_PARTY`**: 處於已組隊委託狀態。
7. **`HOLD_TITLE`**: 持有指定成就稱號。
8. **`EQUIP_SKILL`**: 裝備指定或任意技能。
9. **`HOLD_SKILL`**: 習得/持有指定技能。
10. **`COMPLETE_STANDARD_MISSION`**: 完成指定類型之委託任務。
11. **`NOT_IN_PARTY`**: 當前未處於組隊或委託狀態（尾聲任務承接門檻）。
