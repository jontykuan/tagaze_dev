# MnB Architecture: TAGAZE Master System Topology & Dependency Graph
> 本架構拓撲基於 `STANDARDS.md`、`CONTEXT.md` 與 `AGENTS.md` 規範編寫，為引擎唯一的架構真理源。

---

## 1. 雙端口系統拓撲 (System Topology with Dual Ports)

```mermaid
flowchart TB
    subgraph Clients["雙軌客戶端層"]
        HumanWeb["Expo Web 客戶端\n(人類玩家/瀏覽器)"]
        AIAgents["AI 自主代理集群\n(Claude / Gemini / MCP Clients)"]
    end

    subgraph ServerNode["TAGAZE 伺服器核心 (Cloudflare Workers + Durable Objects)"]
        HttpPort["REST Worker Router (src/worker.ts)\n(/api/*, Static Assets /bbs)"]
        McpPort["MCP JSON-RPC 端口\n(/mcp, 19 工具)"]
        GameRoomDO["GameRoom DO + Cron\n(15 分鐘委託 tick / 投票)"]
        ChatHubDO["ChatHub DO\n(拍賣序列化 / 即時訊息)"]
        
        SnapshotGate["出發快照門禁\n(Immutable Departure Snapshot)"]
        TownService["無鎖城鎮服務\n(論壇/拍賣/換裝/整備)"]
        MissionService["非同步委託引擎\n(背景模擬推進)"]
    end

    subgraph DataTier["資料與持久化層"]
        DataSeeds["靜態種子資料 (src/data/)\n(唯一的靜態世界真理源)"]
        D1Store["Cloudflare D1 (d1Store.ts)\n(正式執行期資料庫; 舊 server.js 已移除)"]
    end

    HumanWeb --> HttpPort
    AIAgents --> McpPort
    
    HttpPort --> SnapshotGate
    McpPort --> SnapshotGate
    
    SnapshotGate --> TownService
    SnapshotGate --> MissionService
    
    TownService --> D1Store
    TownService --> ChatHubDO
    MissionService --> GameRoomDO
    GameRoomDO --> D1Store
    TownService --> DataSeeds
    MissionService --> DataSeeds
```

---

## 2. 三層架構與依賴方向性 (Three-Tier Boundaries & Invariant)

```mermaid
flowchart TD
    subgraph Tier1["1. 呈現層 (Presentation: src/mobile/)"]
        Screens["Screens & SubTabs\n(純 UI 渲染 / 事件分發)"]
        ClientStore["terminalStore & Slices\n(單向資料流狀態機)"]
    end

    subgraph Tier2["2. 領域層 (Domain: src/domain/)"]
        MissionEng["委託推進引擎 (src/domain/mission/)"]
        CombatEng["四相傷害運算 (src/domain/combat/)"]
        EquipEng["裝備與雙持管線 (src/domain/equipment/)"]
        StoryEng["劇本演繹引擎 (src/domain/story/)"]
    end

    subgraph Tier3["3. 資料層 (Data: src/data/)"]
        MasterSeeds["靜態種子定義 (items, skills, suites, etc.)"]
    end

    subgraph ServerInfra["伺服器與通訊 (src/server/)"]
        ServerRoutes["Fastify 路由與 MCP Gateway"]
    end

    Screens --> ClientStore
    ClientStore -.->|發送指令| ServerRoutes
    ServerRoutes --> MissionEng
    ServerRoutes --> EquipEng
    ServerRoutes --> StoryEng
    
    MissionEng --> CombatEng
    MissionEng --> MasterSeeds
    EquipEng --> MasterSeeds
    StoryEng --> MasterSeeds
    
    CombatEng --> MasterSeeds
```

- **單向依賴約束**：
  - `src/mobile/` -> `src/domain/`（唯讀領域型別與純函數）
  - `src/server/` -> `src/domain/`（驅動領域狀態機）
  - `src/domain/` -> `src/data/`（讀取靜態規格）
  - **嚴格禁令**：`src/domain/` 嚴禁引用 `src/server/`。

---

## 3. 委託執行拓撲、標記池與四動微步管線 (Commission & 4-Step Micro-Tick Pipeline)

```mermaid
flowchart TB
    subgraph PositionMatrix["四大崗位開放可用行動 (各開3類, 技能點亮)"]
        PosVan["vanguard (前鋒)
[aid, response, work]
(缺 scout, 援護隊友/抗線阻截/破障)"]
        PosGue["guerrilla (游擊)
[scout, response, work]
(缺 aid, 探暗奇襲/敏捷採掘)"]
        PosAid["aider (支援)
[aid, scout, work]
(缺 response, 救護驅散/機關解析/草藥收割)"]
        PosRea["rearguard (後衛)
[aid, scout, response]
(缺 work, 遠程壓制/視野/急救)"]
    end

    subgraph TokenPools["委託三大陣營與標記池 (技能主動宣告目標)"]
        PoolAlly["友方標記 (Ally): 隊友 / 受困者 / 護衛目標
(獨立 AG 與技能組, 可被 aid 救護, 承傷轉移來源)"]
        PoolNeut["中立標記 (Neutral): 機關陷阱 / 環境障礙
(Tick 結算觸發, 需專門技能 targetAllegiance 處置)"]
        PoolNeutCreature["中立生物 (Neutral Creature): 荒原野獸 / 旅人
(獨立 AG 與技能組, 速度排序, 轉敵方後擊破產出 might)"]
        PoolEnem["敵方標記 (Enemy): 魔物 / 討伐目標 (含先攻)
(受擊掛 countered, 隨機索敵/嘲諷轉向; 擊破留殘骸, 驅逐不留殘骸)"]
        PoolCarc["殘骸標記 (Carcass): 擊破遺留之魔物殘骸
(work 獨立掉落檢定剝取素材 -> 產出 labor)"]
        PoolRes["自然資源 (Resource): 露天礦石 / 野生藥草
(work 採掘收割 -> 產出 foison)"]
    end

    subgraph MicroTick["每個 Tick 嚴格四動微步時序 (個人獨立 AG 槽, Tick 結束統一恢復)"]
        Step1["1. aid (支援步)
治療/增益/護衛援護 -> 慈愛"]
        Step2["2. scout (勘查步)
揭開暗情報/卸除先攻 -> 警醒"]
        Step3["3. response (應對步)
阻截撲擊/格擋輸出 -> 忍耐/強勢
(命中敵怪掛載 countered 附件)"]
        Step4["4. work (作業步)
AG 競速採掘/障礙破拆/殘骸剝取 -> 豐饒/勞動
(無 countered 魔物撲擊慢速採集者, 應對者可阻截)"]
    end

    subgraph Settlements["六大奉獻標記結算與 Tick AG 回復"]
        Tokens["might / endur / mercy
aware / labor / foison
+ 個人 AG 依恢復率結算補充"]
    end

    PositionMatrix --> MicroTick
    TokenPools <--> MicroTick
    Step1 --> Step2 --> Step3 --> Step4
    Step4 --> Settlements
```

- **隊伍職責與崗位門禁**：
  - 陣型名額完全自由設定（1~8 人）。
  - `positionGovernance`：`captain_assigned`（隊長指派）與 `member_free`（自由調整）。
  - 空崗位 `none` 作為換崗中繼；只要任一成員為 `none`，出發門禁鎖定 `canDepart = false`。
  - `timed` 超時未完成配置直接解散；`auto_full` 全員合法指派完畢立即出發。
- **4 大標準崗位**：`vanguard` (前鋒), `guerrilla` (游擊), `aider` (輔助), `rearguard` (後衛)。
- **魔物殘骸與戰利品收割**：戰鬥擊敗魔物在原地留下殘骸標記（驅逐離場則無殘骸），於 `[作業]` 步由隊員執行獨立機率檢定收割戰利品，並產出【勞動】奉獻標記。
- **隨身消耗品**：角色預設 2 格隨身欄，於非選定輪次自動檢定門檻使用。

---

### 3.4 雙面實體分流與固定出征拓撲 (Persona Separation & Fixed Combat Proxy Topology)

```mermaid
flowchart TD
    subgraph Persona["角色母檔 (Character Persona - 4碼基準編號: 5001 希魯魯 / 1001 波波米勒)"]
        Relation["社會人際網 / 親屬羈絆 / 陣營歸屬"]
    end

    subgraph WorldAnchor["城鎮世界座標層 (NP + 4碼 + 1碼變體, CHAR(7))"]
        TownNpc["NP50010 (醫護所常駐服務)
NP10010 (酒館吧檯休整)"]
        Services["提供買賣 / 技能傳授 / VN 對話"]
    end

    subgraph CombatProxy["戰鬥實體原型層 (CH + 4碼 + 1碼變體, CHAR(7))"]
        CombatProto["CH50011 (戰地軍醫出征原型)
CH10010 (代打前鋒出征原型)"]
        FixedStats["固定屬性 / 預設技能 / 四微步條件矩陣"]
    end

    subgraph RuntimeExpedition["委託執行期實例 (Session 隔離)"]
        PartySlot["隊伍出征席位 (MissionMemberRuntime)"]
        EngineRun["UnifiedMissionEngine (4-Step Micro-Tick)"]
        NoDelta["結算無增量 (Zero EXP / Zero Mutation / 固定配置)"]
    end

    Persona --> TownNpc
    Persona --> CombatProto
    TownNpc --> Services
    CombatProto -- "深拷貝固定既定狀態" --> PartySlot
    PartySlot --> EngineRun
    EngineRun --> NoDelta
```

- **雙面實體正交性**：城鎮座標與戰鬥出征各由獨立主檔描述，但共享相同的 4 碼角色基準編號。
- **委託固定既定狀態**：戰鬥原型深拷貝進入出征 Session，委託中產生的一切傷害與消耗於結算時隔離銷毀，原型永久保持純淨。

---

## 4. 武器光譜、防具折算、雙持與技能行動值拓撲 (Weapon Spectrum & Skill Engine)

```mermaid
flowchart TD
    subgraph MasterItemDef["MasterItem 定義 (src/data/items.ts)"]
        BaseItem["baseValue (唯一基礎值)\ndamageSpectrum { S, B, P, M }\ndefenseSpectrum { D, MD }\nactionGaugeModifier (技能耗槽增減)"]
    end

    subgraph MasterSkillDef["大一統 MasterSkill 定義 (src/data/skills.ts)"]
        BaseSkill["id (Canonical ID: sk_*)\ntrainerNpcId (四大行動導師 NPC ID)\nallowedActions (四大行動步)\nequipmentProfiles (武器需求 Profile)\neffects (17大原子效果原語陣列)\ntokenContributions (六大貢獻度與環境標記)"]
    end

    subgraph DomainEquipment["裝備檢定與雙持管線 (src/domain/equipment/)"]
        SlotEngine["equipmentSlotEngine.ts\n(13 槽位: 主手 / 副手 / 雙手佔用互斥)"]
        DualWield["dualWieldPipeline.ts\n(雙持被動檢定 / DEX與STR平滑衰減 30%~75%/95%)"]
    end

    subgraph DomainCombat["戰鬥運算核心 (src/domain/combat/)"]
        SpectrumCalc["spectrumDamageCalculator.ts\n(四相 S/B/P/M 傷害折算 & 目標 DEF/MDEF 減免)"]
        DefenseResolver["spectrumDefenseResolver.ts\n(防具 D/MD 依比例折算為 DEF & MDEF)"]
        ExtModifiers["modifierAggregator.ts\n(外生兩段式乘加補正: 技能/被動/狀態)"]
    end

    subgraph DomainSkill["技能消耗與排程核心 (src/domain/skill/)"]
        SkillPipe["skillPipeline.ts\n(6 步檢定: 狀態/行動步/門檻/AG/MP/目標)"]
        AGConsumer["actionGaugeConsumer.ts\n(硬上限檢定 / 貪婪盡力執行 Greedy Execution)"]
        LoadModifier["負重階梯修飾 (<70%: 0%, 70~100%: +3%, >100%: +10%)"]
        MasteryMod["熟練度滿級 (100.00) 乘算 0.90 減免佔用"]
    end

    BaseItem --> SlotEngine
    BaseItem --> DualWield
    DualWield --> SpectrumCalc
    BaseItem --> DefenseResolver
    SpectrumCalc --> ExtModifiers
    
    BaseSkill --> SkillPipe
    SkillPipe --> AGConsumer
    LoadModifier --> AGConsumer
    MasteryMod --> AGConsumer
    BaseItem -.->|actionGaugeModifier| AGConsumer
```

### 4.1 核心模組職責
1. **`src/data/skills.ts`**：
   - 全大陸技能唯一靜態資料源，宣告 Canonical Skill ID (`sk_*`)、`trainerNpcId`（四大行動導師 NPC ID）、四大行動步匹配、武器 Profile 門檻、17 大原子效果原語陣列 (`effects: SkillEffectPrimitive[]`)、AG/MP 消耗基準與六大貢獻度標記產出。
   - **ID 引用鐵律**：模組間邏輯與資料比對一律使用 ID，嚴格杜絕中文字串比對。
2. **`src/domain/equipment/equipmentSlotEngine.ts`**：
   - 映射 13 大身體槽位，抽象為主手與副手。雙手武器裝備時自動卸下副手物品並在 UI 標記 `[佔用]`。
3. **`src/domain/equipment/dualWieldPipeline.ts`**：
   - 檢驗「雙持」與「武器大師」被動，依角色 DEX/STR 平滑計算副手武器 `baseValue` 衰減比率（30%~75%/95%）。特殊效果與光譜不受衰減影響。
4. **`src/domain/combat/spectrumDamageCalculator.ts`**：
   - 實作斬擊 (S)、鈍擊 (B: 內建25%破甲)、貫穿 (P: 穿透50%硬防+10%暴擊)、魔法 (M: 走 MDEF) 之公式計算與聚合。
5. **`src/domain/combat/spectrumDefenseResolver.ts`**：
   - 將防具（含副手盾牌）`baseValue` 依 D/MD 光譜折算為實際物理防禦與魔法防禦。
6. **`src/domain/skill/skillPipeline.ts`**：
   - 實作技能發動六步求值管線（異常限制 -> 行動步匹配 -> 門檻求值 -> AG 上限 -> MP 消耗 -> 合法目標）。
7. **`src/domain/skill/actionGaugeConsumer.ts`**：
   - 實作無透支硬上限檢定、負重階梯扣減、滿熟練 $\times 0.90$ 乘算與貪婪盡力執行。

---

## 5. 視覺小說劇本套組引擎拓撲 (Visual Novel Script Topology)

```mermaid
flowchart LR
    subgraph ScriptPackages["劇本套組資料庫 (src/data/suites/)"]
        SuitePrologue["Q00001_prologue.ts\n(序章完整劇本)"]
        SuiteOasis["Q00002_oasis.ts\n(綠洲主線劇本)"]
        Registry["suiteRegistry.ts\n(O(1) 反向索引)"]
    end

    subgraph ScriptEngine["視覺小說引擎 (src/domain/story/)"]
        VNEngine["vnStoryEngine.ts\n(nextLine, makeChoice, jumpScene)"]
        EventLocks["vnEventLockGateway.ts\n(TALK_NPC, VISIT_FACILITY, FORM_PARTY)"]
    end

    subgraph ClientUI["視圖渲染 (src/mobile/components/terminal/story/)"]
        Card["StoryDialogueCard.tsx\n(純 Presentation 渲染台詞與分支)"]
    end

    SuitePrologue --> Registry
    SuiteOasis --> Registry
    Registry --> VNEngine
    VNEngine --> EventLocks
    VNEngine --> Card
```

- 全域劇本套組以強型別 TypeScript 原生模組落盤於 `src/data/suites/`。
- 玩家劇情進度座標由三維元組維護：`(currentQuestCode, currentSceneTag, currentLineIndex)`。

---

## 6. 通訊安全與狀態權威拓撲 (Security & Authority Gateway)

```mermaid
flowchart TB
    subgraph ClientLayer["客戶端層 (Expo Web / Mobile)"]
        UI["UI 元件"]
        AbortReg["keyedAbortRegistry.ts\n(過期請求即時中斷)"]
    end

    subgraph AuthLayer["安全鑑權層 (src/server/utils/cryptoAuth.ts)"]
        ScryptHash["scryptSync\n(16-byte 鹽值密碼雜湊)"]
        HmacSign["HMAC-SHA256\n(時間戳簽名 Session Token)"]
        SaveGuard["save-character 資產異動審計\n(攔截未經認證的銀幣暴增)"]
    end

    subgraph GatewayLayer["伺服器網關 (src/server/engine/)"]
        CmdGateway["commandGateway.ts\n(序列號檢定 / 意圖解析)"]
        PermGate["agentPermissionGate.ts\n(RBAC 角色與工具權限檢驗)"]
        DeltaEmitter["deltaPatchEmitter.ts\n(差異補丁推送)"]
    end

    subgraph AuctionEscrowLayer["拍賣場防 Dupe 託管清算 (src/server/routes/forum.ts)"]
        PostCheck["上架檢驗背包持有\n(即刻扣除並鎖定物品)"]
        BidGuard["買家身分與錢包強校驗\n(拒絕自競標 / 拒絕幽靈出價)"]
        EscrowRefund["跨標單競標託管解凍\n(退還被超越之銀幣)"]
    end

    subgraph PersistenceLayer["原子持久化層 (src/server/db/fileDb.ts)"]
        TmpWrite["寫入 .tmp 暫存檔"]
        AtomicRename["fs.renameSync 原子覆蓋\n(徹底杜絕斷電與崩潰截斷)"]
    end

    UI --> AbortReg
    AbortReg -- "ClientCommand (帶 sequenceId / Token)" --> HmacSign
    HmacSign --> CmdGateway
    CmdGateway --> PermGate
    PermGate --> DeltaEmitter
    DeltaEmitter -- "DeltaPatch" --> UI

    UI -- "拍賣刊登 / 出價" --> PostCheck
    PostCheck --> BidGuard
    BidGuard --> EscrowRefund

    SaveGuard --> TmpWrite
    EscrowRefund --> TmpWrite
    TmpWrite --> AtomicRename
```

- **單調序列號 (`sequenceId`)**：杜絕網絡亂序重放。
- **Pessimistic UI**：客服端不樂觀覆寫狀態，嚴格依伺服器廣播之 DeltaPatch 刷新視圖。
- **密碼與 Session 簽名防偽**：密碼全面以 `scrypt` 雜湊，Session Token 掛載 HMAC-SHA256 簽署校驗。
- **原子落地保證**：全系統資料寫入先經 `.tmp` 暫存再以 `renameSync` 覆蓋，避免 0 位元組損毀。

---

## 7. 種族天賦引擎與終端呈現拓撲 (Racial Talent Engine & Terminal UI Topology)

```mermaid
flowchart TB
    subgraph DataTalents["種族天賦資料庫 (src/data/talents/)"]
        SeedsTalents["masterTalents.ts\n(六大種族專屬天賦樹: 四階仙子媒介 / 融合配方 / 互斥標籤)"]
    end

    subgraph DomainTalent["領域層天賦引擎 (src/domain/talent/)"]
        CapacityEngine["talentCapacityEngine.ts\n(白字 VIT+SPR 計算格數上限 / 固定佔 1 格)"]
        UnlockEngine["talentUnlockEvaluator.ts\n(歷練計數器檢驗 / 達標可解放判定)"]
        ToggleEngine["talentToggleManager.ts\n(天賦啟用管理: 槽位容量防溢 / 互斥檢查 / 綠字屬性折算)"]
        ConverterEngine["talentAttributeConverter.ts\n(純配點屬性轉化: 嚴格僅採計白字基數, 杜絕二階套娃)"]
        SynthesisEngine["talentSynthesisEngine.ts\n(融合濃縮 / 仙子寶石消耗 / 原料100%銷毀 / 不可逆融合)"]
        LiberatorEngine["talentLiberator.ts & talentFusionLiberator.ts\n(仙子粉末/結晶/寶石消耗與通行證解鎖)"]
    end

    subgraph PresentationTalent["呈現層 (src/mobile/components/terminal/talent/)"]
        TalentCard["TalentCard.tsx\n(名稱+效果 / 分隔線 / 解鎖條件與融合途徑 / 點選開關)"]
        SynthesisModal["TalentSynthesisDialog.tsx\n(可融合配方清單 / 仙子寶石需求 / 二次確認防護 [同意]|[返回])"]
    end

    DataTalents --> UnlockEngine
    DataTalents --> SynthesisEngine
    DataTalents --> ConverterEngine
    DataTalents --> CapacityEngine
    CapacityEngine --> ToggleEngine
    UnlockEngine --> ToggleEngine
    ConverterEngine --> ToggleEngine
    ToggleEngine --> TalentCard
    SynthesisEngine --> SynthesisModal
```

### 7.1 核心模組職責
1. **`src/data/talents/masterTalents.ts`**：
   - 全種族天賦唯一靜態資料源，宣告六大種族微顆粒天賦節點、互斥標籤（如 `exclusiveGroup: 'halfling_qianmian'`、`'highlander_mind_body'`、`'half_elf_body_element'`、`'beast_kin_spirit'`）、四階仙子媒介需求、純配點轉化係數與動物靈演進鏈。
2. **`src/domain/talent/talentCapacityEngine.ts`**：
   - 純函數求值器。嚴格僅以角色創角原始屬性與純經驗值自由加點之白字 `VIT` 與 `SPR` 計算天賦啟用格數上限，每個啟用天賦固定佔 1 格，通行證天賦（`降靈術`、`千面`、人類努力常駐）不佔槽。
3. **`src/domain/talent/talentUnlockEvaluator.ts`**：
   - 依角色累積之行為計數檢定可解放資格，嚴禁屬性自我循環解鎖。
4. **`src/domain/talent/talentAttributeConverter.ts`**：
   - 純配點屬性轉化核心求值器 (`calculateTalentAttributeBreakdown`)。嚴格僅以角色創角原始屬性與純經驗值自由加點 (`pureAllocatedAttributes`) 為基數，徹底杜絕二階套娃與循環轉化。
5. **`src/domain/talent/talentToggleManager.ts`**：
   - 維護角色當前啟用之天賦集合，執行天賦容量槽上限檢驗與互斥群組（`exclusiveGroup`）排他檢定，計算並導出綠字屬性。
6. **`src/domain/talent/talentSynthesisEngine.ts`**：
   - 檢定當前持有天賦是否滿足合成配方，消耗 `item_fairy_gem`（仙子寶石）執行原子銷毀與濃縮為 1 格之不可逆融合。
7. **`src/mobile/components/terminal/talent/`**：
   - 純展示與點選組件。就地渲染卡片上下半部，點選切換啟用／關閉，彈出二次防護對話框。

---

## 8. 雙軌通訊、槽位條件與同源論壇拓撲 (Dual-Track Comm & Forum Topology)

```mermaid
flowchart TB
    subgraph ClientViews["客戶端多視圖層 (src/mobile/)"]
        InGameUI["遊戲內終端機視圖\n(純文字 ANSI 介面)"]
        ForumModal["內嵌論壇分頁\n(ForumScreen.tsx)"]
        ForumStand["獨立瀏覽器論壇\n(/bbs, 寬版同構)"]
        SkillScreen["技能槽位條件配置\n(SkillScreen.tsx)"]
        EquipScreen["隨身槽位條件配置\n(EquipmentScreen.tsx)"]
    end

    subgraph DomainSlotMatrix["領域層槽位條件引擎 (src/domain/skill/)"]
        ThresholdEvaluator["thresholdEvaluator.ts\n(純 AND 條件矩陣求值 / 支援五大標記池指標)"]
        SlotPipeline["skillPipeline.ts\n(槽位 1~4 固定順序 / 四微步獨立啟用與條件檢驗)"]
        PouchEvaluator["pouchConditionEvaluator.ts\n(隨身 2 槽位條件檢定 / 非選定微步自動使用)"]
    end

    subgraph CommNetwork["雙軌通訊與原子結算網關 (src/server/)"]
        TownStream["/api/stream (SSE)\n(城鎮動態 / 論壇即時貼文)"]
        MissionStream["/api/commissions/:id/stream (SSE)\n(副本四大微步即時串流 / ?afterTick= 游標續傳)"]
        SettlementBridge["commissionSettlementBridge.ts\n(原子增量帳本 SettlementDelta: 印記/素材/貨幣)"]
        ArchiveGateway["accountArchiveGateway.ts\n(情報目擊即時解鎖: 寫入 unlockedArchiveIds)"]
    end

    subgraph DataWorld["資料層 (src/data/)"]
        MasterSeeds["items, skills, masterTalents\n(全大陸靜態真理源)"]
    end

    SkillScreen --> SlotPipeline
    EquipScreen --> PouchEvaluator
    SlotPipeline --> ThresholdEvaluator
    PouchEvaluator --> ThresholdEvaluator

    ForumModal --> MasterSeeds
    ForumStand --> MasterSeeds
    ForumModal --> ArchiveGateway
    ForumStand --> ArchiveGateway

    MissionStream --> SettlementBridge
    MissionStream --> ArchiveGateway
    SettlementBridge -->|純增量 Delta 寫入| ClientViews
```

### 8.1 核心模組職責
1. **`src/domain/skill/thresholdEvaluator.ts`**：
   - 升級為純 AND 條件矩陣求值器，支援自身、隊伍、五大標記池（敵對威脅、空白情報、環境狀態、殘骸資源、保護對象）共 12+ 種正統指標。
2. **`src/domain/skill/skillPipeline.ts`**：
   - 貫徹「Skill 槽位 1 -> 4」固定時序檢定，依支援的四大行動微步（支援、偵查、應對、作業）隔離微步啟用狀態與專屬條件。
3. **`src/domain/mission/commissionSettlementBridge.ts`**：
   - 負責委託結束時輸出純增量 `SettlementDelta`，以無鎖原子累加方式合併回角色本體，隨身消耗品未用完者歸還城鎮背包。
4. **`src/server/routes/archive.ts`**：
   - 提供帳號級情報解鎖資料庫查詢，受 `unlockedArchiveIds` 過濾，並提供行動值耗損、雙持衰減與四相光譜傷害之純公式試算。

### 8.2 雙端論壇拓撲與跨端單一簽入橋接 (Dual-End BBS & Cross-End SSO Handshake)

```mermaid
sequenceDiagram
    autonumber
    actor Player as 冒險者玩家
    participant GameUI as 遊戲端 (ForumScreen)
    participant ServerAuth as 伺服器認證路由 (/api/auth)
    participant WebBBS as 獨立網頁端 (/bbs)
    participant ForumAPI as 伺服器論壇路由 (/api/forum)

    Note over Player,GameUI: 情境 1: 遊戲端切換頁籤 (零摩擦自動認證)
    Player->>GameUI: 切換至 [論壇] 頁籤
    GameUI->>ForumAPI: GET /api/forum/boards (帶有 active authToken 與 characterId)
    ForumAPI-->>GameUI: 回傳看板與文章清單
    GameUI-->>Player: 原生終端介面渲染 (直接以當前角色發言/點讚/名片互動)

    Note over Player,WebBBS: 情境 2: 遊戲端外跳至網頁版 (SSO 一鍵登入，D1 SsoTicket 持久化)
    Player->>GameUI: 點擊 [在瀏覽器開啟完整看板]
    GameUI->>ServerAuth: POST /api/auth/sso-ticket (Header: Bearer Token, Body: { characterId })
    ServerAuth-->>GameUI: 寫入 D1 SsoTicket，簽發 5 分鐘單次票券 { ssoTicket: "sso_..." }
    GameUI->>WebBBS: 瀏覽器開啟新分頁 /bbs?sso_token=sso_...
    WebBBS->>ServerAuth: POST /api/auth/sso-consume { ssoTicket: "sso_..." }
    ServerAuth-->>WebBBS: 查詢並刪除 D1 SsoTicket，回傳 { token, user, character }
    WebBBS-->>Player: 自動登入並鎖定該角色，呈現寬版桌面排版

    Note over Player,WebBBS: 情境 3: 外部瀏覽器直連 (獨立憑證登入)
    Player->>WebBBS: 開啟網址 /bbs
    WebBBS-->>Player: 訪客唯讀模式
    Player->>WebBBS: 輸入帳密點擊 [登入]
    WebBBS->>ServerAuth: POST /api/auth/login
    ServerAuth-->>WebBBS: 登入成功，回傳角色清單
    WebBBS->>Player: 彈窗選擇發文出戰角色
```

- **REST 論壇寫入鑑權與身分邊界**：所有 REST 論壇寫入端點（發文、回帖、拍賣、按讚）強制要求 Bearer Token；主人權杖僅限於 `owners_chat` 看板發文且暱稱強制為「某某的主人」。
- **資料驅動邊界接縫**：
  - `Party.commissionId` -> `src/server/party/fit.ts`：建隊持久化目標委託 ID，適配度直接查詢 `SEEDED_COMMISSIONS`，不依賴自由文字目的地猜測。
  - `MasterFacility.legacyId` -> `src/server/mcp/executor.ts`：設施舊稱別名（如 `pigeon_hideout` -> `FC00111`）由 `src/data/facilitiesAndNpcs.ts` 宣告，MCP 執行器透過資料查表解析。

---

## 9. 多段敘事委託、隨機事件投票、殘骸掉落率與城鎮職能周轉拓撲 (Multi-Phase Narrative, Incident Voting & Town Loop Topology)

```mermaid
flowchart TB
    subgraph CommissionData["委託與魔物資料層 (src/data/)"]
        PhaseSched["commissions.ts: phaseSchedule\n(任意 move/execution 敘事序列, 首尾必為 move)"]
        MonsterDrop["monsters.ts: dropTable\n(MH/RO 式物種+部位機率掉落表, 亞種分級梯度)"]
    end

    subgraph MissionRuntime["委託執行與事件投票引擎 (src/domain/mission/)"]
        TransitionFilter["phaseTransitionFilter.ts\n(切換清場: 追擊者/保護對象/持久環境留存, 殘骸自然資源清場)"]
        IncidentVoter["incidentVoteResolver.ts\n(預設態度 + 推播限時投票 / 平票隊長 +100% 拍板 / 動態標記注入)"]
        CorpseDrop["corpseDropResolver.ts\n(counter 擊倒轉殘骸 -> work 步機率抽取 + 技能掉落率加成)"]
    end

    subgraph TownServices["設施常駐服務 (純資源轉換: src/domain/economy/)"]
        NurseService["看護 NP5023: 交付草藥/水草 -> 體力恢復藥劑 (縮短 restUntil)"]
        ForemanService["工頭 NP5022: 交付材料 -> 兌換鍛造圖紙 (MT8*)"]
        FocaService["佛卡 NP5005: 消耗鍛造圖紙 MT8* + 素材 MT* -> 特化裝備 (WP*/AR*)"]
        KaidraService["凱德拉 NP5008 (兼沼人學者): 仙子粉末 MT51001 -> 提煉結晶 (MT52001/MT53001)"]
    end

    subgraph RepeatableQuests["MH 風格常設支線任務 (換取 EXP/銀幣/聲望: src/data/questLines.ts)"]
        ScoutQuest["老斥候: 耳聽八方！荒原的暗影狩獵 (討伐懸賞給予仙子粉末)"]
        NurseQuest["看護: 病床爆滿！急救草藥大徵收"]
        ForemanQuest["工頭: 敲敲打打！硬殼與石材的考驗"]
        AcolyteQuest["侍祭: 微光搖曳！聖壇前的燭火守衛"]
        FocaQuest["佛卡x克門答: 百鍛突破！旱煙與鐵鎚的鳴響"]
        KaidraQuest["凱德拉: 狂暴共鳴！古祭壇的四大試煉"]
        OasisQuest["綠洲哈奇: 沙海暴食！奪回甘泉大作戰"]
        ForestQuest["城寨瑟琳: 林間鬼影！樹冠哨塔的狩狼令"]
    end

    subgraph MailSystem["信件道具與電子郵件系統 (src/data/mails.ts & src/mobile/)"]
        LetterItem["背包信件任務道具 (QT* / itemType: QUEST)\n(祈魯雅求救信 / 克門答的紙條 / 藥草師便箋)"]
        OpenAction["打開動作 (代表拆閱)"]
        UserMailRecord["寫入信箱 UserMailRecord (SYSTEM 系統信件永久保存)\n[主旨 / 寄件人 / 收件人 / 正文]\n[1信1道具(或箱子) + 10,000銀幣上限]"]
        OpenedFlag["立起 openedFlag (改變 NPC 對話分支 / 解鎖隱藏選項)"]
    end

    PhaseSched --> TransitionFilter
    TransitionFilter --> IncidentVoter
    MonsterDrop --> CorpseDrop
    CorpseDrop -->|產出通用素材與戰利| TownServices
    CorpseDrop -->|滿足任務需求| RepeatableQuests

    LetterItem --> OpenAction
    OpenAction --> UserMailRecord
    OpenAction --> OpenedFlag
```

### 9.1 核心模組職責
1. **`src/domain/character/character.ts`**：
   - 實作七維衍生公式（移除 VIT/SPR 裸身防禦、VIT 微幅降低 AG 上限、LUK 微幅加成雙攻、`castSpeedBonus` 折抵法術 AG 消耗），並以種族初始屬性值為 EXP 升級起算基準。
2. **`src/domain/mission/phaseTransitionFilter.ts` & `blankTransitionFilter.ts`**：
   - 階段切換時執行標記池清場，保留 `protectedTokens`、`isPursuing: true` 敵人、`persistAcrossPhases: true` 環境與穿透判定之空白標記，清除未採集資源與殘骸。
3. **`src/domain/mission/incidentVoteResolver.ts`**：
   - 處理階段切換或標記池提前清空時之隨機事件投票（整合出發前 `[積極/保守/跟隨]` 預設態度、限時推播投票、隊長加權與平票消解機制），依結果改寫後續階段或動態注入追擊者／具備獨立行動邏輯之友方保護對象／資源標記。
4. **`src/domain/mission/corpseDropResolver.ts`**：
   - 實作 MH/RO 式魔物殘骸掉落率抽取管線，支援作業技能提供掉落率加成，產出符合「物種/類別 + 部位/器官」之通用素材與亞種稀有素材。
5. **`src/domain/economy/craftingAndTurnInEngine.ts`**：
   - 驅動四大職能 NPC 之常駐服務：看護（減 CD 體力藥劑調配）、工頭（圖紙兌換）、佛卡（圖紙+素材強制消耗鍛造）與凱德拉（仙子粉末提煉結晶）。
6. **`src/domain/quest/letterMailBridge.ts` & `src/data/mails.ts`**：
   - 處理背包信件道具打開事件，將信件內容同步轉為 `SYSTEM` 級電子郵件（單一道具附件上限 + 10,000 銀幣上限），並立起 `openedFlag` 驅動主支線對話分歧。

---

## 10. 名詞解析與編譯管線拓撲 (Noun Compilation Pipeline Topology)

```mermaid
flowchart TD
    subgraph DataTierSources["1. 靜態原始定義層 (src/data/)"]
        RawFacilities["facilitiesAndNpcs.ts (NPC / 設施)"]
        RawRegions["regionsAndTowns.ts (城鎮 / 區域)"]
        RawItems["items.ts (道具 / 素材)"]
        RawSkills["skills.ts (戰技 / 魔法)"]
        RawCreatures["creatures.ts (生物 / 魔物)"]
        RawLoc["localization.ts (系統術語 / 標籤)"]
        
        RawTexts["原始待編譯文字\n(storyActs, commissions, eventLock)"]
    end

    subgraph DomainCompiler["2. 純領域編譯管線 (src/domain/text/)"]
        NounRegistry["nounRegistry.ts\n(聚合多來源名詞對照表: category + id + lang -> canonicalName)"]
        NounCompiler["nounCompiler.ts\n(純函數 compileNounTemplate / compileNounDataTree: 正則解析 + 單趟代換)"]
    end

    subgraph CompiledData["3. 預編譯成果快取 (src/data/)"]
        PrecompiledExports["匯出已編譯之資料結構\n(STORY_ACTS, COMMISSIONS, etc.)"]
    end

    subgraph Consumers["4. 上層消費端"]
        MobileUI["呈現層 (src/mobile/)\n(直接渲染純文字)"]
        WebMCP["WebMCP 感官層 (src/mobile/webmcp/)\n(contextExtractor 結構化導出)"]
        DynamicPrompts["運行期動態對話 / 事件提示\n(呼叫 nounCompiler 即時解析)"]
    end

    RawFacilities --> NounRegistry
    RawRegions --> NounRegistry
    RawItems --> NounRegistry
    RawSkills --> NounRegistry
    RawCreatures --> NounRegistry
    RawLoc --> NounRegistry

    NounRegistry --> NounCompiler
    RawTexts --> NounCompiler
    NounCompiler --> PrecompiledExports

    PrecompiledExports --> MobileUI
    PrecompiledExports --> WebMCP
    NounCompiler -.->|即時解析動態文本| DynamicPrompts
```

### 10.1 模組邊界與單向依賴鐵律
1. **`src/domain/text/nounRegistry.ts`**：
   - 定義 `NounRegistry` 抽象介面與工廠函數 `createNounRegistry()`。
   - 負責註冊 10 大類名詞，提供統一查找方法 `resolveNoun(category, id, lang)`。
2. **`src/domain/text/nounCompiler.ts`**：
   - 純函數，接受字串或遞歸遍歷資料物件，匹配 `\{\{([a-zA-Z0-9_]+):([a-zA-Z0-9_]+)\}\}`。
   - 嚴格單趟代換，不遞歸求值；若查無 ID 則保留原始標籤，將未知標籤記錄於 `unresolvableTags`。
3. **`src/data/nounDataAggregator.ts`**：
   - 資料層負責收集各靜態定義表（NPC、城鎮、道具等），建立全域 `NounRegistry` 實例，供載入期預編譯使用。
4. **依賴方向約束**：
   - `src/domain/text/` 為純領域工具，**嚴禁**反向依賴任何 `src/data/` 具體資料檔案。
   - `src/data/` 可引入 `src/domain/text/` 之編譯函數進行載入期資料預處理。

---

## 11. 雙軌資料模型拓撲與分散式主鍵架構 (Dual-Track Data Model & Distributed Snowflake Topology)

```mermaid
flowchart TB
    subgraph Track2["動態交易與線上實例層 (Track 2: BIGINT / VARCHAR(20) Snowflake)"]
        UserAcc["帳號實體 (US + 18碼)
[主鍵: account_id (BIGINT)]
登入鑑權 / 商城資產"]
        CharEnt["角色實體 (CH + 18碼)
[主鍵: character_id (BIGINT)]
[外鍵: account_id]
[槽位: slot_index 0..7]"]
        ItemInst["動態裝備/道具實例 (IT + 18碼)
[主鍵: item_instance_id (BIGINT)]
[外鍵: owner_character_id]
[外鍵: prototype_id]
詞條 / 強化 / 耐久"]
        MailInst["個人收件郵件實例 (UM + 18碼)
[主鍵: mail_instance_id (BIGINT)]
[外鍵: recipient_character_id]
已讀狀態 / 附件領取"]
        PartyInst["即時隊伍房間實例 (PT + 18碼)
[主鍵: party_instance_id (BIGINT)]
[外鍵: leader_character_id]
委託副本快照 / 即時房間"]
    end

    subgraph Track1["靜態世界元數據主檔層 (Track 1: CHAR(7) Master Data)"]
        ItemProto["物品原型 (WP/AR/CS/MT/QT + 5位)
單一 baseValue / 光譜結構 / 掉落模板"]
        SkillProto["技能原型 (SK + 5位)
四動微步 / 消耗 AG / 熟練度"]
        TalentProto["種族天賦 (TL + 5位)
六大種族 / 媒介階層 / 槽位"]
        WorldProto["世界地理與設施 (TW/FC/NP + 5位)
城鎮拓撲 / 設施功能 / 職能對話"]
        QuestProto["任務與委託原型 (QL/QA/CM/ML/IN + 5位)
劇情節點 / 委託日程 / 事件標記"]
        CreatureProto["生物與附件 (MO/CR/AT + 5位)
數值光譜 / 狀態效果 / 戰鬥模板"]
    end

    subgraph DBBoundary["分散式儲存與協議邊界 (Persistence & Protocol Boundary)"]
        DBSchema["關聯式資料庫引擎 (PostgreSQL / MySQL)
主鍵: BIGINT UNSIGNED (64-bit)
B-Tree 索引極速檢索"]
        APIProtocol["前端與 JSON 協議層 (VARCHAR(20))
避免 JavaScript 53-bit 浮點數精度截斷
全域格式: 2大寫字母 + 18位整數"]
    end

    UserAcc -->|1:N 外鍵關聯 (slot 0..7)| CharEnt
    CharEnt -->|1:N 持有裝備與背包| ItemInst
    CharEnt -->|1:N 個人信箱郵件| MailInst
    CharEnt -->|參與 / 創建| PartyInst

    ItemInst -.->|外鍵參考 prototype_id| ItemProto
    CharEnt -.->|學習與配賦| SkillProto
    CharEnt -.->|解鎖與啟用| TalentProto
    CharEnt -.->|定位所在城鎮設施| WorldProto
    PartyInst -.->|執行目標委託| QuestProto
    PartyInst -.->|遭遇魔物與事件| CreatureProto

    CharEnt --- DBSchema
    CharEnt --- APIProtocol
```

### 11.1 核心解耦與一致性鐵律
1. **帳號角色解耦 (Anti-Composite Key Rule)**：
   - 角色識別碼嚴格禁止使用 `USxxxxx_01` 複合格式，必須採用獨立的 64-bit 分散式 Snowflake ID。
   - 角色資料表以 `account_id: BIGINT NOT NULL` 為外鍵，搭配 `slot_index: SMALLINT (0..7)`（單帳號上限 8 個角色槽位）。
   - 帳號買賣、角色轉移、跨伺服器遷移僅需修改外鍵指標，徹底免除主鍵與外鍵連鎖更新之高風險遷移債。
2. **靜態原型與動態實例外鍵對齊 (Prototype vs Instance Reference)**：
   - 靜態主檔（Track 1: CHAR(7)）只讀常駐記憶體與字典快取。
   - 動態實例（Track 2: VARCHAR(20) / BIGINT）儲存個別玩家持有之差異化狀態（強化等級、詞條、耐久度），透過 `prototype_id` 外鍵回溯靜態配置。
3. **協議與跨語言精度防護 (JavaScript 53-bit Precision Guard)**：
   - 64-bit Snowflake ID 在資料庫儲存為 `BIGINT UNSIGNED`。
   - 在 REST/WebSocket/JSON 傳輸與前端 JavaScript/TypeScript 執行期，一律採用 `VARCHAR(20)` 字串格式（如 `CH178954909745700001`），完全杜絕 `Number.MAX_SAFE_INTEGER` (9,007,199,254,740,991) 溢位截斷問題。

### 11.2 系統同伴小隊邀請與生命週期拓撲 (Companion Instant-Accept & Lifecycle Topology)

```mermaid
sequenceDiagram
    autonumber
    actor Player as 玩家隊長
    participant Lobby as 組隊大廳 (PT 房間)
    participant Engine as 組隊與好友引擎 (src/domain/social/)
    participant Companion as 系統同伴種子 (CH000000000000000101~104)

    Player->>Lobby: 點擊 [邀請好友]
    Lobby->>Engine: 檢索好友清單 (含 [COMPANION] 標籤)
    Engine-->>Lobby: 回傳同伴名單 (波波米勒/安達姆/帕孚拉底/亞德菈)
    Player->>Lobby: 選取邀請同伴
    Lobby->>Engine: dispatch inviteFriend(characterId)
    alt 好友類型為 COMPANION 且狀態為 active
        Engine->>Companion: 讀取不可變種子資料
        Companion-->>Engine: 注入角色快照 (裝備/技能/屬性鎖死)
        Engine-->>Lobby: 0ms 秒同意加入房間 (跳過 WebSocket 等待)
        Player->>Lobby: 調整同伴崗位 (例如前鋒/游擊) 與微步順序
        Lobby->>Lobby: 產生出發快照並進入出征
    else 狀態為 on_journey (主線遠行中)
        Engine-->>Lobby: 攔截邀請：同伴遠行中，不可加入組隊委託
    end
```

---

## 12. NPC 社交牽絆與任務拓撲關聯圖譜 (NPC Social & Quest Topology)

全域劇本與任務之關聯結構基於圖譜遍歷演算法（Graph Traversal）建立，作為後續規劃新章節與委託之客觀量化標準。

```mermaid
graph TD
    subgraph Cluster1["聚類 1: 裝備商會與城郊生活圈"]
        Zomi["佐咪 (NP50090)"] ---|50 (SPOUSE)| Gagarai["加加萊 (NP50110)"]
        Gagarai ---|23 (KINSHIP)| Hiruru["希魯魯 (NP50010)"]
        Zomi ---|15 (FACILITY)| Foca["佛卡 (NP50050)"]
        Gagarai ---|15 (FACILITY)| Foca
        Zomi ---|8 (CARE)| Hiruru
    end

    subgraph Cluster2["聚類 2: 上城貴族與暗渠黑市圈"]
        Sanai["沙奈 (NP50100)"] ---|25 (SERVITUDE)| Germien["傑米恩 (NP50140)"]
        Comenta["柯門塔/克門答 (NP50120)"] ---|17 (AFFILIATION)| Quinby["昆比 (NP50150)"]
        Quinby -.->|項鍊竊案跨界衝突| Sanai
        Quinby -.->|項鍊拷問妒火| Germien
    end

    Foca ---|26 (RAID_PARTY / 鍛藝油淬)| Comenta

    subgraph Cluster3["聚類 3: 公會酒館與冒險同伴圈"]
        Totoro["多多羅 (NP50040)"] ---|16 (FACILITY)| Barney["巴尼 (NP50030)"]
        Bobo["波波米勒 (CH10010)"] ---|15 (PARTY)| Andam["安達姆 (CH10020)"]
        Bobo ---|15 (PARTY)| Pafuladi["帕孚拉底 (CH10030)"]
        Bobo ---|12 (PARTY)| Adela["亞德菈 (CH10040)"]
        Bobo ---|15 (PARTY)| Gailerwuzha["蓋勒烏札 (CH10050)"]
        Andam --- Pafuladi
        Andam --- Adela
        Andam --- Gailerwuzha
        Pafuladi --- Adela
        Pafuladi --- Gailerwuzha
        Adela --- Gailerwuzha
    end

    subgraph Cluster4["聚類 4: 聖所神職與醫護救治圈"]
        Hiruru ---|13 (FACILITY)| Beja["貝加 (NP50020)"]
        Mumu["穆姆 (NP50130)"] ---|9 (FACILITY)| Beja
        Foca ---|8 (FITNESS)| Beja
    end

    subgraph Cluster5["聚類 5: 導師引導與深處探索圈"]
        Lemei["樂美 (NP50060)"] ---|8 (MENTOR)| Kaidra["凱德拉 (NP50080)"]
        Kaidra -.->|深處密約| Barney
    end
```

### 12.1 量化關聯權重模型

1. **角色-角色關聯權重 (\(W_{CC}\))**：
   \[
   W_{CC}(A, B) = W_{\text{base}}(A, B) + 3 \times N_{\text{co\_act}}(A, B) + 5 \times N_{\text{co\_comm}}(A, B) + \sum \text{DialogueMentions}
   \]
   - \(W_{\text{base}}\)：血緣 (`KINSHIP`: 15)、配偶 (`SPOUSE`: 15)、主僕 (`SERVITUDE`: 14)、組織 (`AFFILIATION`: 14)、同伴小隊 (`COMPANION_PARTY`: 12)、設施同僚 (`FACILITY_PARTNER`: 10)。
   - \(N_{\text{co\_act}}\)：同幕劇本共同登場次數（每次 +3）。
   - \(N_{\text{co\_comm}}\)：委託隊伍共同出征次數（每次 +5）。
   - \(\text{DialogueMentions}\)：台詞中互相提及次數（每次 +1）。

2. **角色-任務關聯權重 (\(W_{CQ}\))**：
   \[
   W_{CQ}(C, Q) = 12 \times \mathbb{I}_{\text{required}} + 6 \times \mathbb{I}_{\text{title\_focus}} + 3 \times N_{\text{speaker\_nodes}} + \min(10, N_{\text{text\_mentions}})
   \]
   - \(\mathbb{I}_{\text{required}}\)：出征必備隨行成員（`storyInjection.requiredNpcIds`）= +12。
   - \(\mathbb{I}_{\text{title\_focus}}\)：任務標題聚焦角色全名 = +6。
   - \(N_{\text{speaker\_nodes}}\)：該角色發言節點數 = 每個節點 +3。
   - \(N_{\text{text\_mentions}}\)：描述或劇情文本直接提及次數 = 每次 +1（上限 10）。

### 12.2 新任務規劃指導原則

1. **黃金樞紐發起律 (Hub Anchor Heuristic)**：高難度或複合型城鎮委託，應優先以權重 >= 15 的樞紐角色對（加加萊+佐咪、沙奈+傑米恩、柯門塔+昆比）發起。
2. **邊緣節點活化律 (Peripheral Activation)**：低權重角色（老斥侯、工頭、看護）在新章節中應透過專屬調查或搜救委託，與冒險小隊同伴產生協同關聯。
3. **失蹤線索收斂律 (Gailerwuzha Invariant)**：蓋勒烏札（`CH10050`）與波波米勒等四人之小隊牽絆權重固定為 12~15，凡重大主線涉及昔日攻略組，四人必須在對話中體現其斷後牽絆。

---

## 13. 技能執行管線與條件矩陣拓撲 (Skill Pipeline & Evaluation Topology)

```mermaid
flowchart TD
    subgraph DataLayer["靜態資料 (src/data/)"]
        SkillsData["SEEDED_SKILLS (skills.ts)"]
    end

    subgraph DomainLayer["領域求值層 (src/domain/skill/)"]
        SlotSeq["slotSequenceEvaluator.ts\n(貪婪原則依序輪詢)"]
        ThreshEval["thresholdEvaluator.ts\n(自身/崗位/情境條件)"]
        PouchEval["pouchConditionEvaluator.ts\n(隨身道具檢定)"]
        CapacityEng["talentCapacityEngine.ts\n(天賦解放槽位算力)"]
    end

    subgraph MissionLayer["委託執行核心 (src/domain/mission/)"]
        UnifiedEngine["unifiedMissionEngine.ts\n(微步執行輪次)"]
        FallbackResolver["microStepFallbackResolver.ts\n(空過保底處理)"]
        DmgExecutor["skillDamageExecutor.ts\n(三維傷害與特攻結算)"]
    end

    SkillsData --> SlotSeq
    CapacityEng --> SlotSeq
    UnifiedEngine --> SlotSeq
    SlotSeq --> ThreshEval
    SlotSeq --> PouchEval
    SlotSeq --> DmgExecutor
    SlotSeq -.->|條件不足/AG不足| FallbackResolver
```

- **架構邊界不變量**：
  - `slotSequenceEvaluator` 為純無副作用函式，輸入不可變快照與槽位清單，輸出選定之可發動技能或 `undefined`。
  - 當所有裝備技能皆未滿足條件時，由 `microStepFallbackResolver` 執行空過（Idle / Skip），保證微步時鐘平穩推進。

---

## 14. 跨陣營對稱推進與立場聚合拓撲 (Symmetric Quests & World Stance Tally)

```mermaid
flowchart LR
    subgraph Data["資料層 (src/data/)"]
        QuestLines["questLines.ts (QL20108~QL20118)"]
        StoryActs["storyActs.ts (對稱對話節點)"]
        ForgeEngine["blueprintForgeEngine.ts (MT81xxx 圖紙)"]
    end

    subgraph Domain["領域層 (src/domain/quest/)"]
        SymmetricEval["evaluateSymmetricQuestEntry()\n(判斷陣營由頭切入)"]
        VoteEngine["recordPlayerStanceVote()\n(寫入角色旗標)"]
        TallyEngine["tallyWorldStance()\n(全體玩家立場聚合)"]
    end

    subgraph UIStore["呈現層 Store (src/mobile/store/)"]
        StorySlice["storySlice.ts\n(推進 Act 與觸發獎勵選擇)"]
    end

    QuestLines --> StoryActs
    StoryActs --> SymmetricEval
    StoryActs --> StorySlice
    StorySlice --> VoteEngine
    VoteEngine --> TallyEngine
    StorySlice -.->|選擇器物線| ForgeEngine
```

- **單向依賴鐵律**：
  - `worldStanceTallyEngine.ts` 為純演算法模組，僅接受投票陣列並產出聚合計量，不直接依賴資料庫或檔案系統。
  - 角色立場旗標格式嚴格定錨為 `flags.stance_<QuestId> = 'RESTORATION' | 'KINGDOM'`。

---

## 12. Muse MCP 敘事驗證、純 AGENT 防線與 Workers/DO 委託結算拓撲 (PT-01～PT-22)

```mermaid
flowchart LR
    subgraph MCP["MCP 入口 (src/server/mcp/executor.ts)"]
        RateGuard["rateLimiter\n(高頻請求節流)"]
        Sanitizer["textSanitizer\n(長度上限/控制字元/防注入)"]
        StoryTool["game_advance_story & game_act\n(先驗證後寫入 + equip_gear/skill + 範本解析)"]
        PartyTool["game_form_party / invite / respond\n(邀請制 + 冷卻 + 同主人分身偵測)"]
        AffordTool["game_get_affordances\n(動態合法行動 + blockedBy)"]
        LootTool["game_distribute_loot\n(嚴格數量校驗 + 禁止重複分配)"]
    end

    subgraph Domain["領域層 (src/domain/)"]
        StoryGate["storyPrerequisiteGuard\n(章節順序 / eventLock / 設施位置)"]
        MissionGate["missionThresholdGuard\n(minMembers / 崗位覆蓋 / 就緒)"]
        DerivedStats["calculateDerivedStats\n(min <= max 傷害不變量 / 無個體差)"]
        LevelUp["levelUpEvaluator\n(exp 累積自動升級)"]
        LootDist["lootDistributor\n(equal_split / sorted_contribution / leader_assign)"]
    end

    subgraph Runtime["執行與結算 (src/server/engine & do)"]
        Dispatch["missionDispatch.ts\n(phase spawnMatrix + maxTicks=sum(phases))"]
        Scheduler["tickScheduler.ts\n(work 行動派發 + attackPower)"]
        Room["GameRoom DO (gameRoom.ts)\n(跨 phase 注入 + 獎勵與升級 + Party 收尾)"]
    end

    RateGuard --> StoryTool
    RateGuard --> PartyTool
    Sanitizer --> PartyTool
    StoryTool --> StoryGate
    AffordTool --> StoryGate
    Dispatch --> MissionGate
    Dispatch --> Scheduler
    Scheduler --> Room
    Room --> LevelUp
    Room --> LootDist
    LootTool --> LootDist
```


