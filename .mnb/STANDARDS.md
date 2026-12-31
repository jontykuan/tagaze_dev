# MnB Standards: TAGAZE Core Engineering & Domain Guidelines
> 本規範基於 `CONTEXT.md`、`AGENTS.md`、W3C/Chrome WebMCP 與 Model Context Protocol (MCP) 規範編寫，為引擎唯一標準規範。凡舊章節與本規範衝突者，一律以本最新精簡版本為準。

---

## 1. 精神與美學紀律 (Aesthetic & Tone Standard)

### 1.1 絕對零 Emoji 協議 (Zero-Emoji Enforcement Protocol)
- **嚴格禁令**：代碼、UI 字串、系統日誌、劇情對話、註解、Agent 輸出中，**嚴格禁止任何 Unicode 圖形 Emoji 或彩色符號**。
- **標準替代**：採用純文字方括號標籤（`[NOTICE]`、`[COMPLETED]`、`[ACTION]`、`[VOTE]`、`[ITEM]`、`[AGENT]`）或 ASCII 符號（`*`、`▼`、`▲`、`---`）。

### 1.2 復古終端機美學與經典日韓系奇幻 MMORPG 語感 (Terminal Aesthetic & Copywriting)
- 遵循黑底綠灰高對比終端風格（`#0e0e0e` 底色、`#d0d0d0` 文字、`#2ecc71` 綠色、`#f1c40f` 琥珀黃），維持純文字命令行沉浸感。
- **嚴禁未要求之括號附註**：名稱、職稱、設施、技能與 UI 標籤嚴禁擅自附加括號補充 `(...)`、英文音譯（如 `(Foca)`）或灰色副標，一律保持純淨正統名稱（如 `[佛卡]`、`[公會酒館]`）。
- **經典日韓系奇幻冒險語感**：錨定《RO》、《瑪奇》、《救世者之樹》公會冒險風格。嚴禁現代軍事／兵棋詞彙（「軍械箱、行軍、前線陣地、戰術部署、作戰單元」改用「鐵皮箱／寶箱、跋涉／探索、冒險隊伍、迎擊／繞行」）與現代工業／地學術語（「伴生礦、作業產能」改用「礦脈、裂隙礦石、採掘」）。

### 1.3 代碼變更與無用定義清理鐵律 (Zero Dead Code & Clean Seams Protocol)
- **同步清理要求**：任何程式碼新增、修改或重構時，必須同步檢驗並移除已不再被引用的變數、函式、常數宣告與廢棄 Import，嚴禁殘留無用死代碼。
- **孤立檔案即刻落盤清理**：凡視圖元件、舊架構過渡模組或已廢棄之別名表，一經確認無正式路由調用，應即時移出代碼庫或經確認後銷毀，維護 AST 圖譜之純淨性。

### 1.4 需求定界與零未授權推演鐵律 (Strict Spec Scoping & Anti-Feature-Creep Protocol)
- **嚴格禁令**：未經使用者明確要求發想時，絕對禁止提出超越既有架構之設計。絕對禁止自主腦補、假定或無端擴展未在 `GLOSSARY.md`、`.mnb/STANDARDS.md`、`.mnb/ARCHITECTURE.md` 或使用者明確指示中定義的遊戲機制或數值系統（例如擅自擴展「NPC 好感度」、「隱藏親密度數值」、「好感傳播演算法」等）。
- **提案前置隔離**：僅在使用者明確要求發想或探討時，方得以 `[PROPOSAL / 未定案設想]` 標籤獨立隔離提出，並主動向使用者發起確認，嚴禁直接作為現有架構或既定規格輸出。
- **領域詞彙前置檢索**：提出任何新資料表、新數值指標或新系統欄位前，必須強制檢索 `GLOSSARY.md`。凡未登錄且未經使用者明確指示者，一律視為非法架構腐蝕。

### 1.5 程式碼品質與度量指標門禁 (Code Quality & Review Metrics)
- **圈複雜度上限 (Cyclomatic Complexity Ceiling)**：單一純函數或求值器之圈複雜度嚴格控制於 `<= 10`。若超過必須拆解為具名子運算子或策略微函數。
- **突變測試與覆蓋標準 (Mutation Testing Invariant)**：核心領域層（`src/domain/`）之狀態機、傷害公式與過濾管線維持零存活突變體（Zero Surviving Mutants），單元測試 100% 通過。
- **錯誤處理規範 (Error Handling Conventions)**：全面採用顯式 `Result` 型別模式（如 `{ success: boolean, outputItemId?: string, missingItems: string[] }`），嚴格禁止於領域層內部直接拋出未受控之通用 `throw new Error()` 中斷程序。

---

## 2. 雙端口引擎架構標準 (Dual-Port Engine Standards)

### 2.1 REST / WebSocket 端口 (面向人類視圖)
- **服務對象**：Web 瀏覽器（Expo Web）、手機客戶端。
- **職責**：傳輸 `GameStateSnapshot` 供視圖渲染，接收玩家交互意圖（`ClientCommand`）。
- **API 404 防護鐵律**：凡以 `/api/*` 或 `/mcp/*` 開頭之未匹配請求，嚴格禁止回傳 HTML 頁面，必須回傳標準 JSON 404。

### 2.2 內置 HTTP/SSE MCP 伺服器端口 (面向 AI 代理)
- **服務對象**：本地子代理、Claude Desktop、Gemini CLI、網路自主 Agent。
- **服務位置**：嵌入 Fastify 原生伺服器之 `/mcp` 端點，採用 Server-Sent Events (SSE) 與 JSON-RPC 2.0 協議。
- **免審批與零彈窗**：代理透過標準 MCP 協議在記憶體與網路層與伺服器互動，徹底免除作業系統 Shell 彈窗審批。

### 2.3 不可變出發快照與城鎮無鎖並行 (Departure Snapshot & Lock-Free Town Concurrency)
- **不可變出發快照 (Immutable Departure Snapshot)**：委託出發時，系統對隊伍與角色的數值、技能、裝備建立深拷貝快照。委託在背景後台推進，依此快照結算。
- **城鎮本體完全無鎖 (Lock-Free Town)**：委託進行期間，**城鎮本體背包與角色狀態不加鎖**。玩家仍可更換裝備、在論壇與拍賣行交易、研習戰技。城鎮操作即時生效，但不干涉已出發之委託副本。

---

## 3. 三層架構與依賴方向約束 (Three-Tier Architecture & Dependency Rules)

1. **呈現層 (Framework Tier: `src/mobile/`)**：
   - 純 UI 展示與使用者交互。僅負責訂閱 Store、分發事件、循環渲染資料。
   - **嚴格禁令**：禁止硬編碼劇本台詞、城鎮清單、數值公式或業務驗證邏輯。
2. **領域層 (Domain Runtime Tier: `src/domain/`)**：
   - 純狀態機、代幣管線、事件鎖求值器、戰鬥引擎、裝備檢定器。
   - 必須由純函數或無副作用物件構成，並由單元測試完全覆蓋。
   - **零跨層依賴**：`src/domain/` 嚴禁引用 `src/server/` 下任何檔案。
3. **資料層 (Data Tier: `src/data/`)**：
   - 全域靜態遊戲定義的唯一真理源（城鎮、NPC、委託、道具、技能、任務套組）。
   - `src/server/db/gameData.ts` 僅保留作為向後相容的外觀門面 (`export * from '../../data'`)。

---

## 4. 角色七維基礎屬性與 13 大身體裝備部位 (Attributes & 13 Body Slots)

### 4.1 正統七維基礎屬性與衍生公式標準 (7 Canonical Attributes & Derived Stats)
- **STR (力量)**：影響物理近戰打擊力、負重上限、鈍擊與破甲強度。
- **DEX (靈巧)**：影響命中率、暴擊率、貫穿射擊威力、雙持平衡與**詠唱補正 (`castSpeedBonus`)**。
- **AGI (敏捷)**：影響迴避率、行動順位與**行動值上限 (`actionGauge`)**。
- **INT (智力)**：影響魔法攻擊力、MP 上限、魔法抗性與**詠唱補正 (`castSpeedBonus`)**。
- **VIT (體質)**：影響 **HP 上限、負重上限、天賦啟用格數上限**，但會**微幅降低行動值上限 (`actionGauge`)**（移除對物理防禦力的基礎加成）。
- **SPR (精神)**：影響 **MP 上限、MP 自然恢復率、治療共鳴與天賦啟用格數上限**（移除對 HP 上限與魔法防禦力的基礎加成）。
- **LUK (幸運)**：影響暴擊率、完全迴避、純粹保底傷害、稀有掉落率，並提供**物理攻擊 (`meleeAtk`/`rangedAtk`) 與魔法攻擊 (`magicAtk`) 的微幅加成**。
- **防禦力與詠唱邊界鐵律**：
  1. **防禦專注於裝備**：物理防禦 (`DEF`) 與魔法防禦 (`MDEF`) 100% 由身上 13 部位裝備與盾牌之 `D / MD` 光譜折算決定，不再由 VIT / SPR 提供裸身防禦。
  2. **詠唱補正 (`castSpeedBonus`) 定位**：由 `DEX` 與 `INT` 共同計算，實際作用為**按比例降低「魔法／咒術類技能」發動時的行動槽（AG）消耗**。
  3. **種族初始基準升級 EXP 公式**：提升屬性所需的經驗值以該角色種族之初始屬性值 (`raceBaseAttributes[key]`) 為起算基準：
     $$\text{Cost} = \lfloor \text{BaseCost} \times 1.15^{\max(0, \text{CurrentVal} - \text{RaceBaseVal})} \times (1 + \text{Tension}) \rfloor$$
     使各種族在提升自身先天優勢屬性時，天然享有較低的經驗值消耗。

### 4.2 13 大身體穿戴部位矩陣 (13 Canonical Body Slots)
全大陸嚴格遵守 13 格穿戴矩陣（定義於 `src/domain/equipment/equipmentSlotEngine.ts`），手部抽象為功能語義：
1. `頭上`：頭盔、冠冕
2. `頭中`：眼罩、護目鏡、面具
3. `頭下`：圍巾、口罩、煙斗
4. `上身`：胸甲、法袍、皮甲
5. `下身`：腿甲、長褲、戰裙
6. `內著`：襯衣、內襯鎖甲
7. `足部`：長靴、鐵靴、輕皮鞋
8. `主手`：單手武器、雙手武器主握持
9. `副手`：副手盾牌、箭矢、輔助副手器（若持雙手武器則鎖定佔用）
10. `耳環`：耳墜、靈石耳釘
11. `項鍊`：護身符、貴族項鍊
12. `飾品L`：左手戒指、手鐲
13. `飾品R`：右手戒指、徽章

### 4.3 六大正統種族與加點屬性基底 (6 Canonical Races)
1. **正統六大種族**：
   - `human`（純血人類）：全屬性均衡（各 7 點，SPR 8 點）。
   - `highlander`（高原人）：極致 STR 10、VIT 10。
   - `half_elf`（半精靈）：高 INT 11、DEX 9、SPR 8。
   - `halfling`（侏儒）：高 LUK 11、DEX 10、AGI 9。
   - `swamp_kin`（沼人）：極致 SPR 12、VIT 9。
   - `beast_kin`（化獸人）：極致 STR 13、AGI 9。
2. **剝離等級突破屬性加成**：
   - 舊有種族在 Lv 10 ~ Lv 99 的等級突破屬性加成 (`thresholdBonuses`) 全數自核心成長曲線中剝離，全額轉移至種族天賦體系。

### 4.4 種族天賦系統大一統標準 (Racial Talent Master Standards)
1. **常態屬性三色呈現標準 (Three-Color Display Standard)**：
91:    $$\text{FinalStat} = \text{Base (白)} + \text{Talent (綠)} + \text{Equipment (黃)}$$
92:    - **白字 (Base)**：創角原始數值 $+$ 自由經驗值灌注加點。
93:    - **綠字 (Talent)**：當前啟用之種族天賦帶來的常駐修正（原等級突破加成亦併入此處）。
94:    - **黃字 (Equipment)**：身上 13 大裝備部位之常態白值與詞條加成。
95:    - 委託副本內的暫態狀態（Attachment ECS）僅在副本運行時結算，不顯示於城鎮常態面板。
2. **天賦容量槽與單一佔用鐵律 (Talent Capacity & Single-Slot Unit)**：
97:    - **白字決定容量**：角色天賦啟用格數上限 (`maxTalentSlots`) **嚴格僅由白字（創角基礎 + 自由升級點數）的 `VIT` 與 `SPR` 計算**：
98:      $$\text{MaxTalentSlots} = \text{BaseSlots} + \left\lfloor \frac{\text{Base\_VIT} + \text{Base\_SPR}}{\text{CapacityDivisor}} \right\rfloor$$
99:    - **防遞迴依賴禁令**：天賦綠字、純配點轉化或裝備黃字增加的 VIT / SPR，**絕對禁止循環影響天賦容量上限**。
100:    - **固定佔用 1 格**：所有已啟用的天賦，不分階級一律固定佔用 **1 格**。前置通行證（如 `[降靈術]`、`[千面]`）及人類努力常駐天賦不佔用槽位。
101:    - **融合即濃縮**：天賦融合將 2~3 個低階原料銷毀並合成為 1 個高階天賦，其核心戰略價值在於將多格效果「濃縮為 1 格」，釋放寶貴的天賦槽位。
3. **四階仙子媒介資源與階層演進 (4-Tier Fairy Media)**：
103:    - **同名小天賦升階**：
104:      - I 階解鎖：消耗 `MT51001`（仙子粉末）。
105:      - II 階升級：消耗 `MT52001`（仙子結晶）。
106:      - III 階升級：消耗 `MT53001`（精煉仙子結晶）。
107:    - **跨天賦融合與動物靈演進**：一律消耗 `MT54001`（仙子寶石）並 100% 銷毀原料天賦。
108:    - 媒介道具可透過商店銀幣購買、職能 NPC 重複任務獎勵或委託掉落獲得。
4. **零標記干涉鐵律 (Zero Token Direct Output)**：
110:    - **所有種族天賦絕不直接產出或倍增六大奉獻標記**；奉獻標記 100% 僅由技能宣告與行動微步產生。
5. **純配點屬性轉化鐵律 (Pure Allocated Attribute Conversion Rule)**：
112:    - **轉化前段基數純淨性**：所有轉化天賦其輸入基數**嚴格且僅能採計角色創角原始屬性與純經驗值自由加點 (`pureAllocatedAttributes`)**。
113:    - **嚴格禁止二階套娃與循環轉化**：任何綠字、黃字或轉化產出之加成屬性絕對禁止計入轉化分母。
114:    - **文案規範標註**：所有轉化天賦描述一律明確標明「純配點」與「不含裝備與其他效果」。
6. **跨種族共享與對稱機制 (Cross-Racial Shared Mechanics)**：
116:    - **高 AG 佔用時的 AG 消耗減免**：高原人 (`highlander`) 與化獸人 (`beast_kin`) 共用。
117:    - **裝備（防具）修練**：高原人 (`highlander`) 與沼人 (`swamp_kin`) 共用（提升防具物理防禦 D 折算率）。
118:    - **武器修練**：純血人類 (`human`) 與高原人 (`highlander`) 共用。
119:    - **雙持優勢**：化獸人 (`beast_kin`) 與侏儒 (`halfling`) 共用。
120:    - **前置天賦 `[降靈術]`**：化獸人 (`beast_kin`) 與沼人 (`swamp_kin`) 共用（解放即生效、不佔槽）。
7. **六大種族專屬天賦樹架構 (6 Canonical Racial Talent Trees)**：
122:    - **第 1 號：純血人類 (`human`)**：
123:      - **努力家（降升級 EXP）**：各屬性修練天賦一旦以仙子媒介解放即**永久常駐生效（不佔天賦槽）**，直接降低該屬性白字升級所需的 EXP，徹底杜絕穿脫體操；**0 個純配點屬性轉化**。
124:      - **武器修練**：涵蓋多元兵器的熟練度成長與滿級效能強化。
125:      - **言談與交流**：NPC 任務額外報酬、系統機制費用降低、賣出素材價格提升（不影響隨機事件投票權重）。
126:      - **團隊與奇遇**：隊友越多全能力越高（人多勢眾）、提高隨機奇遇事件觸發率。無流派互斥枷鎖。
127:    - **第 2 號：高原人 (`highlander`)**：
128:      - **雙轉化嚴格互斥**：`[力之美]`（純配點 STR 轉 AGI）與 `[體技心]`（純配點 VIT 轉 INT）彼此嚴格互斥。
129:      - **武器修練 & 裝備修練**：重兵器與重型防具折算強化。
130:      - **極限減耗**：`[肺活量]`（減免高負重懲罰）、`[耐寒/登高]`，以及「低血量」與「高 AG 佔用」時降低技能 AG 消耗。
131:    - **第 3 號：半精靈 (`half_elf`)**：
132:      - **敏銳與自然**：`[聽風]`、`[遠望]`、`[預判]`；無條件小幅提升隨身藥劑效果、提升自然採集掉落率。
133:      - **詠唱加速**：`[唇語術]`、`[腹語術]`（提升 `castSpeedBonus` 降低法術 AG 消耗）。
134:      - **雙路線嚴格互斥**：
135:        - `[身體研究]`：純配點 INT 轉 VIT（不設進階，解鎖後續不互斥的 STR/DEX/VIT/AGI 純素質增加天賦）。
136:        - `[元素親和]`：與身體研究互斥，解鎖特定元素增傷，並分化為「物理攻擊附加元素傷害」與「純魔法元素增傷」。
137:    - **第 4 號：侏儒 (`halfling`)**：
138:      - **機關與幸運**：陷阱/機關環境優勢（提升成功率、掉落素材、回補 AG）、LUK 完全迴避與迴避補正、隨身道具低機率不消耗（5%~10%）、雙持優勢。
139:      - **前置 `[千面]`（不佔槽）與 5 向互斥轉化**：可全點開但同時僅能裝備 1 種——`[千面-孤注 (STR)]`、`[千面-捷徑 (AGI)]`、`[千面-巧合 (DEX)]`、`[千面-福壽 (VIT)]`、`[千面-謬思 (INT)]`（無 SPR，轉化出之 VIT 絕不影響天賦容量槽）。
140:      - **團隊氣運**：`[福星]`（共享氣運）與 `[錦囊]`（支援道具增效）。
141:    - **第 5 號：沼人 (`swamp_kin`)**：
142:      - **後發制人**：支援步最後行動提升效果、應對步攻擊本輪已受擊敵人加命中、作業步最後行動加掉落率。
143:      - **負面共生與裝備修練**：帶負面狀態提升恢復（HP/MP）與 AG 上限、特化反射負面狀態；具備裝備修練；保留純配點 **`SPR 轉 INT`**（移除 VIT 轉 INT 與 VIT 轉 STR）。
144:      - **降靈術（單一物理主靈線 + 輔靈）**：
145:        - 主靈：`[烏龜]`（加防）-> `[巨鱷]`（加物傷）-> `[古龍]`（**以防禦力 DEF 按比例加算物理傷害**）。
146:        - 輔靈（不互斥）：`[毒蛙]`（抗毒/附毒）、`[蜥蜴]`（補足敏捷）。
147:    - **第 6 號：化獸人 (`beast_kin`)**：
148:      - **野性與極限連段**：擊殺回補 AG 或附加命中狀態、高 AG 佔用降低 AG 消耗、低負重加 DEX、依 AGI 增加魔閃、雙持優勢。
149:      - **禁武換魔**：純配點 **`STR 轉 INT`**（代價：直接扣減裝備武器基礎白值 `baseValue`）。
150:      - **降靈術（四系互斥主靈 + 輔靈）**：
151:        - 四系互斥主靈：猛禽（`獵鷹 -> 蒼隼 -> 雷鳥`）、群狼（`猛犬 -> 群狼 -> 芬恩`）、巨獸（`犀牛 -> 巨象 -> 貝希`）、靈狐（`紅狐 -> 雪狐 -> 玉藻`）。
8. **手動確認融合與原料銷毀鐵律 (Manual Confirmation & Total Consumption)**：
153:    - 提示而非強制，手動二次確認防護。一旦確認融合，參與合成的原料天賦 100% 銷毀，僅保留合成產物並濃縮為 1 格。
   - 等階替代原則：允許以同系高階天賦替代低階原料，反向嚴格禁止。
9. **終端 UX 交互與卡片排版標準 (Terminal Talent UX Standard)**：
   - 面板列出已解鎖天賦，就地卡片式切換 `[啟用]` 與 `[關閉]`。
   - 排版為上半部名稱效果、分隔線、下半部解鎖條件與融合路徑。

---

## 5. 武器光譜、防具折算、雙持與傷害公式標準 (Equipment Spectrum & Combat Engine)

### 5.1 全裝備單一 BaseValue、大一統 ID 與雙軌光譜結構
1. **單一 BaseValue 鐵律**：
   - 廢除分散的 `baseAtk`, `baseMAtk`, `baseDef`, `baseMDef` 欄位，全品類裝備統一使用單一 `baseValue: number`。
   - 防具與盾牌**絕不額外設置 baseDef**，防禦直接由 `baseValue` 乘算 `defenseSpectrum` 之比例折算。
2. **大一統雙軌識別碼規格 (Canonical Dual-Track Primary Key Standards)**：
   - 為滿足未來分散式線上遊戲伺服器與資料庫（DB 時期）的高並發、高容量與零遷移債要求，全大陸所有實體識別碼嚴格劃分為「雙軌標準」：
   - **軌道一：靜態世界元數據 (Track 1: Static Master Data - CHAR(7))**：
     - 固定格式為「2 字母類別前綴 + 5 位結構化/流水數字（CHAR(7)）」。
     - 唯讀、靜態常駐、字典化快取，徹底消滅英文拼寫歧異與別名對照表：
       - **城鎮據點 (`TW`)**：`TW` + 5 位代碼（`TW01001` 聖都安迦羅、`TW01003` 希歐司綠洲、`TW01004` 森之城寨祈魯雅、`TW01005` 暗渠黑市）。
       - **城鎮設施 (`FC`)**：`FC` + 5 位代碼（`FC00101` 醫護所、`FC00102` 公會酒館、`FC00103` 鍛造鋪、`FC00104` 訓練場、`FC00105` 道具店、`FC00106` 裝備店、`FC00107` 貴族宅邸、`FC00108` 聖所、`FC00109` 綠洲水源、`FC00110` 城寨哨所、`FC00111` 皮皮幫黑市據點）。
       - **NPC (`NP`)**：`NP` + 5 位代碼（`NP05001` 希魯魯、`NP05002` 貝加、`NP05003` 巴尼、`NP05004` 多多羅、`NP05005` 佛卡、`NP05006` 樂美、`NP05007` 泰納、`NP05008` 凱德拉、`NP05009` 佐咪、`NP05010` 沙奈、`NP05011` 加加萊、`NP05012` 克門答、`NP05013` 穆姆、`NP05014` 傑米恩、`NP05015` 昆比、`NP05020` 侍祭、`NP05021` 老斥候、`NP05022` 工頭、`NP05023` 看護）。
       - **武器原型 (`WP`)**：`WP` + `[2位武器類型01~12][1位階級0~9][2位流水01~99]`。例：短劍 T0 = `WP01001`，單手劍 T1 = `WP02101`，`[形狀奇怪的刀]` (單手武士刀 T9) = `WP02901`。
       - **防具原型 (`AR`)**：`AR` + `[2位部位碼01~13][1位階級0~9][2位流水01~99]`。例：上身防具 T0 = `AR04001`，`[沙漠行者護符]` (項鍊 11) = `AR11101`，`[鴿子胸章]` (飾品 13) = `AR13001`。
       - **消耗品原型 (`CS`)**：`CS` + `[1位子類1藥劑/2料理/3彈藥/9劇情][1位階級0~9][3位流水001~999]`。例：`[生命藥劑]` = `CS11001`，`[巨大漢堡排]` = `CS22001`，`[補給包]` = `CS91001`。
       - **素材與圖紙 (`MT`)**：`MT` + `[1位子類1礦石/2植物/3獸材/4蟲毒/5仙子/8圖紙/9信物][1位階級0~9][3位流水001~999]`。例：`[黑鐵礦石]` = `MT11001`，`[原木]` = `MT21001`，`[堅硬樹皮]` = `MT21002`，`[狼牙]` = `MT31001`，`[昆蟲外殼]` = `MT41001`，`[毒液囊]` = `MT41002`，`[仙子粉末]` = `MT51001`，`[野戰肩帶圖紙]` = `MT81001`，`[神祕白粉]` = `MT91001`。
       - **任務專用道具 (`QT`)**：`QT` + `[1位階級][4位流水]`。例：`[祈魯雅城寨求救信]` = `QT91001`。
       - **技能原型 (`SK`)**：`SK` + `[1位行動類別1支援/2偵查/3應對/4作業/5武器/6被動][2位武器或子類00~12][2位流水01~99]`。
       - **種族天賦 (`TL`)**：`TL` + `[1位種族碼0通用/1人類/2高原/3半精靈/4侏儒/5沼人/6獸人][1位階級1~4][3位流水001~999]`。
       - **任務線 (`QL`)**：`QL` + `[1位主支線1主/2支][4位流水0001~9999]`。例：序章主線 = `QL10001`，巴巴利支線 = `QL20101`。
       - **任務節點 (`QA`)**：`QA` + `[5位任務線號][2位節點號01~99]`。例：序章節點 = `QA1000101`，巴巴利節點 = `QA2010101`。
       - **冒險委託 (`CM`)**：`CM` + 5 位代碼（`CM40001` ~ `CM40499`）。
       - **系統郵件模板 (`ML`)**：`ML` + 5 位代碼（`ML00001` ~ `ML00999`）。
       - **魔物原型 (`MO`)**：`MO` + `[1位區域][1位階級][3位流水]`。例：`MO11001`。
       - **狀態附件 (`AT`)**：`AT` + `[1位正負1正面/2負面][4位流水]`。例：`AT10001` (祝福)、`AT20001` (中毒)。
       - **受護生物原型 (`CR`)**：`CR` + 5 位流水。例：`CR01001` (獵犬隨從)。
       - **隨機事件 (`IN`)**：`IN` + `[5位流水00001~99999]`。例：`IN00001`。類型（突襲/奇遇）與適用地圖 ID 完全由資料層屬性宣告，不設區域碼。
   - **經驗值單一欄位不變量 (EXP Single-Field Invariant)**：全系統經驗值獎勵發放、屬性升級扣除與 UI 顯示統一讀寫 `character.exp`，嚴禁寫入或殘留 `unallocatedExp`。
   - **物品流通旗標不變量 (Item Circulation Flags Invariant)**：`src/data/items.ts`（`MasterItem`）為 7 項流通旗標（`auctionable`、`mailable`、`sellableToShop`、`droppable`、`storable`、`boundOnAcquire`、`acquisition`）之唯一真理源，由純領域檢查函式 `assertItemCirculationAllowed(item, action)` 統一驗證，並先接入既有的論壇拍賣刊登（`POST /api/forum/posts`），未來郵件夾帶、商店販售、倉庫存取端點實作時共用同一函式。課金道具「海寧根之淚」（Canonical ID `CS99001`）固定宣告為 `auctionable: false`、`mailable: false`、`sellableToShop: false`、`droppable: false`、`storable: true`、`boundOnAcquire: true`、`acquisition: 'official_store_only'`。
   - **軌道二：動態實體與線上交易實例 (Track 2: Dynamic Runtime & Online Entities - 64-bit Snowflake / VARCHAR(20))**：
     - **架構原則**：底層資料庫為 `BIGINT UNSIGNED`（64-bit 分散式 Snowflake ID），應用層、記憶體與 JSON 傳輸統一採用「2 字母類別前綴 + 18 碼十進位整數字串（VARCHAR(20)）」，徹底防止 JavaScript 53-bit 浮點數精度截斷（`Number.MAX_SAFE_INTEGER` 為 9,007,199,254,740,991），確保全域唯一性與跨伺服器無衝突。
     - **帳號實體 (`US`)**：`US` + 18 碼 Snowflake ID。例：`US178954909745700001`。代表登入鑑權、帳號資產與點數持有者。
     - **角色實體 (`CH`)**：`CH` + 18 碼 Snowflake ID。例：`CH178954909745700002`。代表線上世界之冒險者主體。
       - **帳號角色解耦鐵律 (Anti-Composite Key Rule)**：角色 ID 嚴格禁止採用 `帳號ID_槽位編號` 複合主鍵，必須擁有獨立的 Snowflake 主鍵。
       - **外鍵與槽位約束**：角色資料表以 `account_id: BIGINT NOT NULL` 為外鍵關聯帳號，並掛載 `slot_index: SMALLINT (0..7)`（單帳號上限 8 個角色槽位）。轉服、分號或帳號買賣僅需修改外鍵指標，零連鎖更新遷移債。
     - **動態道具/裝備實例 (`IT`)**：`IT` + 18 碼 Snowflake ID。例：`IT178954909745700003`。掛載強化等級、耐久度、客製化詞條、外鍵 `owner_character_id` 與靜態原型外鍵 `prototype_id` (`WP*` / `AR*` / `CS*` / `MT*`)。
     - **個人收件郵件實例 (`UM`)**：`UM` + 18 碼 Snowflake ID。例：`UM178954909745700004`。記錄收件角色、閱讀狀態、過期時間與單一道具附件。
     - **即時委託隊伍房間實例 (`PT`)**：`PT` + 18 碼 Snowflake ID。例：`PT178954909745700005`。代表線上組隊房間、即時副本進度與不可變出發快照實例。
   - **禁止別名表 (No Alias Maps)**：嚴禁在 Data Tier 或 Domain 維護別名轉譯層。全系統（Store、EventLock、Server、Test）必須直接消費唯一 Canonical Prefix+Numeric ID。（例外：`src/data/facilitiesAndNpcs.ts` 中 `MasterFacility.legacyId` 與 `MasterNpcEntry.legacyId` 僅供 MCP 設施舊稱向後相容解析，避免在 `src/server/mcp/executor.ts` 硬編碼對照表。）
   - **重複物品唯一收斂**：相似或重複物品一律擇一留下（如黑鐵礦石唯一收斂為 `MT11001`，徹底銷毀雙重定義）。
3. **武器攻擊相性光譜 (`damageSpectrum`)**：
   - 四相結構：`{ S: number, B: number, P: number, M: number }`（斬擊 Slash / 鈍擊 Blunt / 貫穿 Pierce / 魔法 Magic）。
   - 比例光譜而非互斥標籤，總和**無需固定為 100%**（名器、神器可突破 100%）。
4. **防具防禦相性光譜 (`defenseSpectrum`)**：
   - 雙相結構：`{ D: number, MD: number }`（物理防禦 / 魔法防禦）。
   - 防具（含副手盾牌）將 `baseValue` 依 D 與 MD 比例分別折算為 `DEF` 與 `MDEF`。總和允許突破 100%。
5. **輔助型副手裝備**：
   - 火把、法器、魔法書無強制光譜，其 `baseValue` 直接作為特定數值基底或提供 7 維與詞條。

### 5.2 四相物理與魔法傷害計算管線 (Four-Aspect Damage Pipeline)
1. **斬擊 (S - Slash)**：
   - 素質攻擊力：$\text{StatAtk}_S = \text{STR} + \lfloor \text{DEX} / 5 \rfloor + \lfloor \text{LUK} / 5 \rfloor$
   - 原始基底：$\text{Raw}_S = (\text{baseValue} \times (S / 100) + \text{StatAtk}_S) \times \text{SkillMultiplier}$
   - 防禦減免：$\text{Damage}_S = (\text{Raw}_S \times \frac{4000}{4000 + \text{TargetDEF}}) - (\text{TargetVIT} \times 0.5)$
2. **鈍擊 (B - Blunt)**：
   - 素質攻擊力：$\text{StatAtk}_B = (\text{STR} \times 1.25) + \lfloor \text{LUK} / 5 \rfloor$
   - 原始基底：$\text{Raw}_B = (\text{baseValue} \times (B / 100) + \text{StatAtk}_B) \times \text{SkillMultiplier}$
   - 內建 25% 破甲穿透：$\text{EffectiveDEF}_B = \text{TargetDEF} \times 0.75$
   - 防禦減免：$\text{Damage}_B = (\text{Raw}_B \times \frac{4000}{4000 + \text{EffectiveDEF}_B}) - (\text{TargetVIT} \times 0.2)$
3. **貫穿 (P - Pierce)**：
   - 素質攻擊力：$\text{StatAtk}_P = (\text{DEX} \times 1.1) + \lfloor \text{AGI} / 4 \rfloor + \lfloor \text{LUK} / 5 \rfloor$
   - 暴擊特權：基礎暴擊率額外 +10%。
   - 原始基底：$\text{Raw}_P = (\text{baseValue} \times (P / 100) + \text{StatAtk}_P) \times \text{SkillMultiplier}$
   - 繞過硬防：$\text{Damage}_P = (\text{Raw}_P - (\text{TargetDEF} \times 0.5)) \times \frac{4000}{4000 + (\text{TargetDEF} \times 0.5)}$
4. **魔法 (M - Magic)**：
   - 素質魔攻：$\text{StatAtk}_M = (\text{INT} \times 1.2) + (\text{SPR} \times 0.4) + \lfloor \text{LUK} / 5 \rfloor$
   - 原始基底：$\text{Raw}_M = (\text{baseValue} \times (M / 100) + \text{StatAtk}_M) \times \text{SkillMultiplier}$
   - 魔防減免：$\text{Damage}_M = (\text{Raw}_M \times \frac{1000}{1000 + \text{TargetMDEF}}) - (\text{TargetSPR} \times 0.5)$
5. **四相聚合與外生兩段式補正槽**：
   $$\text{TotalRaw} = \text{Damage}_S + \text{Damage}_B + \text{Damage}_P + \text{Damage}_M$$
   $$\text{FinalDamage} = \max\left(1,\ \lfloor \text{TotalRaw} \times \prod \text{ExternalMultipliers} \rfloor + \sum \text{FlatAdditions}\right)$$
   - 預留外生修飾槽供被動技能、戰術狀態與裝備詞條乘加疊算。

### 5.3 主副手握持、雙持衰減與互斥狀態機
1. **單手與雙手握持原則**：
   - 單手武器僅佔用 `主手`。
   - 雙手武器同時佔用 `主手` 與 `副手`，裝備時自動卸下副手物品，UI 上副手槽顯示 `[佔用]` 並鎖死不可點擊。
   - 拳套 (knuckle) 為雙手武器（成對穿戴）；弓 (bow) 為主手單手持握，需副手裝備箭矢，無箭時自動退化為揮弓鈍擊 (`S0 B50 P0 M0`)。
   - 盾牌類技能直接擷取盾牌 `baseValue` 作為傷害基底。
2. **被動雙持解鎖與平滑衰減**：
   - 裝備被動技能「雙持」時，副手解鎖裝備單手武器權限。
   - **數值衰減**：副手武器僅有 `baseValue` 依角色主 DEX 副 STR 平滑縮放至最低 30%、最高 75%（「武器大師」被動則上限拉至 95%）。
   - **詞條不變**：特殊效果 (`specialEffects`)、光譜比例與 7 維屬性加成 100% 完全生效，不受衰減影響。
   - **卸除技能連鎖反應**：卸下雙持相關技能時，副手之單手武器自動解除至背包。

### 5.4 技能系統、行動值 (AG) 規範與熟練度標準
1. **行動值硬上限與無透支原則 (Hard Cap & Zero-Overdrive)**：
   - 徹底廢除疲勞 (fatigue) 累積體系，採用純粹的硬上限檢定。
   - 技能發動前檢定 $\text{RemainingAG} \ge \text{EffectiveCost}$。若不足則判定失敗，由「貪婪盡力執行 (Greedy Execution)」自動換下一順位技能檢驗，不發生斷鏈。
   - 技能發動後扣除該 AG 點數，佔用該角色行動槽直至該時間帶 (Tick) 結束清空。
2. **負重階梯懲罰 (Encumbrance Penalty Tiers)**：
   - 依據當前負重比例 $\text{LoadRatio} = \frac{\text{CurrentWeight}}{\text{WeightCapacity}}$ 介入技能 AG 消耗：
     - 正常區間 ($\text{LoadRatio} < 70\%$)：無懲罰（$+0\%$）。
     - 重載區間 ($70\% \le \text{LoadRatio} \le 100\%$)：所有技能 AG 消耗 **$+3\%$**。
     - 超載區間 ($\text{LoadRatio} > 100\%$)：所有技能 AG 消耗 **$+10\%$**。
   - 武器重量修飾：依武器資料欄位 `actionGaugeModifier: number` 增減技能消耗。
3. **技能熟練度體系 (Skill Proficiency & Mastery)**：
   - 每個已習得技能在角色資料庫中記錄浮點數進度：`proficiency: number`（範圍 `0.00` ~ `100.00`）。
   - 當 `proficiency >= 100.00` 時，判定為滿級精通 (`isMastered = true`)。
   - 滿級效果：發動該技能時享有佔位符乘算 $\times 0.90$（固定減少 10% 的 AG 佔用）。
4. **裝備匹配多選相性 (OR of ANDs)**：
   - 技能定義支援宣告式多方案相性（`equipmentProfiles: EquipmentCondition[]`）。
   - 每組條件內部為屬性交集（`gripTypes` 匹配 + `mainHand` 類別匹配 + `offHand` 盾/空手/武器匹配），多組條件間為聯集（符合任一即可發動）。
5. **技能命名絕對規範 (Single-Action & Plain Modifier Standard)**：
   - **單一動作或單一經典修飾**：技能名稱嚴格描述「動作」（如 `[包紮]`、`[擦拭]`、`[丟石頭]`、`[劈砍]`、`[採集]`、`[挖掘]`、`[排除障礙]`）或允許單一經典修飾詞（如 `[光明術]`、`[深呼吸]`、`[粉碎打擊]`、`[簡易修理]`）。
   - **嚴禁雙動詞複合詞與多重形容詞**：嚴禁複合動詞（不可「敲鑿」、「破拆」、「挑釁喝斥」；一招一動作，分別拆為「敲打」、「鑿擊」、「挑釁」、「喝斥」）；嚴禁多重形容詞堆疊（如「遠古神聖淨化之光」）。
   - **對象不窄化**：名稱避免將處置對象過度狹隘化（如不用「採礦」而用「挖掘」，不用「剝皮」而用「解體」），維持技能對多類標記的處置彈性。
6. **四動微步跨步共用與泛用淨化標準 (Cross-Action & Universal Cleansing)**：
   - **跨步共用機制**：技能在 `allowedActions` 中宣告主微步與副微步（如 `[挺身]` 支援步兼應對步阻截、`[粉碎打擊]` 應對步重擊兼作業步破障、`[包紮]` 支援步兼作業步應急、`[丟石頭]` 勘查步探暗兼應對步遠程微傷）。
   - **泛用負面淨化梯級**：
     - T1 基礎淨化：隨機移除目標 1 個任意負面狀態（如 `[擦拭]`），極大釋放技能槽自由度，不強迫攜帶多種專屬解狀態技。
     - T2 進階淨化：隨機移除目標 2 個負面狀態（如 `[誦經]`）。
     - T3 群體淨化：移除全隊每名成員各 1 個負面狀態（如 `[鼓舞]`）。
   - **標記處置與代幣互動規範**：
     - 技能宣告 `targetCategories`（`blank`, `resource`, `carcass`, `environment`, `mechanism`）與 `disposalCount`。
     - 引擎保底產出由底層結算，技能端僅宣告 `bonusContributions`（額外追加）與 `tokenCosts`（代幣消費門禁）。
6. **大一統技能庫與 ID 規範 (Unified Master Skill Database & Canonical ID Standard)**：
   - **單一真理源**：徹底廢除重複技能種子表，全大陸技能唯一收斂至資料層單一權威庫（`src/data/skills.ts`）。
   - **ID 命名風格一致性**：嚴格比照裝備（`w_*`, `a_*`, `c_*`）與天賦（`t_*`），技能採用統一格式：
     - 通用功能技能：`sk_gen_{category}_{seq}` 或 `sk_act_{action}_{name}`
     - 武器專精打擊技能：`sk_wpn_{weaponType}_{name}`
     - 同伴/任務專屬技能：`sk_uniq_{owner}_{name}`
   - **ID 引用鐵律與嚴禁中文字串比對 (Anti-Chinese-String-Matching Rule)**：
     - 程式碼、資料庫、測試或領域邏輯之間互相引用必須使用 Canonical ID（如 `s.trainerNpcId === 'attendant'`、`s.id === 'sk_gen_heal'`、`s.legacyId`），中文名稱僅供介面渲染與文檔註解，絕對禁止直接使用中文字串進行邏輯比對。
   - **去軍事化用語與城鎮四大行動技能導師 (Demilitarized Mentors & Canonical NPC ID)**：
     - 嚴格禁止任何「戰地、戰爭、戰場、戰術」等軍事用語，全數採用經典奇幻生活化、工項、冒險與技藝詞彙。
     - 四大行動在城鎮各區設置專屬技能導師，技能資料一律透過 `trainerNpcId` 進行字串 ID 關聯：
       - `veteran_scout`（老斥侯，NPC ID 5021，公會酒館）：傳授偵查步 (`scout`) 探查、索敵與破霧技藝。
       - `caregiver`（看護，NPC ID 5023，醫護所）：傳授支援步 (`support`) 照護、急救與調和技藝。
       - `attendant`（侍祭，NPC ID 5020，聖所）：傳授應對步 (`counter`) 護衛、祈禱與防護技藝。
       - `foreman`（工頭，NPC ID 5022，鍛造鋪）：傳授作業步 (`work`) 敲打、破障與殘骸剖整技藝。
   - **17 大原子效果原語與狀態附件 (17 Atomic Effect Primitives & Attachment ECS)**：
     - `MasterSkill` 結構包含強型別效果陣列 `effects: SkillEffectPrimitive[]`：
       - 戰鬥與生存：`damage`, `heal_hp`, `heal_mp`, `barrier`, `taunt`, `interrupt`, `escort_guard`
       - 狀態與異常：`apply_attachment`, `remove_attachment`, `cleanse_negative`
       - 環境與情報：`resolve_environment`, `reveal_fog`, `disarm_preemption`
       - 作業與工項：`gather_resource`, `harvest_carcass`, `fortify_defense`, `repair_structure`
     - 狀態附件全面採用 ECS 規範宣告，持續時間與堆疊規則由領域管線純運算結算。
   - **禁止別名表 (No Alias Maps) 與雙軌相容**：全系統直接消費唯一 Canonical Skill ID。`SEEDED_SKILLS` 提供 Proxy 與 `legacyId` 雙向索引，平滑過渡舊版測試。
7. **通用技能 vs 武器綁定技能雙軌制 (Universal vs Weapon-Bound Skill Rules)**：
   - **通用技能 (Universal Skills)**：少部分為基礎打擊，大部分為功能類（支援治療、偵查揭霧、工項作業、應對防禦、狀態解除、標記操作、資源採集）。**不綁定武器（`equipmentProfiles` 為空或不限），僅綁定行動步 (`allowedActions: TacticalAction[]`)**，在任何裝備狀態下均可發動。
   - **武器綁定技能 (Weapon-Bound Skills)**：具備高倍率傷害、專屬 SBPM 光譜或特殊應對機制的技能，**嚴格同時綁定武器需求 (`equipmentProfiles`) 與行動步 (`allowedActions`)**。
8. **技能推進三階段架構路徑 (Skill Implementation Roadmap: A -> C -> B)**：
   - **Phase A (Schema & System Rules)**：單一大一統技能資料庫結構、四大行動步綁定、AG/MP 消耗基準、武器相性 Profile、環境與六大貢獻度標記格式（已落地）。
   - **Phase C (Tactical Actions & Weapon Archetype Gap Audit)**：按四大行動（支援／偵查／應對／作業）與六大種族天賦武器流派盤點技能缺口，確立 NPC 導師配置（已落地）。
   - **Phase B (Trainer & Acquisition Finalization & Skill Expansion)**：全量落盤各大工種與武器類型技能，實裝結構化原子效果、貢獻度產出與 NPC 導師學習渠道。中文名稱與敘事全面遵循 `/humanizer-zh` 人性化無 AI 腔原則。

### 5.5 白值邊際效應曲線與 T0~T3 自然命名清冊
1. **白值曲線**：
   - 單手基準：T0 (40~55) -> T1 (70~90) -> T2 (110~135) -> T3 (150~175) -> T4 (160~200, 偏離) -> T5 (220~260+, 偏離)。
   - 雙手補償：雙手武器享有 +20% ~ +30% 白值覆蓋補償。
2. **自然命名準則 (Humanizer-zh Standard)**：
   - 剔除虛浮宣傳詞，嚴格採用生活化、冒險實用與鍛造工藝命名（「削皮刀」、「衛兵佩劍」、「獵戶長弓」、「長柄矛錘」）。
   - 充實 T1~T3 各面向分歧，T0 維持 1~2 種，T4~T5 留白供未來版本擴充。

---

## 6. 組隊委託、崗位矩陣、標記池與雙階段四動微步 (Commission & 4-Step Micro-Tick)

### 6.1 隊伍創建嚮導、隊伍職責與空崗位 (`none`) 規範
1. **陣型與名額配置**：
   - 移除任何「標準 5 人」概念，人數上限與各崗位配額完全由隊長建立時自訂（1~8 人），成敗自負。
2. **隊伍職責設定 (`positionGovernance`)**：
   - `captain_assigned`（隊長指派）：崗位與行動由隊長統一指定。
   - `member_free`（自由調整）：隊員可自行調整自己的崗位與行動。
3. **引入空崗位 `none`（無）與出發門禁**：
   - 用於換崗緩衝，避免因目標崗位滿額導致無法對調。
   - **出發門禁**：隊伍內**只要有任何一名成員處於 `none` 崗位，即判定不可出發 (`canDepart = false`)**。
4. **出發機制衝突解決方案**：
   - `timed`（限時出發）：時間帶截止時，若仍有成員處於 `none` 或戰術未合法配置，隊伍判定超時直接**解散**。
   - `auto_full`（滿員出發）：全員到齊且全數完成崗位指派（無 `none` 且全數通過行動驗證）時，立即啟動出發。
5. **四大標準崗位與淘汰標籤**：
   - 標準崗位：`vanguard` (前鋒), `guerrilla` (游擊), `aider` (輔助), `rearguard` (後衛)。
   - 淘汰標籤：`center` (中鋒), `midfielder`, `前衛` 全數廢除。

### 6.2 雙階段、崗位行動約束與實體雙軌行為時序
1. **階段 (Phase) 與技能徹底解耦**：
   - 委託由多個劇情時間帶交錯組成（`move` 與 `execution` 階段序列，以 `move` 起始與終止）。
   - **階段僅約束崗位可用行動**（每崗位每階段最多 2 種可用行動，由 `tacticsValidator.ts` 驗證）：
     - `vanguard`：`move` 可選 `[scout, counter]`；`execution` 可選 `[counter, support]`。
     - `guerrilla`：`move` 可選 `[scout, work]`；`execution` 可選 `[scout, work]`。
     - `aider`：`move` 可選 `[counter, support]`；`execution` 可選 `[support, work]`。
     - `rearguard`：`move` 可選 `[support, work]`；`execution` 可選 `[scout, counter]`。
   - **技能僅依賴行動**：技能資料宣告 `allowedActions: TacticalAction[]`。只要角色當前執行的行動匹配、裝備匹配且通過自定義門檻，即可發動，與當前是 move 還是 execution 階段無關。
2. **時間帶 (Tick) 四動微步時序與實體雙軌運作**：
   - 四動微步固定順序：`aid` (支援) -> `scout` (勘查) -> `response` (應對) -> `work` (作業)。
   - **軌道一：生物實體（隊員、友方標記、敵方魔物、中立生物）**：
     - 全生物具備**個人獨立 AG 槽**與數據驅動技能組。
     - 在所屬微步內依速度（Speed / AGI）與狀態（如 `slow`）**統一排序行動**。
     - **魔物索敵**：預設隨機選取場上合法目標（隊員或友方標記）；若受 `[嘲諷]` (`taunt`) 影響，強制優先鎖定嘲諷來源。
     - **中立生物**：陣營轉移條件宣告於個別資料檔（如受傷轉為敵對）；被擊破時不產出【強勢】，除非已轉移為敵方實體。
   - **軌道二：非生物中立標記（環境障礙、機關陷阱）**：
     - 不參與生物速度排隊，**統一於時間帶 (Tick) 結算時觸發**。
     - 若當前 Tick 未被成功處置，結算時執行三大原子效果：狀態施加/移除、HP/MP/AG 衝擊、標記增減與延時倒數。

### 6.3 委託實體標記池全景 (Token Pool Entities)
委託時間帶中的實體池嚴格劃分為以下實體類別，全面去除冗餘抽象：
1. **`blankTokens` (遮蔽情報標記)**：
   - 採「預先實例化並遮蔽」機制。底層實體資料完整，由 `scout`（勘查）技能揭開轉入對應可見實體池。
2. **`currentHostiles` (敵對威脅實體)**：
   - 一般魔物、敵對勢力、懸賞首領。包含 `isPreemptive`（先攻）狀態。
   - **移出處置機制**：
     - 若 HP 歸零（擊破）：敵對實體移除，並在戰場原地生成 **`currentCarcasses` (魔物殘骸標記)**。
     - 若由誘餌引開或技能驅逐（驅逐）：敵對實體移除，**不留下殘骸標記**。
3. **`currentCarcasses` (魔物殘骸實體)**：
   - 敵方被擊破後遺留的戰利品實體。由 `work`（作業）步執行收割與剝取，成功處置後移除，戰利品存入委託系統暫存背包，並產出【勞動】標記。
4. **`currentNeutralCreatures` (中立生物實體)**：
   - 荒原漫遊野獸、未受驚動物、中立旅人。具備獨立 AG 槽與技能組，依速度排序行動；被擊破不產出【強勢】，除非轉為敵對實體。
5. **`currentEnvironments` (客觀中立環境實體)**：
   - 強風、泥濘、落石、酷暑等客觀場域與障礙。未處置時，在 Tick 結束結算時對成員施加相應持續時間之 Attachment 狀態。
   - 由技能端主動宣告可處置之環境類別，環境標記本身無反向依賴。
6. **`currentMechanisms` (人為機關陷阱實體)**：
   - 捕獸夾、落石機關、受損水閘、倒塌木橋等中立人為裝置。未處置時於 Tick 結束結算觸發；由 `scout` 或 `work` 步拆除或修繕，處置後注入【警醒】或【勞動】標記。
7. **`currentResources` (自然資源實體)**：
   - 露天礦石、野生藥草等天然採集點（**明確排除魔物殘骸**）。由 `work`（作業）步採掘收割，處置後注入【豐饒】標記。
8. **`protectedTokens` (友方保護標記與隨行實體)**：
   - 隨行寵物、受護衛馬車、落難學徒等獨立友方標記。**絕不作為客座隊友進入隊伍 4 崗位**，擁有獨立 AG 槽與數據驅動技能組，在各微步自主發動輔助或自保。

### 6.4 六大正統奉獻標記產出途徑 (6 Canonical Contribution Marks)
奉獻標記採「**委託引擎底層保底注入 + 技能額外注入/轉化**」雙層架構：

1. **委託引擎底層保底注入（客觀物理與公會評判規則）**：
   - `might` (強勢) - **敵方標記移出標記池**（無論是 HP 歸零擊破，或由斥候以誘餌引開、驅逐離場，只要離開標記池即判定成立）。
   - `endur` (忍耐) - **成功阻擋或減免傷害的次數**（包含前鋒架盾格擋、替隊友或受保護對象挺身承受撲擊傷害的成功次數，不再以血量點數折算）。
   - `mercy` (慈愛) - **成功施加治療（回復 HP）或驅散負面狀態的次數**。
   - `aware` (警醒) - **揭露空白暗標記 (`blank`)、移除敵方先攻狀態附件 (`preemptive`)、或處置排除中立機關陷阱標記 (`mechanism`)**。
   - `labor` (勞動) - **處置環境標記 (`environment`)，以及對被擊破留下的魔物殘骸標記 (`carcass`) 進行作業採集 (work)**。
   - `foison` (豐饒) - **處置自然資源標記 (`resource`，如礦石採掘、藥草收割；明確排除魔物殘骸)**。

2. **技能端擴充與轉化規則**：
   - **專精額外增量 (Bonus Output)**：在引擎保底產出之上額外追加標記（如資深工匠採礦額外 +1【豐饒】）。
   - **跨類別連動注入 (Cross-Category Output)**：技能發動時同時注入其他類型的奉獻標記（如破陣重踏同時產出【強勢】與【警醒】）。
   - **條件式額外產出 (Conditional Output)**：滿足特定檢定（如暴擊、或一次驅散 2 個以上負面狀態）時觸發追加產出。
   - **代幣消費與轉化 (Token Consumption)**：發動時檢驗並消耗池中已累積的標記換取倍率強化或防禦轉化。
   - 以上四種模式**允許自由混用**。

### 6.5 消耗品體系與隨身道具欄 (Consumable & Tactical Pouch)
1. 角色預設具備 **2 格隨身道具欄位 (`pouchSlots`)**，特定腰包或背帶可擴充。
2. **槽位條件綁定**：消耗品條件直接綁定於隨身槽位編號（Slot 1 / Slot 2），與技能共用同一套純 AND 條件矩陣（上限 4 條、同指標不可重複）。
3. **出發快照預扣 (Escrow on Departure)**：委託出發時，隨身 2 格消耗品自城鎮背包全額預扣至委託出發快照；委託期間若背包耗盡不自動補貨。
4. **非選定輪次檢定**：消耗品於每個 Tick 之非選定微步持續檢驗門檻，滿足時自動使用並扣減微量行動值。

---

### 6.6 系統同伴小隊與模擬好友規範 (System Companion Party & Mock Players)
1. **四大固定同伴角色規範 (The Four Veteran Companions)**：
   - 伺服器全局唯讀常駐之系統種子實體（Track 2 Snowflake ID），全服共享單一記憶體物件，各玩家帳號好友名冊僅儲存外鍵指標：
     - **波波米勒 (`CH000000000000000101`)**：侏儒 (`halfling`) 男性。原崗位為游擊手，因隊伍缺少前鋒而被迫以敏體雙修（AGI/VIT）頂替前鋒坦克。手持小圓盾與短刀，依靠靈活身手與招架苦撐，嘴硬講義氣。
     - **安達姆 (`CH000000000000000102`)**：高原人 (`highlander`) 女性。游擊手 (Guerrilla) 主力輸出，身負巨刃重武器（STR/VIT）。性格豪爽粗獷，但對前鋒失蹤心懷自責與急躁。
     - **帕孚拉底 (`CH000000000000000103`)**：化獸人 (`beast_kin` 兔猻) 男性。支援 (Aider) 戰地救護（SPR/VIT）。性格為怕麻煩的任性胖男孩，嘴上抱怨但包紮調和手法極其溫柔細膩，深受隊友信任與喜愛。
     - **亞德菈 (`CH000000000000000104`)**：純血人類 (`human`) 女性。後衛 (Rearguard) 精準射手（DEX/AGI）。冷靜理智派，背負長弓，負責維持隊伍理智、戰術分析與全場視野壓制。
     - **蓋勒烏札 (背景失蹤成員)** (`CH000000000000000105`)：半精靈 (`half_elf`) 男性。小隊原前鋒 (Vanguard)。在與玩家相遇前，於一場突發魔物暴動中隻身斷後阻截，從此下落不明。
2. **同伴槽位與社交邊界規範 (Companion Slot & Social Invariants)**：
   - **特殊系統標記**：資料結構中標記為 `friendType: 'COMPANION'`，**嚴格不佔用玩家常規好友人數上限**。
   - **防誤刪鐵律**：呈現層視圖與領域 API 嚴格鎖死「解除好友」按鈕，禁止玩家手動解除或刪除。
   - **數值與裝備絕對鎖定**：等級、屬性、13 部位裝備、攜帶道具與 4 格技能庫永久固定，不可升級亦不可由玩家改動。
3. **組隊大廳與邀請響應機制 (Lobby Invite & Instant Accept)**：
   - 玩家於組隊大廳 (`PT` 房間) 點擊「邀請好友」選取同伴時，伺服器判定為 `COMPANION`，跳過等待網絡確認，**0 毫秒即時自動入隊**。
   - **出發準備崗位調整**：允許隊長在隊伍準備階段調整其出發崗位（前鋒/游擊/支援/後衛）與行動微步順序。該調整僅存於該次出發快照，委託結算後自動還原。
4. **主線離隊狀態機與邀請權限 (Departure Lifecycle State Machine)**：
   - **初期階段 (`active`)**：可自由邀請加入「組隊委託」與「劇情委託」。
   - **遠行尋人階段 (`on_journey`)**：當主線推進至小隊接獲線索踏上尋找蓋勒烏札旅途時，狀態切換為 `on_journey`：
     - 常態組隊委託：好友列表顯示 `[遠行中]`，鎖定不可邀請。
     - 劇情委託：因採用伺服器歷史影子快照，依然可正常調用出征。

---

## 7. 視覺小說劇本套組架構規範 (Visual Novel Quest Suite Standards)

### 7.1 TypeScript 靜態宣告模組 (TypeScript Native Suites)
- 全域劇本套組位於 `src/data/suites/`（`Q00001_prologue.ts`、`Q00002_oasis.ts` 等），由 `suiteRegistry.ts` 提供 O(1) 反向索引。
- 每個 `QuestSuite` 內聚封裝：
  1. `metadata`：套組標題、章節分類（`MAIN` / `SIDE`）、前置解鎖條件。
  2. `scenes`：場景集合（如 `infirmary_wake`、`tavern_assembly`）。
  3. `lines`：台詞演繹（講者、文字、敘事描述、立繪位置與動作）。
  4. `choices`：分支對話選項與跳轉目標 (`jumpToScene`)。
  5. `locks`：原子事件鎖（`EventLock`，掛載於場景或行，阻擋推進直至城區條件達成）。
  6. `commissions`：關聯之委託任務定義。
  7. `rewards`：完成獎勵（銀幣、聲望、道具）。

### 7.2 劇本狀態追蹤座標 (VN Progress Coordinates)
- 玩家劇情進度座標由三維元組維護：
  - `currentQuestCode: string`（例：`"Q00001"`）
  - `currentSceneTag: string`（例：`"infirmary_wake"`）
  - `currentLineIndex: number`（例：`2`）
  - `completedQuestCodes: string[]`

---

## 8. 通訊安全、雙軌串流與原子結算帳本 (Security, Dual-Track SSE & Settlement Ledger)

### 8.1 伺服器狀態權威 (Server-Authoritative Delta Gateway)
- 客服端僅能發送原子意圖指令（`ClientCommand`），全域狀態轉移、數值扣減、傷害判定與時間流逝完全由伺服器單一仲裁。
- 嚴格禁止客戶端自算狀態或樂觀覆寫本機快照。

### 8.2 雙軌 SSE 串流與斷點續傳 (Dual-Track SSE & Cursor Catch-up)
1. **通道分離**：
   - **城鎮通道 (`/api/stream`)**：推播論壇新貼文、市集通知、公會訊息。
   - **委託通道 (`/api/commissions/:id/stream?afterTick=N`)**：獨立推播副本內四大微步文字事件與標記池快照。
2. **Tick 游標追趕**：
   - 客戶端重連時，若落後伺服器進度，前端以進度條過渡，伺服器一次性下發遺漏輪次之聚合戰報摘要（`CommissionCatchupSummary`），略過逐步重播，直接同步至最新 Tick。

### 8.3 純增量原子結算帳本 (Settlement Delta Ledger)
- 委託結束時，**嚴禁以副本狀態整包覆寫角色本體**。
- 結算引擎輸出純增量 `SettlementDelta`（銀幣增減、經驗值、六大奉獻印記、戰利素材入庫、未用完之隨身消耗品歸還、武器熟練度增長），以原子交易累加至角色本體，確保委託進行期間的城鎮無鎖操作（換裝、買賣、學技）絕不踩踏。

---

## 9. 槽位條件矩陣與雙模同構論壇 (Slot Condition Matrix & Dual-Mode BBS)

### 9.1 技能槽位、自訂條件矩陣與貪婪執行流水線 (Skill Slots, Custom Matrix & Greedy Pipeline)
1. **技能槽位容量與天賦解放機制**：
   - **基礎主動技能槽**：固定為 **4 格**。
   - **後續槽位擴展**：全額解耦於角色等級，必須仰賴天賦樹解鎖（達成解放門檻計數並消耗資源解放）。
   - **零槽位負擔常駐**：解鎖技能槽位的天賦**無須安裝於天賦裝載槽位中即可生效**（解放即永久常駐生效，不消耗天賦容量格數）。
2. **玩家自訂戰術條件三維度（RO 放置自訂體系）**：
   - 條件由玩家於出征前自行排定，掛載於各技能槽位，包含三大範疇：
     - **自身條件 (Self Context)**：自身 HP% / MP% 門檻，以及特定附件（Attachments: Buff / Debuff / Dot / Hot）附加狀態之存續情形。
     - **隊伍條件 (Party Position Context)**：以**指定特定崗位**（`front` 前鋒 / `vanguard` 鋒刃 / `middle` 中堅 / `support` 後援）之血量、狀態或存續情形為檢定標的，嚴禁綁死特定隊友 ID。
     - **情境條件 (Token Pool Context)**：五大標記池（魔物 `monster`、資源 `resource`、環境 `environment`、未知 `blank`、截道敵對 `hostile`）之特定種類標記存續情形或數量標準。
3. **貪婪原則執行流水線 (Greedy Execution Pipeline)**：
   - 於每個時間帶 (Tick) 或微步輪次中，依「已裝備技能 1 -> 技能 2 -> ... -> 技能 N」順序逐一檢驗。
   - 單一技能之評估門檻依序為：
     $$\text{技能本身條件 (相性/冷卻/射程)} \longrightarrow \text{玩家自訂條件 (自身/崗位/情境)} \longrightarrow \text{AG 槽位佔用餘裕} (\text{RemainingAG} \ge \text{Cost})$$
   - 凡任一階段條件不足或不符合者，立即跳過，由下一順位技能繼續檢驗。
   - **空過保底原則**：若所有已裝備技能皆未符合條件或 AG 不足，則**空過該行動輪 (Skip / Idle this Action Tick)**，不強制作出非預期動作。

### 9.2 雙模同構論壇與跨端身分穿透規範 (Dual-Mode BBS & SSO Token Bridge)
1. **雙端拓撲與介面分工 (Dual-End Topology & Ergonomics)**：
   - **遊戲端頁籤 (`ForumScreen.tsx`)**：
     - 整合於主畫面操作分頁。免二次登入，自動繼承遊戲內 `terminalStore` 當前出戰角色 (`currentCharacter`) 與認證憑證。
     - 深度整合遊戲領域功能：點擊發文作者頭像/ID 即刻彈出冒險者名片（原生 13 部位裝備檢視、戰鬥力、`[申請好友]`、`[組隊邀請]`）。
     - 提供 `[在瀏覽器開啟完整看板]` 快捷入口，支援一鍵攜帶身分外跳。
   - **獨立網頁端 (`/bbs` / `bbs.html`)**：
     - 面向桌面寬螢幕與外部瀏覽器連線。
     - 預設提供「訪客唯讀模式」，支援直接瀏覽官方公告、攻略指南與交易看板。
     - 提供獨立登入視窗（支援 `email` / `password` 驗證）與帳號角色切換器（依出戰角色身分發文、留言與出價）。
2. **跨端單一簽入橋接協議 (Cross-End SSO Handshake Protocol)**：
   - **簽發門禁**：遊戲端點擊外跳時，向 `POST /api/auth/sso-ticket` 請求簽發 5 分鐘有效期的單次拋棄式票券 (`sso_ticket`)，承載 `userId` 與 `characterId`。
   - **消費兌換**：網頁端載入網址 `/bbs?sso_token=<ticket>` 時，自動向 `POST /api/auth/sso-consume` 兌換 Session Token 與角色實體，即刻自動登入並切換至對應角色，消費後該票券立即於伺服器記憶體中銷毀 (Single-Use Invariant)。
3. **同源冒險知識庫與試算工具**：
   - 論壇開設置頂 `[公會文獻庫]`，直接同源讀取 `src/data/` 靜態定義（13 部位裝備光譜、四大導師技能樹、殘骸作業轉化清冊）。
   - 內嵌行動值消耗、雙持平滑衰減、四相光譜傷害即時試算器。
4. **情報目擊解鎖制與拍賣託管一致性 (Account Sight Unlock & Atomic Escrow)**：
   - 資料庫採帳號級跨角色共享：凡於商店架上看過、導師清單見過、或委託進行中遭遇並揭露過之實體標記與素材，即刻即時寫入帳號之 `unlockedArchiveIds`。
   - 拍賣行競標與銀幣託管由後端 API（`/api/forum/posts/:postId/bid`）統一執行原子扣款與退款，雙端操作無縫同步。

### 9.3 技能本質脈絡三維架構 (Tri-Dimensional Skill Essence: Naming, Physical Motion & Damage Delivery)
所有主動攻擊與互動戰技之設計，嚴格依據**「名稱意象、動作實體演算法、傷害呈現方式」**三者合一之內在邏輯規劃，禁止僅憑數值調控而脫離物理感官脈絡：
1. **單發致命決殺型 (Single Decisive Impact)**：
   - **概念核心**：凝聚全身力道、鎖定死角弱點、或正面衝擊突破。追求的是「一擊必殺」或「一錘定音」的瞬間爆發力，而非零碎刮痧。
   - **實例規範**：
     - `[背刺]` (`SK10214`)：死角突擊，短刃穿心。單體單次爆發穿刺（`hits: 1`，1.35x），對人形與亞人特攻並破除先攻。
     - `[破壞性工程]` (`SK50210`)：瞄準結構應力節點，重錘全力砸下。單體單次粉碎打擊（`hits: 1`，1.35x），對無機物特攻並銷毀 1 個機關標記。
     - `[貫陣突擊]` (`SK10211`)：重裝長槍前鋒正面全速衝鋒，將動能凝聚於槍尖一點。單體單次正面突破（`targetScope: 'single_enemy'`, `hits: 1`，1.35x），迎擊先攻並剝除目標先攻。
2. **高頻多段連打型 (High-Frequency Multi-Hit Combo)**：
   - **概念核心**：以極限頻率穿孔、武術套路連段、或流暢借力打力壓制目標，依靠攻擊頻率瓦解堅厚外殼或擴大創口。
   - **實例規範**：
     - `[穿鱗刺]` (`SK10209`)：高速連續三連刺。單體 3 段打擊（`hits: 3`，0.55x * 3），針對爬蟲與水棲魔物破甲穿透。
     - `[遊身掌]` (`SK10212`)：步法配合連綿三掌。單體 3 段打擊（`hits: 3`，0.5x * 3），游身卸力擊打負傷要害。
3. **全域擴散範圍打擊型 (Broad AoE Sweep / Shockwave / Heavenly Judgement)**：
   - **概念核心**：透過兵刃揮動半徑、地面衝擊震波或神聖天罰覆蓋整片敵陣，以廣域傷害割裂雜兵陣型。
   - **實例規範**：
     - `[刈草斬]` (`SK10210`)：雙手重劍大斧圓弧大橫斬。全體範圍傷害（`targetScope: 'all_enemies'`），風屬性掃蕩植物魔植並收割資源。
     - `[震地碎擊]` (`SK50207`)：重錘砸地激起地脈衝擊波。全體範圍衝擊波（`targetScope: 'all_enemies'`），重創敵群並震碎阻礙標記。
     - `[懲戒之光]` (`SK70209`)：高舉法杖引導純淨天光。全體聖光天罰（`targetScope: 'all_enemies'`），對暗屬性受蝕魔物造成強效重創。

### 9.4 技能取得途徑分層結構 (Skill Acquisition Hierarchy: Regular vs Advanced)
1. **常規技能 (Regular Skills)**：
   - 包含普通主動技、有代價的戰術技。
   - 透過主線任務推進、或城鎮四大導師常規傳授清單中直接學習或解鎖。
2. **進階技能 (Advanced Skills)**：
   - 包含高倍率特攻技、雙步複合秘傳技、強效常駐被動技。
   - 取得途徑統攝為**「未公開或較難達成的途徑」**：需取得特定掉落物、擊敗特定首領、完成隱藏/非強制支線、達成超出委託預期的成果、或於對稱雙軌分歧選項中互斥抉擇（當下無法取得另一種，保留未來新增其他支線開放之可能性）。

---

## 10. 委託多段敘事排程、隨機事件投票、殘骸掉落率與職能 NPC 周轉 (Multi-Phase Narrative, Incident Voting, Drop Table & Town Loop)

### 10.1 委託多段敘事排程與出發前崗位鎖定 (Multi-Phase Narrative & Pre-Departure Lock)
1. **故事性多段排程 (`phaseSchedule`)**：
   - 委託依故事與劇本性定義任意長度之階段序列（支援連續兩個 `move -> move` 長途跋涉、或連續兩個 `execution -> execution` 深入攻堅，但首尾必為 `move`），各階段包含獨立之 `durationTicks`。
2. **出發前兩階段職責設定與鎖定鐵律**：
   - 隊伍組成階段，玩家僅能針對「`move`（移動階段）」與「`execution`（執行階段）」分別用選單指定擔任的崗位（`vanguard / guerrilla / aider / rearguard`），並以點選高亮方式指定在該崗位上欲執行的行動微步。
   - **跨段一致性與出發鎖定**：玩家無法在委託出發後調整職責，亦無法在不接續的相同類型階段（如第一段 `move` 與第三段 `move`）選擇不同崗位。
3. **委託人數邊界、隊伍綁定與多標籤類型**：
   - `MasterCommission.minMembers` 為隊伍人數下限唯一權威來源（預設等於 `recommendedMembers`，隊伍上限 8 人），建隊與提前關閉招募皆以此為準，不得寫死 `2`。
   - 建隊與出征必須持久化儲存並使用 `commissionId`，嚴禁靜默 fallback 至看板第 `[0]` 筆委託。
   - `MasterCommission.types` 為 5 種委託類型（`exploration`、`gathering`、`subjugation`、`transport`、`rescue`）之多標籤清單，事件過濾採交集比對；主線與支線委託預設不觸發隨機事件（`allowRandomIncidents` 僅於 D 類組隊委託且非零候選清單為 `true`）。

### 10.2 階段切換留存、隨機事件限時投票與標記注入 (Phase Transition & Incident Voting)
1. **階段切換標記留存與清場**：
   - `protectedTokens`（保護對象）100% 留存；`currentHostiles` 僅保留 `isPursuing: true`（追擊性）者；`currentEnvironments` 依 `persistAcrossPhases` 決定；`blankTokens` 穿透檢視其底層本質決定留存；所有未採集自然資源與魔物殘骸一律清場移除。
2. **二大正統隨機事件原型與 Canonical ID**：
   - **ID 規格**：`IN` + `[5位流水00001~99999]`（例：`IN00001`）。類型與適用地圖 ID（`applicableRegions`）完全由資料層屬性宣告，不設區域碼或城鎮碼。
   - **二大原型**：
     - `突襲` (AMBUSH)：遭遇伏擊或截道強敵，考驗應對與正面突破（若選擇迴避，強敵以 `isPursuing: true` 跨階段追擊）。
     - `奇遇` (DISCOVERY)：發現裂隙礦石、古塚、遺落的寶箱或靈木，考驗偵查揭開與作業破拆。
   - **已移除原型**：`救援` (RESCUE) 與 `災害` (HAZARD) 隨機事件已全面硬刪除（委託類型仍保留 `rescue`，與事件原型解耦）。
   - **礦坑事件保留註記**：`IN00026`–`IN00028` 保留於資料層並標記 `untriggerableReason`（尚無對應礦坑地圖 ID），待未來開放礦坑地圖後納入。
   - **三階段標記觸發設計（阻塞中，未解決前不實作）**：目前仍阻塞於 (a) 地圖標記庫實體缺失、(b) 事件標記條件欄位未定義、(g) 多事件同時通過之確定性選取規則未定。
   - **觀戰簡要快照不變量 (`buildBriefSnapshot`)**：委託進行中之主人簡要快照 `marks` 回傳全量 `pool.getCounts()`（含 `enemiesRemaining`、環境／資源／白板與結算標記），搭配成員狀態。
3. **多維狀態與標記驅動機率管線與幾何級數衰減模型 (State & Token Driven Chance Pipeline)**：
   - **觸發時機與範圍**：全委託原生階段（含首領戰與撤離階段）一律開放判定。支援階段切換瞬間 (`ON_PHASE_TRANSITION`) 與階段中目標提早達成且標記池清空 (`ON_POOL_CLEAR`)。
   - **事件衍生階段免檢定不變量 (Incident-Origin Immunity Invariant)**：由隨機事件選項代入之 `replacementPhases`（標記 `isIncidentPhase: true`），其結束切換時**嚴格跳過事件觸發判定**，杜絕連鎖遞迴觸發。
   - **次數無硬上限與 50% 乘算衰減**：委託中不設事件次數上限，但每次觸發事件後，最終觸發機率整體乘算衰減 50%（$0.5^N$，$N$ 為該場委託已觸發事件次數），確保期望值嚴格收斂。
   - **完全剝離 Tick 時間刻度膨脹**：嚴禁依據 `currentTick` 線性增加機率。
   - **形式化總機率計算公式**：
     $$P_{\text{final}} = \text{Clamp}\Big( P_{\text{base}} + \Delta P_{\text{resonance}}(\text{Attachments}, \text{TokenPools}) + \Delta P_{\text{pool\_clear}} + \Delta P_{\text{passives}}, \, 0.02, \, 0.85 \Big) \times (0.5)^N$$
     - $P_{\text{base}}$：底層基礎率（0.12）。
     - $\Delta P_{\text{resonance}}$：生態共鳴閾值增量。依據隊員現有附加狀態（如 `bleed`、`poison`、`darkness`、`stealth` 等）與標記池留存（環境標記、追擊者）檢定候選事件之條件偏置，跨越生態閾值時提供專屬增量，非無腦全域累加。
     - $\Delta P_{\text{pool\_clear}}$：委託目標提前完成且標記池完全清空（`hostiles === 0 && resources === 0 && remainingTicks > 0`）時，額外提供固定 $+0.15$ 探索真空期加成。
     - $\Delta P_{\text{passives}}$：天賦與被動修正值。
4. **投票決策、預設態度與平票消解機制**：
   - 隊員出發前預設態度：`[積極]`、`[保守]`、`[跟隨]`。
   - 限時推播投票，逾時未投者依出發前預設態度自動歸票（`[跟隨]` 自動跟隨隊長所投選項）。
   - **平票消解機制（讓平票不存在）**：隊長票加權 +100% 賦予 2 票權重。若多個選項經加權後總票數仍完全相等，由出發前隊長預設之主導傾向自動打破僵局，使平票在數學與邏輯上不復存在，非隊長無條件必定勝出。
5. **友方保護目標實體行為與死亡邊界**：
   - **友方生物屬性**：保護對象視為標記池中的獨立友方實體，為玩家技能之合法友方目標（可被治療、上盾、援護分攤傷害）。
   - **行動時序**：具備自身獨立之行動值 (AG) 與專屬技能組，排入時間帶行動順序自動運算，不消耗玩家隊伍 AG。
   - **失敗處置**：若生命值歸零 (HP = 0) 陣亡，僅判定該隨機事件之附帶目標失敗（事件獎勵失效、結算扣減少量聲望），主委託繼續推進，不直接導致委託失敗。
6. **事件期間戰術與隨身道具絕對鎖定 (Absolute Tactical & Pouch Lock)**：
   - 進入委託至結算期間，**裝備、技能、崗位微步與隨身道具欄 (`pouchSlots`) 絕對凍結**，嚴禁臨場調整或從城鎮大背包補充。
   - 事件選項若要求隨身道具而欄位不足，一律轉嫁為全額 HP 穿透傷害或長效負面狀態懲罰。
7. **三級危險度階梯、退亦損皮與偽裝陷阱標準 (3-Tier Danger & Deceptive Trap Invariant)**：
   - **[蟲級 INSECT]**：上限等同原獸級基準。常態棘手威脅（暗渠溝鼠+水蛭流血、沙漠黑蠍劇毒），正常能過，輕敵貪刀或道具耗盡將導致整趟委託翻車失敗。
   - **[獸級 BEAST]**：進退天平。具備滅團風險；隊伍滿狀態應積極搏高回報（稀有素材/圖紙），殘血疲憊時理智隊長必須選保守撤退保全委託。
   - **[龍級 DRAGON]**：天災霸主（古樹妖暴走、帝王蠍流沙陷阱）。常規唯一解為全員逃離。**保守撤退絕非無損，落實「退亦損皮」原則**：斷後者承受無視防禦重創 (HP 大幅降低且附加脆弱/流血)、丟棄隨身所有礦石負重、全員附加遲緩/恐慌。
   - **[偽裝事件 DECEPTIVE]**：底層標記 `trueTier: 'dragon'`, 前端顯示 `displayTier: 'beast'`。僅於高階委託出現，伴隨 `clueLogText`（端倪線索），考驗經驗判斷；奇遇可能為敵人布置之活體陷阱。
8. **全裝備五大取得途徑標準**：
   - **購買**：常規制式武器與防具（T0 ~ T3），由裝備店佐咪與加加萊販售。
   - **掉落**：魔物殘骸收割（原則上至 T2，部分首領極低機率掉落 T3 稀有神品）。
   - **製作**：屬性武器、機關機能件與特化防具，需持消耗性鍛造圖紙 (`MT8*`) 與素材交由佛卡鍛造。
   - **任務**：主支線進度與導師傳承直接核發（第一章《森之城寨調查》完成獎勵嚴格確立為僅發放 `[精靈弓圖紙]` `MT83003`，成品由玩家自行鍛造）。
   - **委託隨機事件**：積極介入完成事件附帶目標時，額外自事件專屬獎勵池抽取特化裝備或稀有圖紙。

### 10.3 MH/RO 式魔物殘骸收割掉落率與命名哲學 (Drop-Rate Model & Material Naming Philosophy)
1. **魔物殘骸收割機制**：
   - **擊敗與驅逐之分流**：敵方標記被擊破（HP 歸零）時，敵方實體移出並在原地留下魔物殘骸標記；若被驅逐、引開離場，則直接移出而不留下殘骸標記。
   - **掉落物獨立機率抽取**：在 `work`（作業）步對魔物殘骸執行收割時，直接依該魔物的掉落率表（Drop Table）對各項掉落物（一般素材、稀有素材、魔物部位）**進行獨立機率檢定**。
   - **技能加成與掉落門檻**：作業技能依專精與等階提供掉落率加成（Drop Rate Bonus）或降低掉落門檻，技能越強越專精，越可能擲出稀有戰利品。處置成功後殘骸標記移除，戰利品存入委託系統暫存背包，並產出【勞動】標記。
2. **素材與魔物掉落物命名法則**：
   - **移除概括性地理前綴（提升通用性）**：如 `[平原木材]` -> `[原木]` (`MT21001`)、`[密林硬樹皮]` -> `[堅硬樹皮]` (`MT21002`)、`[綠洲蟹肉]` -> `[蟹肉]` (`MT31002`)。
   - **保留專有地域特殊性**：具代表性地名之特產予以保留，如 `[喀喀里希水草]` (`MT21003`)、`[晨星淚]` (`MT21004`)。
   - **魔物掉落命名公式「物種/類別 + 部位/器官」**：如 `[狼牙]` (`MT31001`)、`[昆蟲外殼]` (`MT41001`)、`[毒液囊]` (`MT41002`)、`[巨蟻大顎]` (`MT41003`)、`[蝙蝠尖牙]` (`MT31003`)。
   - **跨亞種分級掉落梯度**：同物種家族（如狼、沙漠狼、森林狼、頭狼）共用基礎掉落物，高階亞種追加稀有掉落（如 `[頭狼鬃毛]`、`[蟲后晶核]`），低階敵人調低或不產出稀有部位。
   - **命名複雜度控制**：依道具功能多寡與重要性決定，基礎通用素材極簡化，嚴禁高密度形容詞堆疊。

### 10.4 「委託 (Commission)」與「任務 (Quest)」嚴格界定、服務分離、信件信箱規格與城鎮職能閉環 (Commission vs Quest, Service, Mail & Town Loop)
1. **「委託 (Commission)」與「任務 (Quest)」核心本質嚴格區隔**：
   - **委託 (Commission)**：指劇情推進中或由玩家自行組隊承接進行，區分為「移動 (`move`)」與「執行 (`execution`)」階段的放置遊戲歷程。在背景推進、與五大標記池互動、產出代幣與素材，受不可變出發快照與戰術背包絕對鎖定保護。
   - **任務 (Quest)**：基於旗標微條件（Flags），由玩家主動或被動觸發後接受 NPC 給予的目標（包含主線章節、常設支線、成就），於對應世界/角色旗標滿足為真後完成並獲取相應成果與解鎖權限。
2. **「任務 (Quest)」與「服務 (Service)」嚴格解耦鐵律**：
   - **常設支線任務 (Repeatable Quest Lines)**：由 NPC 發布，完成給予 EXP、銀幣、聲望與道具獎勵，支援重複承接 (`isRepeatable: true`)，專司角色養成與歷練。
   - **設施常駐服務 (Facility Services)**：直接掛載於 NPC `services` 選單，純粹以資源進行即時兌換或加工，不產生經驗值與任務進度。
3. **城鎮四大職能 NPC 服務與導師配置**：
   - **醫護所—看護 (`NP5023`)**：支援步導師。常駐服務 `[調配體力恢復藥劑]`，消耗草藥/水草換取 `[體力恢復藥劑]`（使用後直接縮短委託結束後的休整冷卻時間 `restUntil`）。
   - **鍛造鋪—工頭 (`NP5022`)**：作業步導師。常駐服務 `[兌換鍛造圖紙]`，消耗大宗基礎材料換取各部位之 `[鍛造圖紙]` (`MT8*`)。
   - **鍛造鋪—佛卡 (`NP5005`)**：鍛造大師。常駐服務 `[圖紙裝備鍛造]`，**每次打造強制消耗「對應圖紙 x1 + 指定素材清單」**，鍛造圖紙定錨為消耗性素材 (`MATERIAL`)。
   - **訓練場—盲眼法師凱德拉 (`NP5008`)**：身兼沼人學者與元素魔法導師。常駐服務 `[提煉仙子結晶]`，消耗 `[仙子粉末]` (`MT51001`) 提煉為 `[仙子粉末結晶]` (`MT52001`) 或更進階之 `[精煉仙子結晶]` (`MT53001`)。
   - **公會酒館—老斥候 (`NP5021`)**：偵查步導師。發布魔物討伐懸賞常設支線，產出天賦解放媒介 `[仙子粉末]`。
   - **聖所—侍祭 (`NP5020`)**：應對步導師。傳授護衛與祈禱技藝。
4. **實體信件任務道具與電子郵件信箱聯動標準**：
   - **信件道具回歸任務道具 (`QUEST`)**：命名嚴格遵循「寄件人/實體 + 形式」（如 `[祈魯雅求救信]`、`[克門答的紙條]`、`[藥草師便箋]`、`[巴巴利邀請函]`、`[斯提爾密信]`、`[公會信函]`）。
   - **打開即拆閱機制**：背包中所有信件道具具備 `[打開]` 動作。打開時自動將信件內容寫入信箱系統（歸類為 `SYSTEM` 系統信件，永久保留不可刪除），並立起 `openedFlag`（交付收件人時觸發被拆閱之專屬分支台詞或隱藏選項）。
   - **信箱系統仿電子郵件結構**：
     - 四大標頭：主旨 (`subject`)、寄件人 (`sender`)、收件人 (`recipient`)、信件內容 (`content`)。
     - **夾帶道具上限**：**1 信嚴格限制最多夾帶 1 個道具**（若需夾帶多樣物品，一律封裝為單一道具箱子，由玩家領取後自行開箱）。

### 10.6 Muse MCP 玩法對齊、委託門檻、三軌戰利品契約與 Phase 驅動結算 (PT-01～PT-10)
1. **Muse 玩法與人類一致（先驗證、後寫入 + 動態 Affordances）**：
   - `game_advance_story` 嚴格遵循 **validate-before-write**：依序驗證前置章節完成、參數合法性（如 `choiceIndex`）、以及該章節之 `eventLock`（如 `TALK_NPC` 須角色 `currentFacilityId` 位於目標設施且曾與該 NPC 互動、`EQUIP_GEAR`、`EQUIP_SKILL`、`COMPLETE_STANDARD_MISSION`），任一條件未過即結構化回傳 `blockedBy: { code, reason, unlockAction }`，嚴禁先寫入完成狀態再報錯。
   - `game_advance_story` 必須回傳 `SEEDED_QUEST_ACTS` 之場景敘事封包（`title`、`summary`、`lines`、`choices`、`nextActionHint`）；`game_get_affordances` 依角色現況動態計算合法行動與被擋行動（含解鎖路徑）。
2. **委託引擎出發門檻與 Phase 驅動排程**：
   - 隊伍出發限制統一由委託引擎層（`src/domain/mission/`）檢驗當前委託之 `minMembers`、`maxMembers`、必要崗位覆蓋與就緒狀態，並由 `dispatchParty` 與 `GameRoom.handleDispatch` 共用，禁止繞過。
   - `MissionSession.maxTicks` 依委託 `phases` 的 `ticksCount` 總和計算（無委託資料時退回 8）。初始標記池與跨 phase 注入皆讀取對應 phase 的 `spawnMatrix`；`TickScheduler` 依委託類型與場上資源／殘骸／崗位派發 `work` 等行動，使 Step 4 作業與環境清理實際運作。
   - 敵方傷害讀取 `attackPower` 並依怪物資料生成；我方傷害納入衍生攻擊力與裝備／崗位修正。出發與結算 log 透過 `localization.ts` 與 `commission.title` 顯示名稱。
3. **建角衍生屬性上下限不變量**：
   - `calculateDerivedStats` 之 `meleeAtk`、`rangedAtk`、`magicAtk` 必須保證全種族 `min <= max`。
4. **委託完成收尾、獎勵發放與三軌戰利品分配契約**：
   - 委託進入 `completed` 或 `failed` 時，隊伍 `Party.status` 重設為 `recruiting`、清除已結束之 `commissionId` 並重置 `isReady = false`。
   - 委託 `completed` 時全員各自發放 `rewardSilver`、`rewardExp`（寫入 `character.exp`）與 `rewardReputation`。
   - `LootContract` 支援三種模式：`equal_split`（確定性輪詢均分）、`sorted_contribution`（依貢獻度排序挑選）、`leader_assign`（由隊長分配，未指定前暫存於 `CommissionReportData.pendingLeaderLoot` 並提供 `game_distribute_loot` 工具）。
     - **夾帶銀幣上限**：基礎上限嚴格鎖定為 **`10,000` 銀幣**。

### 10.7 純 AGENT 防線、事件鎖全查、邀請冷卻與結算邊界 (PT-14～PT-22)
1. **事件鎖全查與範本解析（PT-14）**：
   - 所有 `eventLock`（含 `EQUIP_GEAR`、`EQUIP_SKILL`、`TALK_NPC`、`SWITCH_TAB`、`COMPLETE_STANDARD_MISSION`）必須對應可實際執行的 MCP 工具與合法參數；`game_act` 必須支援 `equip_gear` 與 `equip_skill` 動作。
   - 回傳給 AGENT 的 `nextActionHint`、`blockedBy.reason` 與 `unlockAction` 嚴禁殘留未解析範本字串（如 `{{tab:menu}}`、`{{subtab:equip}}`、`{{item:WP01001}}`、`{{skill:...}}`、`{{npc:...}}`）。
2. **純種族無個體差（PT-17）**：
   - 同種族建角基礎屬性與衍生數值固定，不引入隨機個體差或性別數值差異。
3. **組隊同意與邀請冷卻防 DDoS（PT-18）**：
   - `game_form_party` 嚴禁未經同意直接將其他玩家角色拉入隊伍；主動申請入隊須經隊長審核，隊長邀請他人則須建立待確認邀請（由受邀方確認接受或拒絕）。
   - 邀請與申請操作必須設冷卻時間（防 DDoS／洗邀請騷擾），且受邀方於 `game_look` 可見待處理邀請。
4. **使用者不可信文字過濾（PT-19）**：
   - 角色名、聊天、論壇、隊伍提案等使用者可控文字皆視為不可信資料，寫入與輸出至其他 AGENT 上下文前必須強制執行：長度上限截斷、控制字元剝除、以及標記隔離（防 prompt injection）。
5. **同源分身偵測與限流（PT-20、PT-21）**：
   - 同一主人（`userId`）名下多 Muse token／分身角色禁止同隊刷獎勵（偵測同主人關聯並阻擋同隊）。
   - MCP 端點須具 rate limit 防護（節流過度高頻請求），回傳明確錯誤碼。
6. **升級接線、事件觸發確定性與分贓嚴格校驗（PT-15、PT-16、PT-22）**：
   - 角色獲得 `exp` 後必須自動檢定升級門檻並提升 `level`（不再永遠停留 `Lv1`）。
   - 突發事件保留機率引擎，並提供可重現的測試觸發路徑／門檻診斷資訊。
   - `game_distribute_loot` 嚴格驗證數量（正整數、不可超額、不可為負、不可重複分配），非法請求回傳 `isError: true` 與明確錯誤碼，禁止回傳 `success`。
5. **任務特殊裝備與消耗品規格**：
   - **`[形狀奇怪的刀]` (`WP02901`)**：單手劍（武士刀），裝備門檻極高（全屬性 99），低加成 (`baseValue: 10`)。
   - **`[沙漠行者護符]` (`AR11101`) & `[鴿子胸章]` (`AR13001`)**：高門檻、低/無加成飾品，持有或穿戴作為身份驗證。
   - **`[補給包]` (`CS91001`)**：必須裝備於隨身道具欄 (`pouchSlots`)，委託遭遇指定受困 NPC 時觸發扣除。
   - **佛卡支線道具鏈**：`[神祕白粉]` (`MT91001`) 以 `[蜂皇幼漿]` 向巴尼換取，查驗後扣除並交付大量 `[野獸精肉]`，由泰納烹調為 `[巨大漢堡排]` (`CS22001`，暫時提升 STR 之標準消耗品)。

### 10.5 大一統生物資料庫與三表門面規範 (Unified Creature Database & Facade Standard)
1. **生物資料庫實體介面 (`MasterCreature`)**：
   - 全戰場非玩家生物（友方隨行/護送者、敵方魔物、中立野獸）大一統收斂至 `src/data/creatures.ts`。
   - 核心屬性：`canonicalId`, `tokenId`, `name`, `allegiance ('ally' | 'neutral' | 'enemy')`, `race`, `element`, `level`, `baseHp`, `baseAg`, `speed`, `baseAtk`, `damageSpectrum`, `defenseSpectrum`, `skillProfiles: string[]`, `transitionRules`, `corpseHarvestTable`。
   - **技能輪廓欄位 (`skillProfiles`)**：在技能庫完成前，預先填入預計搭載之戰技方向代號（如 `sk_atk_bite`、`sk_flee_panic`），待技能庫完成後無縫綁定。
2. **三陣營分表門面 (3 Allegiance Facades)**：
   - `SEEDED_HOSTILES`：主動敵對魔物（首領、野獸、怪物）。
   - `SEEDED_ALLIES`：隨行寵物（獵犬、貓頭鷹）、護送委託目標（商隊馬車、採藥學徒）。
   - `SEEDED_NEUTRALS`：中立溫和動物（野兔、岩羊）、荒原中立旅人。
   - `SEEDED_CREATURES`：全域生物聚合清冊，提供 `findMasterCreature`。
3. **無痛相容中繼門面 (Backward-Compatible Facade)**：
   - `src/data/monsters.ts` 保留為外觀門面，透明 re-export `SEEDED_HOSTILES` 作為 `SEEDED_MONSTERS`，並將 `findMasterMonster` 橋接至 `findMasterCreature`，確保既有代碼與測試 100% 綠燈零中斷。

### 10.6 雙面實體模式與 2+4+1 變體規格 (Persona Separation Pattern & 2+4+1 Variant Standard)
1. **角色母檔概念 (Character Persona)**：
   - 任何具名角色（如希魯魯、佛卡、波波米勒）均具備唯一之 **4 碼基準編號**（如 `5001` 希魯魯、`5005` 佛卡、`1001` 波波米勒）。
   - 全域人際網絡、親緣與陣營羈絆以 4 碼基準編號為唯一錨點，天然跨層繼承。
2. **靜態主檔 2+4+1 編碼 (CHAR(7))**：
   - 前 2 碼為領域前綴（`NP` = 城鎮世界座標，`CH` = 戰鬥實體原型）。
   - 中間 4 碼為角色基準編號。
   - 末尾 1 碼為形態變體序號（`0` = 常駐預設態，`1` = 出征遠征戰鬥態，`2` = 劇情特殊負傷/休整態，`3~9` = 預留擴充）。
   - 嚴格禁止前綴無意義補零（例如由 `NP05001` 升級為標準 `NP50010` / 戰鬥原型 `CH50011`）。

### 10.7 NPC / 同伴委託固定既定狀態不變性 (Fixed State Expedition Invariant)
1. **純讀取預製配置 (Pre-Configured Immutable Snapshot)**：
   - 任何 NPC、隨行引導者或同伴（`isNpc: true` 或 `friendType: 'COMPANION'`）加入委託隊伍時，強制從靜態戰鬥原型主檔（`src/data/combatPrototypes.ts` 或 `src/data/friends.ts`）深拷貝載入固定屬性、初始等級、戰技與四微步配置。
2. **結算零污染與永不成長法則**：
   - 委託結束時，只有真實玩家角色（`isNpc: false`）會接收獎勵沉澱（EXP 增長、等級晉升、銀幣、聲望與裝備耐久折算）。
   - **NPC / 同伴成員在委託結束後，其狀態絕對不發生任何持久化改變**。不獲得 EXP、不升級、不消耗隨身道具或背包耐久。
   - 玩家無論在何時何地再次邀請該角色，該角色永遠以其既定配置 100% 原始重載。

### 10.8 跨陣營對稱視角、全體玩家立場投票與可交易圖紙市集閉環 (Symmetric Faction Entry, Stance Tally & Trade Loop)
1. **跨陣營對稱視角 (Symmetric Faction Perspectives)**：
   - 第二章起涉及「斯提爾王國遺產與復國暗流」之支線任務，絕非持有特定密鑰者獨佔。
   - 不同陣營玩家以相反由頭切入同一事件（斯提爾同盟接應 vs 王國公會查緝），經歷相同委託衝突。
2. **全體玩家立場共決未來主線 (Global Stance Tally)**：
   - 於事件終局提供對稱價值抉擇：
     - `RESTORATION`（偏向斯提爾重建，主張保存魔導火種）。
     - `KINGDOM`（偏向聖都王國監管，懷疑背叛淵源，主張收歸公會）。
   - 系統記錄全服實際投票統計（與角色先天陣營無關），匯聚為決定未來主線走向的聚合權重。
3. **雙軌獎勵與拍賣行閉環**：
   - 支線結尾提供 **軌道 A（技法傳承：技能）** 與 **軌道 B（器物圖紙：可交易鍛造圖紙 `MT81xxx`）** 互斥二選一。
   - 不需該技能或裝備者可選擇圖紙並於論壇 `[市集交易]` 售賣給其他玩家，形成經濟流動閉環。

### 10.9 經典 10 組常設支線任務清冊 (10 Canonical Side-Quest Matrix)
1. 《鍛藝突破！旱煙與鐵鎚的鳴響》（佛卡 x 克門答，雙持心得/震地碎擊 vs 殞鐵超重錘/雙子獵刃圖紙）
2. 《耳聽八方！荒原的暗影狩獵》（老斥候，巧手拆解/伏獸勁 vs 荒原護目鏡圖紙）
3. 《十萬火急！前哨站繃帶荒》（看護 x 泰納 x 貝加，草木辨識/戰地整備/除穢炎擊 vs 急救腰包圖紙）
4. 《揮汗如雨！打通坍塌的舊礦坑》（工頭，重裝步伐/應急修補/破殼重擊 vs 鉚釘護腰圖紙）
5. 《微光不滅！獻給迷途者的安魂曲》（侍祭 x 穆姆修女，鎮魂曲 vs 微光鈴鐺圖紙）
6. 《沙海暴食！奪回甘泉大作戰》&《林間鬼影！樹冠哨塔的狩狼令》（綠洲哈奇/貼身護衛/穿鱗刺 vs 綠洲防砂斗篷圖紙；庫爾特/刈草斬 vs 巡林護腕圖紙）
7. 《酒館殘席：蓋勒烏札的斷盾》（四人小隊，貫陣突擊/遊身掌 vs 騎士重盾圖紙）
8. 《藍舌的殘影：斥侯的信條》（老斥候 x 昆比 x 亞德菈，背刺/危機直覺 vs 刺客眼罩圖紙）
9. 《灰燼中的魔導齒輪：斯提爾流亡工匠》（工頭 x 佛卡 x 巴尼，破壞性工程 vs 斯提爾齒輪戒圖紙）
10. 《魔女的餘燼：寧根海姆的禁書殘頁》（凱德拉 x 穆姆修女 x 多多羅，懲戒之光/魔力節流 vs 怯魔法袍圖紙）

---

## 11. 全域名詞引用與一致性規範 (Global Noun Reference & Consistency Standards)

### 11.1 模板標籤語法 (Template Tag Syntax)
- **統一標籤標準**：全域文字（劇情台詞、NPC 對話、委託說明、提示訊息、事件鎖文本、WebMCP 導出）凡提及遊戲內實體名詞，一律採用雙大括號標籤：
  `{{<category>:<id>}}`
  範例：`{{npc:hiruru}}`、`{{town:ankala_city}}`、`{{facility:blacksmith}}`、`{{item:item_dawnstar_tears}}`、`{{skill:skill_slash}}`、`{{role:vanguard}}`、`{{mark:might}}`。
- **單純名稱代換原則 (Name-only Substitution)**：
  - 標籤僅負責代換為該實體於當前語系下的正規顯示名稱（Canonical Name）。
  - 禁止複雜屬性選擇器（如 `{{item:id.price}}`），保持模板純粹與解析高效。

### 11.2 開放分類註冊體系 (Open Category Registration)
名詞註冊表支援核心實體與系統名詞的開放登記：
1. `npc`：NPC 角色名稱（來自 `facilitiesAndNpcs.ts`）
2. `town` / `district` / `region`：城鎮、城區與大區名稱（來自 `regionsAndTowns.ts`）
3. `facility`：設施名稱（來自 `facilitiesAndNpcs.ts`）
4. `item`：道具與素材名稱（來自 `items.ts`）
5. `skill`：技能名稱（來自 `skills.ts`）
6. `monster`：生物與魔物名稱（來自 `creatures.ts` / `monsters.ts`）
7. `role`：四大崗位名稱（`vanguard`, `support`, `scout`, `work`）
8. `mark`：標記與標籤名稱（如 `might`, `grace`, `guile`, `faith`, `arcana`）
9. `attribute`：七大維度屬性（`STR`, `DEX`, `AGI`, `INT`, `VIT`, `SPR`, `LUK`）
10. `system_term`：系統術語與實體顯示對照（來自 `localization.ts`，邏輯層僅流動 ID，顯示名稱透過 `region.<mapId>.name`、`commissionType.<typeId>`、`town.<townId>.name` 對照取得）

### 11.3 解析生命週期與預編譯 (Precompilation & Resolution Lifecycle)
1. **載入期預編譯 (Load-time Precompilation)**：
   - 靜態資料層模組（`storyActs`、`commissions`、`facilitiesAndNpcs`、`eventLock`）在資料層載入時呼叫純領域編譯器完成一次性全量字串替換。
   - 呈現層 (Framework Tier) 與 WebMCP 感官層直接消費編譯後的靜態物件，維持零執行期重複運算開銷。
   - 當語系設定（中/英）切換時，觸發資料層重新預編譯以更新快取。
2. **動態運行期編譯支援 (Dynamic Runtime Fallback)**：
   - 伺服器動態事件、NPC 即時反應、或 WebMCP 感官生成之動態文字，可直接調用領域層編譯器完成即時解析。

### 11.4 容錯邊界與無死鏈防護 (Failure Modes & Integrity Invariants)
1. **非阻斷容錯回退**：
   - 若遇到未註冊之分類（unknown category）或查無此 ID（missing entity ID），編譯器**保留原始標籤不變**（保持 `{{category:id}}`），絕不拋出未捕捉異常導致系統中斷崩潰。
   - 編譯結果回傳中包含 `unresolvableTags: string[]` 清單，並在開發環境輸出警告日誌。
2. **禁止遞歸解析 (Anti-Recursion)**：
   - 名詞定義本身的名稱字串嚴禁包含 `{{...}}` 標籤，編譯器執行單趟（Single-pass）代換，徹底杜絕循環引用與堆疊溢位。
3. **CI / 靜態完整性檢查 (Static Integrity Lint)**：
   - 建立專屬單元測試 `nounReferenceIntegrity.test.ts`，掃描全部預編譯資料集中的 `unresolvableTags`，提供開發者於提交代碼時即時修正死鏈之驗證工具。


