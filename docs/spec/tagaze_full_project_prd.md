# TAGAZE (塔迦澤) 全系統產品需求規格書 (Comprehensive PRD)

## Problem Statement

當前以行動文字為核心的 RPG (MUD / 慢節奏組隊遊戲) 往往面臨兩難：過於仰賴即時在線連線導致組隊困難，或是純單機缺乏世界互動與真實社交感。
TAGAZE 需要一套結合 **「全文字 ANSI 沉浸終端」**、**「15 分鐘【時間帶】非同步出征 Token 池運算」**、**「黑魂式 EXP 屬性加點升級」**、**「探索驅動型 NPC 互動主線」** 與 **「靈活 Gambit 戰術配置」** 的完整遊戲架構，使玩家既能在離線背景中組隊冒險，又能在 Live 終端中自由穿梭於城鎮、酒館、論壇與支線奇遇之間。

---

## Solution

建立基於 Fastify + Prisma (PostgreSQL) + React Native / Web ANSI Terminal 的跨端 MUD RPG 遊戲：
1. **雙模態視圖架構**：上層 45% 視圖依據當前標籤動態切換（主線回顧 `[story]`、城鎮設施 `[action]`、組隊出征 `[party]`、系統功能 `[menu]`），下層 55% 視圖常駐多頻道 IRC 聊天室（城鎮、隊伍、世界、系統廣播）。
2. **探索式主線與多層 NPC 互動**：消除「點點點跳對話即通關」，主線由玩家在 `[action]` 與特定 NPC（希魯魯、巴尼、多多羅、佛卡、樂美、穆姆、加加萊＆佐咪、莎奈、克門答）面對面互動推進，對話自動判定主線 Flag 與出身背景（貴族/平民/浪人）口吻。
3. **黑魂式 EXP 屬性自由加點**：取消固定等級數值包，消耗 EXP 自由提升 STR/AGI/VIT/INT/DEX/LUK/SPR，每點屬性消耗隨等級指數成長（種族僅影響加點曲線與技能熟練度成長率）。
4. **個別技能裝備與 Gambit 條件戰術引擎**：玩家從已掌握技能庫中選配最多 4 個主動戰術技能，並為個別技能指定觸發條件（常駐執行、自身 HP<30%、敵人先攻>2 等）與上下優先級排序。
5. **15 分鐘【時間帶】Token 池非同步出征**：隊伍出發時提交數值與 Gambit 快照，每 15 分鐘（時間帶）在背景自動結算，消除怪物/負面環境 Token，產出【強勢】、【忍耐】、【慈愛】、【警醒】、【勤勞】、【豐收】象徵標記，出征期間 Live 角色可自由進行城鎮對話與論壇交流。
6. **多分支深度支線體系**：提供如「皮皮幫與失竊的項鍊」等 CRPG 級支線，包含敏捷檢定、下水道組隊、佛卡借刀（5000 押金 / 需求 9999）、昆比 100 HP 承傷檢定、以及貴族（獲賞金+忠誠）vs 皮皮幫據點（解鎖盜賊技）之陣營抉擇。
7. **第一章終局與斯提爾密信**：完成 Act 09 全十幕主線後，系統於 `[menu] -> [mail]` 自動派發神祕【斯提爾的觀測記錄】與 1,000 銀幣，作為 DEMO 通關標誌。

---

## User Stories

### 1. 創角與種族選擇
1. As a new player, I want to wake up in the Infirmary and have Nurse Hiruru and Head Nurse Beiga guide me, so that I experience an immersive narrative awakening.
2. As a new player, I want to inspect the lore and cultural background of 6 distinct races (Human, Highlander, Half-Elf, Halfling, Swamp-Kin, Beast-Kin) before confirming my heritage, so that I can choose the race that best fits my roleplay preference.
3. As a player, I want my chosen race to affect only attribute EXP growth costs and skill proficiency rates rather than giving rigid starter skills, so that all characters start from a clean slate.
4. As a player, I want to select from 3 backgrounds (Noble, Commoner, Ronin) with zero stat impact, so that NPCs react to me with distinct narrative flavor without affecting combat balance.

### 2. 探索驅動型主線與城鎮設施 (Action & Story)
5. As a player, I want main quest acts to stop at specific narrative milestones (such as Barney rushing into the infirmary asking to see Totoro), so that I am required to manually navigate to `[action]` to meet NPCs.
6. As a player, I want to click `[對話]` on any facility NPC and have the system automatically deliver the current quest dialogue if a milestone is pending, so that I don't see cluttered quest markers everywhere.
7. As a player, I want NPCs to provide regular rotating lore dialogue when no quest is pending, so that the world feels alive and dynamic.
8. As a player, I want `[story]` to act as a historical chronicle of completed milestones and a dialogue reader, without intrusive sticky header banners.
9. As a player, I want `[menu] -> [quest]` to clearly state my current main quest objective and active sidequest steps, so that I always know who to talk to next.

### 3. 裝備店與物資整備 (Gagarai & Zomi Equipment Shop)
10. As a player, I want to visit the Equipment Shop and interact with Gagarai (Highlander armor vendor) and Zomi (Human female weapon vendor), so that I can purchase weapons and armor from Tier 0 to Tier 2.
11. As a player, I want equipped armor and weapons to dynamically modify my physical/magic attack, defense, crit rate, and weight capacity in `[menu] -> [equip]`, so that my equipment choices directly reflect in my combat effectiveness.
12. As a player, I want to buy consumables (HP/MP potions, antidote herb) and trade materials with Grandmother Teyna, so that I have emergency supplies for expeditions.

### 4. 戰術技能庫與 Gambit 優先級配置 (Skills & Gambits)
13. As a player, I want to train combat and support skills from Instructor Lemei (100 silver each), Sister Mumu (Sanctuary linear service 1->2->3), and Quinby (Thief skills), so that I can continuously expand my learned skill repertoire.
14. As a player, I want to choose which skills to equip into my 4 Gambit slots in `[menu] -> [skill]`, so that I have full control over which actions my character executes during expeditions.
15. As a player, I want to assign individual trigger conditions (Always, Self HP < 30%, Enemy Initiative > 2, Exploration Phase, Negative Environment Present) to each equipped skill, so that my character behaves intelligently under specific battlefield circumstances.
16. As a player, I want to adjust the top-to-bottom priority order of my equipped Gambit skills using `[▲]` and `[▼]`, so that if multiple conditions are satisfied simultaneously, the higher-priority skill executes first.

### 5. 時間帶組隊出征與 Token 池結算 (Party & Time Belt Missions)
17. As a player, I want to create or join a party in `[party]` to undertake 15-minute Time-Belt (`時間帶`) commissions, so that my team progresses asynchronously in the background.
18. As a player, I want my character's current attributes, equipped skills, and Gambit priority order to be snapshotted at expedition departure, so that my Live character is never locked from talking to town NPCs or chatting in IRC during missions.
19. As a player, I want each 15-minute Time Belt tick to evaluate token pool interactions (eliminating monster tokens and accumulating Might, Endurance, Mercy, Vigilance, Diligence, Harvest marks), so that our mission yields tangible rewards and skill proficiency growth.
20. As a player, I want to receive IRC broadcasts whenever a Time Belt tick resolves or an expedition finishes, so that I stay informed of mission progress from any screen.

### 6. 皮皮幫與巴巴利家族支線 (Pigeon Gang Sidequest)
21. As a player with AGI > 10, I want to encounter Quinby dropping the Pigeon Token at the Guild entrance, so that high agility unlocks secret underworld opportunities.
22. As a player, I want to consult Hiruru in the infirmary, complete the sewer cleanup mission in `[party]`, and observe the limping scout, so that ordinary party commissions seamlessly intertwine with narrative quests.
23. As a player, I want to receive an invitation mail from Lady Sanai Barbary in `[menu] -> [mail]` and visit the Noble Mansion in `[action]`, so that I can negotiate on behalf of the noble house.
24. As a player, I want to borrow the mysterious knife from Foca at the Forge for a 5000 silver deposit (requiring ??? / 9999 stats), so that high-tier quest relics introduce intriguing progression barriers.
25. As a player intercepted by Quinby, I want to choose between lending the knife (granting the `[愚直]` skill: converting up to 3 debuffs into Endurance marks) or refusing and enduring a 100 HP damage check to counter him, so that my stat choices and moral decisions have real gameplay consequences.
26. As a player who subdued Quinby, I want to choose between reporting to the Noble Mansion (gaining 2000 silver and the `[忠誠]` skill: redirecting 1/10 ally damage + 5% damage reduction) or entering the Pigeon Hideout to meet Boss Kementa and learn Quinby's thief skills (`[屏息]`, `[躡步]`, `[偷竊]`), so that my faction alignment determines my utility skill set.

### 7. 第一章通關與斯提爾密信 (Chapter 1 Finale & Demo Mail)
27. As a player completing Act 09, I want to receive a system-wide IRC announcement and find the mysterious letter from Steele in `[menu] -> [mail]`, so that I experience a clear milestone completion reward (1,000 silver) for the DEMO.
28. As a player, I want to continue free-roaming in town, training skills, and running commissions after finishing Act 09, so that I can test all game mechanics without hitting a hard termination screen.

### 8. 系統環境與一鍵啟動 (System Launcher & Offline Testability)
29. As a tester or developer, I want to launch the entire game environment (Docker DB check + Master data seeding + Vite Web dev server) with a single double-click on `launch_game.bat` or running `npm run start`, so that local testing is completely frictionless.
30. As an external tester without Docker installed, I want the system to seamlessly fall back to an in-memory Master Game Data repository with local persistence, so that I can play the game 100% offline out-of-the-box.

---

## Implementation Decisions

### 1. 模組架構與職責邊界
- **`src/domain/character/`**：包含 `Character` 領域模型、6 大種族基礎屬性與成長需求曲線函數 `calculateAttributeUpgradeCost`、衍生數值計算 `calculateDerivedStats`。
- **`src/domain/quest/questEngine.ts`**：泛用型狀態機，負責評估屬性門檻、道具需求、通關任務 ID、互斥 flag，以及動態控制設施開放/關閉（`isFacilityAccessible`）。
- **`src/domain/gambit/` & `src/domain/pool/tokenPool.ts`**：Gambit 戰術條件評估器與 15 分鐘【時間帶】Token 池結算引擎，管理環境 Token、怪物 Token 與 6 大象徵結算標記。
- **`src/server/db/gameData.ts`**：Master Game Data 單一真實來源，收錄 Act 00~09、5 大區域、7 大設施、5 大委託、15+ 道具裝備、12+ 技能、以及系統郵件。
- **`src/server/db/repository.ts`**：`GameDataRepository` 提供 typed 非同步資料庫存取層，內建 PostgreSQL Prisma 與記憶體離線熱備份雙模態支援。
- **`src/mobile/store/terminalStore.ts`**：前端狀態管理單例，協調角色屬性、裝備、技能槽位、主支線進度、組隊出征快照與 IRC 頻道廣播。

### 2. 資料合約與資料表 (Prisma Schema)
- `QuestAct`, `DialogueNode`, `DialogueChoice` (主線劇本與分支)
- `SideQuestProgress` (支線進度階段與 JSON 變數庫)
- `Region`, `Facility` (世界地圖與設施 NPC)
- `Commission` (酒館委託與時間帶參數)
- `Item`, `InventoryItem` (裝備庫、背包與裝備欄位)
- `MasterSkill` (技能目錄、導師、費用與 Token 效應)
- `MailMessage`, `UserMail` (系統郵件與獎勵領取狀態)

---

## Testing Decisions

### 1. 測試原則
- **純領域邏輯黑箱測試**：針對屬性加點、公式計算、Gambit 條件比對與 QuestEngine 進行單元測試，不依賴 UI 渲染。
- **端到端 API 整合測試**：透過 Fastify `inject` 測試所有 `/api/game/*` 端點（主線完成、商店購買、技能研習、支線推進、信箱領取）。
- **多人 Bot 組隊模擬測試**：使用 `simulation.test.ts` 模擬 8 個 Bot 同步進行 8 個時間帶的出征結算、投票與標記產出。

### 2. 測試覆蓋範圍
- `src/domain/character/character.test.ts` (種族、屬性與加點公式)
- `src/domain/quest/questEngine.test.ts` (支線狀態機與互斥條件)
- `src/domain/gambit/` (Gambit 條件評估)
- `src/server/gameData.test.ts` (REST API 端點與資料庫持久化)
- `src/server/simulation.test.ts` (8 Bot 多人出征模擬)
- `src/mobile/store/terminalStore.test.ts` (狀態管理與重置操作)

---

## Out of Scope (未來版本規劃)
- 玩家間即時 PVP 競技場（DEMO 版僅提供非同步組隊 PVE 出征）。
- 跨伺服器即時 WebSocket 交易市場（DEMO 版提供 NPC 商店與拍賣場原型掛賣）。
- 第二章以後的全新大陸區域（DEMO 版以第一章「斯提爾信」作為圓滿落幕點）。
