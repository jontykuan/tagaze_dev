# MnB Slices: Production Release Hardening Pipeline

本文件將生產上線前之架構硬化、認證安全、接縫防護與風控機制，拆解為獨立、垂直且具備確定性 Gherkin 驗收標準的極簡切片（每個切片生產程式碼限制 <= 20 LOC）。

---

## 切片總覽 (Slice Overview)

- **Slice 01**: 客戶端 Token 刷新單飛互斥鎖 (Client Single-Flight Refresh Mutex)
- **Slice 02**: 領域投影快照與實體窄化 (Domain Projections & Snapshot Seam)
- **Slice 03**: 論壇儲存庫深層介面與抽象接縫 (Unified Forum Repository Seam)
- **Slice 04**: 認證 Token 15 秒旋轉寬限期求值器 (Token Rotation Grace Period Evaluator)
- **Slice 05**: 論壇發文身分 Claims 強制提取器 (Forum Identity Claims Extractor)
- **Slice 06**: 論壇 UGC 零 Emoji 驗證閘門 (UGC Zero-Emoji Validation Gate)
- **Slice 07**: Alpha 刪檔動態資料表白名單清冊 (Alpha Dynamic Tables Wipe Registry)

---

### Slice 01: 客戶端 Token 刷新單飛互斥鎖 (Client Single-Flight Refresh Mutex)
- **目標檔案**: `src/mobile/utils/singleFlightMutex.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 封裝並發 Promise 排隊鎖。當多個並發 API 收到 401 時，僅發起單次 Refresh 呼叫，其餘請求排隊等待解析，徹底消除弱網下的時間性競爭。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Client Single-Flight Refresh Mutex
    Scenario: Multiple concurrent callers share a single refresh execution
      Given a single-flight mutex instance
      And an async refresh task that takes 50ms to resolve token "T_NEW"
      When 5 concurrent callers invoke mutex.execute() simultaneously
      Then the underlying refresh task is called exactly once
      And all 5 callers resolve with token "T_NEW"
  ```

---

### Slice 02: 領域投影快照與實體窄化 (Domain Projections & Snapshot Seam)
- **目標檔案**: `src/domain/types/projections.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 定義戰鬥出征專用的窄化投影介面 `CombatantSnapshot` 與劇本座標 `VnStoryCoordinates`，切斷胖實體對領域計算核心的污染。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Domain Entity Projections
    Scenario: Extract minimal combatant snapshot from wide stored character
      Given a wide StoredCharacter entity with wallet, bbs signatures, and stats
      When projecting to CombatantSnapshot via toCombatantSnapshot()
      Then the resulting snapshot contains only id, hp, sp, stats, and equippedSkills
      And wallet, bbsSignature, and customTitle are strictly excluded
  ```

---

### Slice 03: 論壇儲存庫深層介面與抽象接縫 (Unified Forum Repository Seam)
- **目標檔案**: `src/server/db/interfaces/IForumRepository.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 定義精簡之論壇儲存庫介面，隔離 Controller 與底層資料庫（fileDb / PostgreSQL），使呼叫端僅依賴抽象介面。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Forum Repository Interface Contract
    Scenario: Query posts through repository abstraction
      Given an implementation of IForumRepository
      When calling getBoardPosts("announcements", { limit: 10 })
      Then it returns an array of PostSummary objects
      And the caller does not expose database-specific query builders
  ```

---

### Slice 04: 認證 Token 15 秒旋轉寬限期求值器 (Token Rotation Grace Period Evaluator)
- **目標檔案**: `src/server/auth/rotationEvaluator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純邏輯求值函式。根據傳入的舊 Token 使用時間戳記、現行時間與設定之寬限時間窗（15 秒），判定為「有效換發」、「寬限期內重複利用」或「超過寬限之重放攻擊」。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Token Rotation Grace Period
    Scenario: Reuse within 15 seconds returns GRACE_REUSE
      Given a rotated token with rotatedAt timestamp 10000ms
      When evaluated at current timestamp 18000ms (diff = 8000ms <= 15000ms)
      Then the evaluation result is "GRACE_REUSE"
    Scenario: Reuse after 15 seconds triggers REPLAY_ATTACK
      Given a rotated token with rotatedAt timestamp 10000ms
      When evaluated at current timestamp 26000ms (diff = 16000ms > 15000ms)
      Then the evaluation result is "REPLAY_ATTACK"
  ```

---

### Slice 05: 論壇發文身分 Claims 強制提取器 (Forum Identity Claims Extractor)
- **目標檔案**: `src/server/auth/forumClaimsBinding.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 徹底剝除從 Request Body 讀取發文者身分的邏輯。自已驗證之 Request Session 提取 `activeCharacterCode` 與 `playerName`，若未綁定或角色無效則拋出拒絕。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Forum Identity Claims Extraction
    Scenario: Extract verified author from authenticated session
      Given an authenticated request context with activeCharacterCode "CH00001" and name "Vanguard"
      And a request body attempting to forge authorId as "CH09999"
      When extracting forum author identity via extractForumAuthor(request)
      Then the extracted authorId is deterministically "CH00001"
      And the forged body value is completely ignored
  ```

---

### Slice 06: 論壇 UGC 零 Emoji 驗證閘門 (UGC Zero-Emoji Validation Gate)
- **目標檔案**: `src/server/auth/zeroEmojiGate.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 在 API 入口檢查標題與內文字串，若含有任何 Unicode Emoji 或圖形符號，拒絕寫入並回傳標準錯誤。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Zero-Emoji Input Gate
    Scenario: Clean ANSI text passes gate
      Given text "[NOTICE] Server maintenance scheduled"
      When validated by validateZeroEmoji(text)
      Then the result is true
    Scenario: Unicode emoji is rejected
      Given text "Hello world with smiley \uD83D\uDE00"
      When validated by validateZeroEmoji(text)
      Then the result is false
  ```

---

### Slice 07: Alpha 刪檔動態資料表白名單清冊 (Alpha Dynamic Tables Wipe Registry)
- **目標檔案**: `src/server/db/wipeWhiteList.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 定義動態可清空資料表與靜態受保護資料表的權威清單，清空執行器僅能操作白名單內的動態表，杜絕誤刪靜態種子資料。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Wipe White-List Verification
    Scenario: Dynamic tables are eligible for wipe while static tables are guarded
      Given the wipe registry
      When checking eligibility for "character_progress" and "users"
      Then isWipeableTable("character_progress") is true
      And isWipeableTable("quests") is false
      And isWipeableTable("monsters") is false
  ```

---

## 支線篇章擴充切片 (Sidequest Expansion Slices: Slices 08 ~ 14)

### Slice 08: 短篇草藥重複繳納與獎勵求值器 (Teyna Herb Repeatable Reward Evaluator)
- **目標檔案**: `src/domain/quest/teynaHerbReward.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數求值器。依據重複次數判定首次高獎勵（+1200銀幣、+300EXP、+20聲望、特製蜂蜜餡餅）或後續常規獎勵（+300銀幣、+80EXP、+5聲望、常規藥水）。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Teyna Herb Repeatable Reward
    Scenario: First handin yields high reward and pie
      Given repeatCount is 0
      When evaluateTeynaHerbReward(0)
      Then silver is 1200, exp is 300, rep is 20, and itemId is "item_teyna_honey_pie"
    Scenario: Subsequent handin yields reduced reward
      Given repeatCount is 1
      When evaluateTeynaHerbReward(1)
      Then silver is 300, exp is 80, rep is 5, and itemId is "item_potion_hp_small"
  ```

---

### Slice 09: 昆比審問斗篷線索求值器 (Quinby Cloak Clue Evaluator)
- **目標檔案**: `src/domain/quest/quinbyCloakClue.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數求值器。判定玩家提示之斗篷顏色，綠色為正確（1.0倍全額），紫色/灰色為錯誤（0.7倍扣減懲罰）。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Quinby Cloak Clue Evaluation
    Scenario: Green cloak clue is correct
      When evaluateQuinbyCloakClue("green")
      Then isCorrect is true and rewardMultiplier is 1.0
    Scenario: Purple or gray cloak clue is incorrect
      When evaluateQuinbyCloakClue("purple")
      Then isCorrect is false and rewardMultiplier is 0.7
  ```

---

### Slice 10: 傑米恩單挑決鬥結算器 (Germien Duel Settlement Evaluator)
- **目標檔案**: `src/domain/quest/germienDuelSettlement.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數結算器。單挑無論勝負均推進至沙奈現身（`act_10101_13a`），戰敗時銀幣與經驗扣減 50%。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Germien Duel Settlement
    Scenario: Player victory grants full silver
      When evaluateGermienDuelResult(true, 1000, 500)
      Then silverReward is 1000 and nextActId is "act_10101_13a"
    Scenario: Player defeat grants half silver without blocking progression
      When evaluateGermienDuelResult(false, 1000, 500)
      Then silverReward is 500 and nextActId is "act_10101_13a"
  ```

---

### Slice 11: 沙奈專屬技能標記轉換器 (Sanai Skills Token Transformer)
- **目標檔案**: `src/domain/skills/sanaiSkillTransformer.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 執行沙奈【超級有錢人】戰技標記效果：純函數自陣列中移除最多 2 個敵對標記與最多 2 個環境標記。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Sanai Super Rich Token Effect
    Scenario: Removes up to 2 hostile tokens and 2 environment tokens
      Given 3 monster tokens and 3 environment tokens
      When applySuperRichTokenRemoval(monsters, environments)
      Then remaining monsters count is 1 and remaining environments count is 1
  ```

---

### Slice 12: 晨星淚的花伴生採集掉落求值器 (Dawnstar Flower Drop Evaluator)
- **目標檔案**: `src/domain/mission/dawnstarFlowerDrop.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數判定採集晨星淚時的伴生花朵產出率。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Dawnstar Flower Byproduct Drop
    Scenario: Harvest roll determines byproduct flower count
      Given harvested tears count is 3 and rolls [0.1, 0.4, 0.2] with threshold 0.3
      When evaluateDawnstarFlowerDrop(3, rng)
      Then flowerCount is 2
  ```

---

### Slice 13: 實體編碼驗證與雙軌綁定清冊 (Sidequest Entity Code Binding Registry)
- **目標檔案**: `src/domain/types/sidequestEntityBinding.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純對照表與雙軌映射函式，提供 Q/A/C/I/S 前綴編碼與純整數 ID 的精確轉換。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Sidequest Entity Code Registry
    Scenario: Resolve numeric code from entity string key
      When resolveSidequestNumericId("quest_side_teyna")
      Then it returns 10106 with prefix "Q"
      When resolveSidequestNumericId("comm_side_guard_escort")
      Then it returns 40302 with prefix "C"
  ```

---

### Slice 14: 三大支線靜態主資料與 TOML 腳本裝配 (Data Tier Master Catalog & Script Binding)
- **目標檔案**: 靜態資料層 (`items.ts`, `skills.ts`, `commissions.ts`, `questLines.ts`, `storyActs.ts`, `Q10106.toml`, `Q10107.toml`, `Q10101.toml`)
- **職責**: 裝配短篇、中篇與長篇 Phase 2 全部劇情場景、對話文本與委託目錄。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Sidequest Master Data Assembly
    Scenario: Seeded data contains all 3 sidequest suites and acts
      When reading master catalogs
      Then Q10106, Q10107, and Q10101 Phase 2 acts are defined with zero emoji
      And all numeric IDs strictly conform to the 5-digit registry standard
  ```

---

## 語義合法性閘門與 Agent 視窗投影切片 (Slices 15 ~ 19)

- **Slice 15**: 作用域隔離指令語法解析器 (Scoped Action Syntax Parser)
- **Slice 16**: 語義合法性純斷言閘門 (Semantic Affordance Invariant Gate)
- **Slice 17**: 壓縮感官視窗 5-Block 樣板組裝器 (5-Block Compressed Viewport Formatter)
- **Slice 18**: Agent 私人記憶筆記本儲存庫 (Agent Scratchpad Memory Store)
- **Slice 19**: 動作閘門隨路附帶視窗中介層 (Action Gate Middleware with Auto-Healing Viewport)

---

### Slice 15: 作用域隔離指令語法解析器 (Scoped Action Syntax Parser)
- **目標檔案**: `src/domain/affordance/scopedActionParser.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純字串解析函式。將傳入之純文字動作（如 `tab:party`、`choose:1`、`npc:foca:talk`、`forum:board:announcements`）解析為具備嚴格型別之 `ParsedScopedAction` 物件；非法或未授權命名空間回傳 null。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Scoped Action Syntax Parser
    Scenario: Successfully parse valid scoped action string
      When parsing raw action "choose:2"
      Then parsed namespace is "choose" and target is "2"
      When parsing raw action "facility:blacksmith"
      Then parsed namespace is "facility" and target is "blacksmith"
    Scenario: Reject malformed action string
      When parsing invalid action "malicious_hack_drop_table"
      Then the parsed result is null
  ```

---

### Slice 16: 語義合法性純斷言閘門 (Semantic Affordance Invariant Gate)
- **目標檔案**: `src/domain/affordance/actionPermissionGate.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純邏輯比對函式。傳入目標 `actionKey` 與當前計算得出之 `allowedActionKeys` 白名單陣列，若在集合中回傳 `{ allowed: true }`，不在集合中回傳 `{ allowed: false, code: "ACTION_NOT_AFFORDED" }`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Semantic Affordance Invariant Gate
    Scenario: Action present in whitelist is permitted
      Given allowed action keys ["tab:story", "choose:1", "npc:foca:talk"]
      When validating action "choose:1"
      Then the result allowed is true
    Scenario: Action absent from whitelist is rejected
      Given allowed action keys ["tab:story", "choose:1"]
      When validating action "choose:5"
      Then the result allowed is false with code "ACTION_NOT_AFFORDED"
  ```

---

### Slice 17: 壓縮感官視窗 5-Block 樣板組裝器 (5-Block Compressed Viewport Formatter)
- **目標檔案**: `src/domain/viewport/viewportFormatter.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純文字樣板格式化函式。將結構化之 `ViewportData`（狀態、位置、對話卡、IRC 緩衝區、可用動作）組裝成緊湊、零 Emoji、無全域資料庫物件之 ANSI 純文字字串。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: 5-Block Compressed Viewport Formatter
    Scenario: Formats clean 5-block text viewport without internal DB leaks
      Given ViewportData with status, location, dialogue, irc, and actions
      When formatted via formatCompressedViewport(data)
      Then the output contains "[STATUS]", "[LOCATION & VIEW]", "[DIALOGUE]", "[RECENT IRC]", "[ACTIONS]"
      And internal database entity IDs and hidden flags are completely absent
  ```

---

### Slice 18: Agent 私人記憶筆記本儲存庫 (Agent Scratchpad Memory Store)
- **目標檔案**: `src/server/agent/agentScratchpad.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 封裝 Agent 專屬之純文字記憶體緩衝區（字典映射 `characterId -> string`）。寫入時自動截斷至 16,384 字元 (16KB) 上限，讀取時回傳完整純文字筆記。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Agent Scratchpad Memory Store
    Scenario: Read and write isolated agent notes with size cap
      Given a scratchpad store
      When writing note "Target: Find Foca at forge." for character "hero_1"
      Then reading note for "hero_1" returns "Target: Find Foca at forge."
      And reading note for "hero_2" returns empty string
    Scenario: Excess length is clamped to 16KB
      When writing 20000 characters to scratchpad
      Then the stored text length is exactly 16384
  ```

---

### Slice 19: 動作閘門隨路附帶視窗中介層 (Action Gate Middleware with Auto-Healing Viewport)
- **目標檔案**: `src/server/routes/actionGateMiddleware.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: Express/Fastify 動作驗證中介函式。攔截請求之動作鍵，若通過閘門則調用 `next()`；若被駁回，立即回傳 HTTP 403 並在回應中注入當前最新的 `compressedViewport` 供客戶端/Agent 自我矯正。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Action Gate Middleware with Fresh Viewport
    Scenario: Rejection automatically attaches fresh viewport
      Given a request with un-afforded action "steal_necklace"
      And a mock viewport provider returning "[STATUS] Hero Lv.1 ..."
      When handled by actionGateMiddleware
      Then response status is 403 with error "ACTION_NOT_AFFORDED"
      And response payload contains fresh viewport text
  ```

---

## 角色身份、好友社交、名片快照與三元信箱切片 (Slices 20 ~ 25)

- **Slice 20**: 角色防枚舉 Hash ID 生成器與暱稱唯一性檢查 (Character Hash ID Generator & Nickname Collision Validator)
- **Slice 21**: 聲望階段式好友容量水庫計算機 (Reputation Friendship Capacity Calculator)
- **Slice 22**: 雙向好友邀請狀態機與原子斷開 (Friendship FSM & Mutual Disconnection)
- **Slice 23**: 角色名片與不可變戰力快照序列化器 (Character Business Card & Combat Snapshot)
- **Slice 24**: 三元信箱分類與 FIFO 淘汰全鎖退件引擎 (Tri-Partition Mailbox & FIFO Eviction Engine)
- **Slice 25**: 劇情委託離線好友快照深拷貝注入器 (Offline Companion Snapshot Deep Cloner)

---

### Slice 20: 角色防枚舉 Hash ID 生成器與暱稱唯一性檢查 (Character Hash ID Generator & Nickname Collision Validator)
- **目標檔案**: `src/domain/social/characterIdGenerator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純演算法函式。以角色所屬帳號 (`userId`) 與創建時間戳 (`createdAt`) 為輸入，經雜湊計算生成純 6 碼小寫英數混合 Base36 唯一類雜湊碼（容量達 36^6 = 2,176,782,336 個，無前綴）；並提供 `isNicknameAvailable(targetName, activeNicknames)` 驗證函式，阻斷同名角色建立。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Character Hash ID & Unique Nickname Validation
    Scenario: Generate deterministic 6-char lowercase alphanumeric ID from account and timestamp
      When generating a character public ID with userId "usr_123" and createdAt 1711000000000
      Then the ID length is exactly 6
      And matches regex "^[0-9a-z]{6}$"
      And identical inputs yield identical hash ID
    Scenario: Reject duplicate nickname
      Given active nicknames ["艾爾文", "泰納"]
      When checking availability for "艾爾文"
      Then the availability is false
      When checking availability for "新英雄"
      Then the availability is true
  ```

---

### Slice 21: 聲望階段式好友容量水庫計算機 (Reputation Friendship Capacity Calculator)
- **目標檔案**: `src/domain/social/friendCapacityEvaluator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純數值運算函式。以 `Math.min(100, 10 + Math.floor(peakReputation / 20) * 3)` 運算容量上限；並依當前好友數斷言是否允許新增好友。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Reputation-Driven Friendship Capacity
    Scenario: Baseline capacity with zero reputation
      When calculating capacity for peak reputation 0
      Then maximum friend capacity is 10
    Scenario: Scaled capacity with progression and cap
      When calculating capacity for peak reputation 40
      Then maximum friend capacity is 16
      When calculating capacity for peak reputation 1000
      Then maximum friend capacity is 100
    Scenario: Headroom check permits or rejects addition
      Given peak reputation 20 with capacity 13
      When evaluating headroom for current friends count 12
      Then addition is permitted
      When evaluating headroom for current friends count 13
      Then addition is rejected
  ```

---

### Slice 22: 雙向好友邀請狀態機與原子斷開 (Friendship FSM & Mutual Disconnection)
- **目標檔案**: `src/domain/social/friendshipEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純資料轉移函式。管理 `pending_acceptance` 與 `accepted` 狀態；發起方在待確認狀態禁止刪除；單方執行刪除時，回傳同時抹除雙向好友節點之雙方名冊陣列。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Friendship FSM & Mutual Disconnection
    Scenario: Pending invite cannot be deleted by sender
      Given character A has pending invite to character B
      When A attempts to delete B from friends list
      Then the operation is rejected with "PENDING_INVITE_LOCKED"
    Scenario: Unilateral deletion causes mutual disconnection
      Given character A and B are mutual accepted friends
      When A removes B
      Then A friends list does not contain B
      And B friends list does not contain A
  ```

---

### Slice 23: 角色名片與不可變戰力快照序列化器 (Character Business Card & Combat Snapshot)
- **目標檔案**: `src/domain/social/characterCardSnapshot.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純物件組裝函式。由角色提取名片（名稱、等級、Hash ID、稱號、個性簽名）；組裝組隊委託應徵卡（名片 + 應徵崗位）；並將戰鬥三圍、裝備與已裝備技能序列化為不可變唯讀深拷貝快照。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Character Business Card & Combat Snapshot
    Scenario: Create read-only card with custom signature
      Given a character with name "艾爾文", level 5, hashId "TAG-8K2M9P"
      When serializing card with bio "聖都先鋒守護者" and title "破風者"
      Then card contains all basic attributes, title and bio
    Scenario: Assemble party application with card and target position
      Given a serialized character card
      When assembling application for position "vanguard"
      Then application payload embeds the card and position is "vanguard"
    Scenario: Freeze combat snapshot with equipped skills and stats
      Given a character with equipped skills ["skill_slash"] and HP 120
      When freezing snapshot
      Then snapshot contains immutable clone of stats and skills
      And modifying original character does not alter frozen snapshot
  ```

---

### Slice 24: 三元信箱分類與 FIFO 淘汰全鎖退件引擎 (Tri-Partition Mailbox & FIFO Eviction Engine)
- **目標檔案**: `src/domain/social/mailboxEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純集合管理函式。信箱三元分類（`friends`、`strangers`、`important`）；滿 50 封時自動依 FIFO 淘汰最舊之未上鎖已讀信件；若全數信件上鎖或為重要信件，回傳 `{ bounced: true }` 觸發退件。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Tri-Partition Mailbox with FIFO Eviction
    Scenario: Deliver mail to correct partition
      When receiving mail from verified friend
      Then mail is stored in "friends" box
      When receiving system story mail
      Then mail is stored in "important" box and is marked non-deletable
    Scenario: FIFO evicts oldest unlocked read mail on overflow
      Given a mailbox with 50 mails and incoming new mail
      When oldest mail is read and unlocked
      Then oldest mail is evicted and new mail is appended
    Scenario: Bounce mail when all 50 mails are non-evictable
      Given a mailbox with 50 mails all locked or important
      When delivering incoming mail
      Then delivery is bounced with error "MAILBOX_FULL_NON_EVICTABLE"
  ```

---

### Slice 25: 劇情委託離線好友快照深拷貝注入器 (Offline Companion Snapshot Deep Cloner)
- **目標檔案**: `src/domain/social/companionSnapshotInjector.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純實體深拷貝函式。將好友名片快照轉化為劇情委託出征成員，綁定隊長決策指針，徹底斷開外部引用，保證出征期間零狀態滲透。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Offline Companion Snapshot Deep Cloner
    Scenario: Deep clone friend snapshot into locked commission companion
      Given a frozen snapshot of friend "TAG-8K2M9P"
      When injected into commission party led by "char_leader"
      Then companion is marked as offline friend with leader decision binding
      And mutating companion stats during combat does not affect source snapshot
  ```

---

### Slice 26: 領域單調遞增請求序號與過期回應拋棄器 (Monotonic Request Sequence Stale Drop Evaluator)
- **目標檔案**: `src/domain/protocol/sequenceEvaluator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數序號校驗器。比對傳入之 `responseReqSeq` 與內部已處理最高序號 `latestSeq`；若 `responseReqSeq > latestSeq` 則判定為有效更新並推進序號，否則判定為 Stale 予以拋棄。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Monotonic Sequence Stale Drop Evaluator
    Scenario: Reject stale response from out-of-order execution
      Given latest processed sequence is 5
      When evaluating response with sequence 4
      Then evaluation returns { isStale: true, nextSeq: 5 }
    Scenario: Accept fresher response and advance sequence
      Given latest processed sequence is 5
      When evaluating response with sequence 6
      Then evaluation returns { isStale: false, nextSeq: 6 }
  ```

---

### Slice 27: 客戶端端點級 Keyed AbortController 生命週期管理器 (Keyed AbortController Lifecycle Registry)
- **目標檔案**: `src/mobile/utils/keyedAbortRegistry.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 客戶端非同步中斷註冊表。針對同一業務鍵註冊新 controller 時，自動 abort 前次在途 controller，完成時安全清除自身引用。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Keyed AbortController Lifecycle Registry
    Scenario: Abort previous in-flight request when new request starts on same key
      Given a keyed abort registry
      And an active controller registered under "sync_character"
      When registering a new controller under "sync_character"
      Then the previous controller signal is aborted
      And the new controller becomes active
    Scenario: Different keys operate independently
      Given an active controller under "sync_character"
      When registering a new controller under "fetch_chat"
      Then "sync_character" controller is not aborted
  ```

---

### Slice 28: 靜態強型別裝備詞條與倍率聚合器 (Static Affix & Modifier Aggregator)
- **目標檔案**: `src/domain/combat/affixRegistry.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 遍歷實體之靜態詞條陣列，累算基礎固定加成、加算增傷百分比與邊際減傷乘數，完全杜絕字串解析與動態代碼執行。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Static Affix Modifier Aggregator
    Scenario: Aggregate flat attack and additive percentage modifiers
      Given affixes with FLAT_ATTACK: 20 and INC_PHYSICAL_DMG: 0.15
      When aggregated with base weapon attack 100
      Then resulting modified attack is (100 + 20) * (1 + 0.15) = 138
    Scenario: Extract multiple damage reduction affixes for multiplicative stacking
      Given defense affixes with REDUCE_DMG: 0.10 and REDUCE_DMG: 0.20
      When extracting reduction rates
      Then resulting rates are [0.10, 0.20]
  ```

---

### Slice 29: 純數值分層傷害結算引擎 (Pure Numerical Mitigation Pipeline)
- **目標檔案**: `src/domain/combat/mitigationPipeline.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 六階純數值減傷結算：先扣有效護甲（保底 1 點）-> 平滑抗性除算 -> -% 減傷邊際乘算，返回確定性最終受傷數值與被吸收數值。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Pure Numerical Mitigation Pipeline
    Scenario: Fixed armor reduction with 1-damage floor
      Given raw skill attack 50 and target armor 80
      When resolving flat armor mitigation
      Then damage after armor is clamped to 1
    Scenario: Full pipeline with armor, resistance, and multiplicative reduction
      Given raw attack 200, target armor 50, resistance 100, and reduction rates [0.2]
      When resolving full mitigation pipeline
      Then damage after armor is 150
      And damage after resistance is 150 * (100 / 200) = 75
      And final damage is 75 * (1 - 0.2) = 60
  ```

---

### Slice 30: 傷害結算隊伍標記轉化器 (Combat Settlement to Mark Transformer)
- **目標檔案**: `src/domain/combat/combatMarkTransformer.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數映射。依據戰鬥中先鋒承傷量轉化為 `endurance`、治療量轉化為 `mercy`、擊破傷害轉化為 `might` 標記字典，注入隊伍池。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Combat Settlement to Mark Transformer
    Scenario: Vanguard tank absorbs heavy hit
      Given actor is vanguard and absorbed damage is 150
      When transforming to settlement marks
      Then it emits mark { type: "endurance", count: 3 }
    Scenario: Healer restores ally from critical health
      Given actor is healer and restored HP is 80
      When transforming to settlement marks
      Then it emits mark { type: "mercy", count: 2 }
  ```

---

### Slice 31: 伺服端原子 Delta Command 路由與 Patch 發布器 (Atomic Delta Command Gateway & Patch Emitter)
- **目標檔案**: `src/server/engine/deltaPatchEmitter.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 接收 `ClientCommand`，執行純領域轉移，僅返回受變更屬性之原子 Delta 補丁與 `reqSeq`，禁止全量實體反射。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Atomic Delta Command Gateway
    Scenario: Equip item command returns inventory and equipped delta
      Given valid CMD_EQUIP_ITEM for slot "chest" with itemId "itm_iron_armor"
      When executed through delta command gateway with reqSeq 12
      Then it returns success with reqSeq 12
      And patch contains only updated equippedItems and remaining inventory
      And full character snapshot is not returned
  ```

---

### Slice 32: 階段與崗位 2 合法行動約束驗證器 (Tactics Legality Validator)
- **目標檔案**: `src/domain/mission/tacticsValidator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數驗證器。輸入階段（`move` / `execution`）、崗位（`vanguard` / `guerrilla` / `aider` / `rearguard`）與欲採取的行動（`support` / `scout` / `counter` / `work`），判定是否符合對稱 2 合法行動邊界。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Tactics Legality Validator
    Scenario: Allow valid action for position in phase
      When validating "move" phase for "vanguard" performing "scout"
      Then validation returns { isValid: true }
    Scenario: Reject forbidden action for position in phase
      When validating "move" phase for "vanguard" performing "work"
      Then validation returns { isValid: false, reason: "FORBIDDEN_ACTION_FOR_POSITION" }
  ```

---

### Slice 33: 行動值衍生技能槽位消耗器 (Action Gauge Consumer)
- **目標檔案**: `src/domain/mission/actionGaugeConsumer.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數運算器。依技能清單與指派行動標籤比對，依槽位順序扣減 `actionGauge`，返回發動技能清單；若無匹配標籤則回傳空清單（發呆）。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Action Gauge Consumer
    Scenario: Execute skills sequentially until gauge exhausted
      Given actionGauge capacity 100
      And skills with costs [40, 50, 40] matching assigned action "counter"
      When consuming action gauge
      Then it executes first 2 skills with remaining gauge 10
      And 3rd skill is not executed
    Scenario: Mark idle when no skill matches assigned action
      Given skills with only "support" tag and assigned action is "counter"
      When consuming action gauge
      Then it returns empty executed list (idle)
  ```

---

### Slice 34: 應對步速度降序排程與仇恨目標回退器 (Combat Turn Order & Targeting Evaluator)
- **目標檔案**: `src/domain/mission/combatTurnOrderEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數排序與目標選定器。依 `speed` 降序排列可動實體，並在敵方無指定目標時依 `vanguard > rearguard > guerrilla > aider` 回退選定目標，同時為被作用敵方標記 `isTargeted: true`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Combat Turn Order and Fallback Targeting
    Scenario: Sort acting entities by speed descending
      Given entities with speeds [120, 150, 90]
      When resolving combat turn order
      Then order sequence is [150, 120, 90]
    Scenario: Enemy selects default target by priority
      Given available party members with roles ["rearguard", "support"]
      When enemy selects default target without taunt
      Then target role is "rearguard"
  ```

---

### Slice 35: 未牽制敵對單位作業干擾阻斷檢驗器 (Work Interference Validator)
- **目標檔案**: `src/domain/mission/workInterferenceValidator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數檢驗器。檢驗標記池中存活敵對單位；若存在任一未標記 `isTargeted: true` 的存活敵人，回傳 `isInterfered: true` 阻斷資源轉化，否則放行。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Work Interference Validator
    Scenario: Block work conversion when living untargeted enemy exists
      Given enemies [{ isAlive: true, isTargeted: false }, { isAlive: true, isTargeted: true }]
      When evaluating work interference
      Then evaluation returns { isInterfered: true }
    Scenario: Allow work conversion when all living enemies are targeted
      Given enemies [{ isAlive: true, isTargeted: true }, { isAlive: false, isTargeted: false }]
      When evaluating work interference
      Then evaluation returns { isInterfered: false }
  ```

---

### Slice 36: 死亡單位遺骸戰利品轉化檢驗器 (Corpse Harvest Converter)
- **目標檔案**: `src/domain/mission/corpseHarvestConverter.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數轉換器。檢驗隊員是否具備 `corpse_harvest` 專屬技能；有者放行屍體戰利品轉化，無者阻斷且道具掉落為 0。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Corpse Harvest Converter
    Scenario: Allow corpse loot conversion when party has butcher skill
      Given party member skills contain "skill_butcher" with tag "corpse_harvest"
      When evaluating corpse harvest for defeated monster
      Then it returns { canHarvest: true, lootAllowed: true }
    Scenario: Disallow corpse loot when no member has harvest skill
      Given party member skills without "corpse_harvest" tag
      When evaluating corpse harvest
      Then it returns { canHarvest: false, lootAllowed: false }
  ```

---

### Slice 37: 全隊 6 類貢獻聚合與合約嚴格階梯評級器 (Contribution Strict Tier Evaluator)
- **目標檔案**: `src/domain/mission/contributionEvaluator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數評級器。加總全隊 `might`, `endur`, `mercy`, `aware`, `labor`, `foison`，對標合約階梯門檻，嚴格判定最高全數達標之評級（S/A/B/C/Fail）。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Contribution Strict Tier Evaluator
    Scenario: Qualify for S tier when all S thresholds are met
      Given contract tiers with S: { might: 10, aware: 5 }, A: { might: 6 }
      And team contributions { might: 12, aware: 6 }
      When evaluating contract tier
      Then evaluated tier is "S"
    Scenario: Demote to next tier when one threshold fails
      Given contract tiers with S: { might: 10, aware: 5 }, A: { might: 6, aware: 2 }
      And team contributions { might: 12, aware: 4 }
      When evaluating contract tier
      Then evaluated tier is "A"
  ```

---

### Slice 38: 劇情委託與序章對白前鋒崗位對齊 (Story Prologue & Commission Position Alignment)
- **目標檔案**: `src/domain/story/engine.ts`, `src/assets/data/story_prologue.json`, `src/data/storyActs.ts`, `src/server/db/seeds/storyActs.ts`, `src/data/scripts/quests/Q10101.toml`, `docs/spec/rpg_tutorial_and_demo_spec.md`
- **程式碼預算**: <= 20 LOC (對白與資料欄位修復)
- **職責**: 清除劇情對白中殘留之「中鋒位」，全面對齊為「前鋒位」（玩家）與「輔助位」（希魯魯），回憶對白中鋒更正為游擊。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Story Commission Position Alignment
    Scenario: Story engine act 6 guides player to vanguard position
      Given story acts loaded in engine
      When inspecting node "node_06_1" of "act_06"
      Then dialogue text contains "前鋒位" and "輔助位"
      And dialogue text does not contain "中鋒位"
    Scenario: Story prologue json step 9 instructs vanguard
      Given story prologue step 9
      When inspecting step 9 text
      Then text contains "前鋒" and "輔助位"
      And text does not contain "中鋒"
  ```

---

### Slice 39: 教學日誌與 BBS 導引文章術語對齊 (Tutorial Mission Logs & BBS Alignment)
- **目標檔案**: `src/domain/tutorial/tutorial.ts`, `src/domain/environment/localAdapter.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 新手引導日誌移除「探勘」等虛構職位，對齊 4 崗位（游擊、前鋒）與 micro-tick 4 步驟（`[偵查]`、`[應對]`、`[作業]`）；BBS 指南對齊 4 崗位。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Tutorial Mission Logs Alignment
    Scenario: Guide mission logs reflect 4 positions and micro-tick actions
      Given initial tutorial guide mission
      When advancing guide mission tick 1 and 2
      Then tick 1 log mentions "游擊崗位" and "[偵查]"
      And tick 2 log mentions "前鋒崗位" and "[應對]"
      And none of the logs contain "探勘崗位"
  ```

---

### Slice 40: 後端資料庫種子與排程器中鋒徹底淨化 (Seeds and Scheduler Center Deprecation)
- **目標檔案**: `src/server/db/seeds/commissions.ts`, `src/server/db/seeds/friends.ts`, `src/server/engine/tickScheduler.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 委託種子清除 `midfielder: 0`；好友種子 `preferredPositions` 中 `center` 轉換為合法 4 崗位；排程器映射 dps 至 `guerrilla`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Seeds and Scheduler Center Deprecation
    Scenario: Commission locked positions quota has no midfielder
      Given seeded commissions list
      When inspecting lockedPositionsQuota for "comm_01", "comm_04", "comm_06"
      Then lockedPositionsQuota keys do not contain "midfielder" or "center"
    Scenario: Friend preferred positions contains only 4 valid positions
      Given seeded friends list
      When inspecting all friends preferredPositions
      Then no friend contains "center" in preferredPositions
  ```

---

### Slice 41: 前端 UI 呈現層 4 崗位與 4 大行動標籤對齊 (Mobile UI Position & Action Alignment)
- **目標檔案**: `src/mobile/components/terminal/party/PartyLobbyStage.tsx`, `PartyBoardSection.tsx`, `BoundSubTab.tsx`
- **程式碼預算**: <= 20 LOC
- **職責**: UI 常數清單徹底移除 `center`/`midfielder`；`ALL_ACTION_TYPES` 更新為 `['支援', '偵查', '應對', '作業']`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Mobile UI Position & Action Alignment
    Scenario: Party lobby stage positions and actions are strictly canonical
      Given PartyLobbyStage component constants
      When reading ALL_POSITIONS and ALL_ACTION_TYPES
      Then ALL_POSITIONS does not include "center" or "midfielder"
      And ALL_ACTION_TYPES contains "支援", "偵查", "應對", "作業"
  ```

---

### Slice 42: 資料層單一真理源收斂與種子重複項刪除 (Data Tier Consolidation & Seed Deduplication)
- **目標檔案**: `src/server/db/seeds/` (刪除靜態檔案), `scripts/clear_test_data.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 刪除 `src/server/db/seeds/` 中與 `src/data/` 重複之靜態種子檔案；更新 `scripts/clear_test_data.ts` 與測試匯入，將引用導向 `src/data/`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Data Tier Single Source of Truth
    Scenario: All seed references resolve to src/data
      Given project directory tree
      When checking src/server/db/seeds
      Then static duplicates do not exist in src/server/db/seeds
      And src/server/db/gameData.ts successfully re-exports all data from src/data
  ```

---

### Slice 43: 領域層向內依賴約束與跨層匯入切斷 (Domain Layer Pure Inward Dependency)
- **目標檔案**: `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/story/storyDialogueEngine.ts`, `src/domain/world/npcAffordanceEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 將領域核心引擎中引用 `../../server/db/gameData` 的宣告改為引用 `../../data`，斷開 Domain 對 Server 層的架構反向依賴。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Domain Pure Inward Dependency
    Scenario: Domain engines have zero imports from server layer
      Given unifiedMissionEngine, storyDialogueEngine, and npcAffordanceEngine
      When inspecting import statements
      Then no import path contains "server/db"
      And all domain tests pass
  ```

---

### Slice 44: 淘汰舊版組隊驗證器並整併至戰術驗證器 (Tactics Validator Consolidation)
- **目標檔案**: `src/domain/mission/tacticsValidator.ts`, `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/party/partyValidationEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 在 `tacticsValidator.ts` 擴充全隊出擊資格評估函式；在 `unifiedMissionEngine.ts` 移除對 `PartyValidationEngine` 的依賴，標記並淘汰 `PartyValidationEngine`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Tactics Validator Party Departure Evaluation
    Scenario: Validate party departure using modern tactical action rules
      Given a party with valid 2-phase tactical actions for 4 positions
      When evaluating departure eligibility
      Then canDepart evaluates to true
      And members with invalid tactical actions are flagged
  ```

---

### Slice 45: 前端組隊大廳移除舊驗證器與清理硬編碼字串 (Party Lobby Stage Modernization)
- **目標檔案**: `src/mobile/components/terminal/party/PartyLobbyStage.tsx`
- **程式碼預算**: <= 20 LOC
- **職責**: 將 `PartyLobbyStage.tsx` 改用 `tacticsValidator`；清除 `'緊急緊急！希魯魯大救援！'` 等硬編碼 fallback 委託名稱與角色字串，嚴格遵守 Rule 2.4。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Party Lobby Stage Modernization
    Scenario: Party lobby stage uses tacticsValidator and has no hardcoded fallback title
      Given PartyLobbyStage component
      When inspecting imports and JSX
      Then PartyValidationEngine is not imported
      And no hardcoded commission titles or position dictionaries are defined
  ```

---

### Slice 46: 道具與裝備結構化型別定義 (MasterItem Structured Schema Definition)
- **目標檔案**: `src/data/items.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 擴充 `MasterItem` 介面，納入 `baseAtk`, `baseMAtk`, `baseDef`, `baseMDef`, `attributeModifiers` (7維), `advancedModifiers`, `specialEffects`, `requirements` 與 12 類 `weaponType`。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: MasterItem Structured Schema
    Scenario: Define weapon with structured atk and 7-attribute requirements
      Given a weapon item definition with baseAtk 25 and STR requirement 14
      When inspecting item properties
      Then baseAtk is 25
      And requirements.attributes.STR is 14
      And weaponType is "one_handed_sword"
  ```

---

### Slice 47: 裝備 7 維屬性與等級門檻驗證器 (Equipment Requirements Validator)
- **目標檔案**: `src/domain/item/equipmentValidator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 實作純函數 `canEquipItem(character, item)`，驗證角色 7 維屬性與等級是否滿足裝備 requirements，無崗位限制。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Equipment Requirements Validation
    Scenario: Character meets attribute requirement
      Given a character with STR 16 and level 5
      And an item requiring STR 14 and level 3
      When evaluating canEquipItem(character, item)
      Then evaluation returns isValid true
    Scenario: Character fails level requirement
      Given a character with level 4
      And an item requiring level 5
      When evaluating canEquipItem(character, item)
      Then evaluation returns isValid false with reason "LEVEL_TOO_LOW"
  ```

---

### Slice 48: 隨身戰術槽位與箭矢配額管理器 (Tactical Pouch & Arrow Manager)
- **目標檔案**: `src/domain/item/tacticalPouchManager.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 實作 `getAvailablePouchSlots(character)`（基礎 2 格 + 裝備擴充）與 `hasEquippedArrows(pouchItems)` 箭矢檢驗。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Tactical Pouch & Arrow Management
    Scenario: Base character has exactly 2 pouch slots
      Given a character with no pouch expanding gear
      When computing available pouch slots
      Then available slots count is 2
    Scenario: Detect equipped arrows in pouch
      Given a pouch containing "item_arrow_iron"
      When evaluating hasEquippedArrows()
      Then evaluation returns true
  ```

---

### Slice 49: 雙手弓與箭矢複合攻擊力運算器 (Bow and Arrow Pipeline Calculator)
- **目標檔案**: `src/domain/item/bowArrowPipeline.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 實作 `calculateBowAttack(bow, arrow)`，採算弓 Atk + 箭矢 Atk 及命中補正；若無箭矢則輸出攻擊無效。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Bow and Arrow Attack Calculation
    Scenario: Compute combined attack with bow and iron arrows
      Given a bow with baseAtk 45 and hitBonus 10
      And an iron arrow with baseAtk 12 and hitBonus 5
      When computing calculateBowAttack(bow, arrow)
      Then combinedAtk is 57
      And combinedHitBonus is 15
    Scenario: Bow attack fails without arrows
      Given a bow with baseAtk 45
      And null arrow
      When computing calculateBowAttack(bow, null)
      Then isValid is false and combinedAtk is 0
  ```

---

### Slice 50: 非選定行動輪次消耗品自動求值引擎 (Auto Consumable Engine)
- **目標檔案**: `src/domain/item/autoConsumableEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 實作純函數 `evaluateAutoConsumable(triggerContext, pouchItems)`，在非選定輪次掃描符合門檻之消耗品，返回施用道具與微量行動值佔用。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Auto Consumable Evaluation
    Scenario: Trigger HP restoration when HP percentage is below threshold
      Given a member with 30% HP
      And pouch contains healing potion with threshold HP_LTE 40%
      When evaluating auto consumable in a non-active step
      Then potion is triggered
      And actionGaugeCost is 10
  ```

---

### Slice 51: 魔物種子戰利品轉化表與亞種結構 (Monster Harvest Table & Subspecies Seed)
- **目標檔案**: `src/data/monsters.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 定義 `MasterMonster` 與 `corpseHarvestTable` 型別結構，並為基礎魔物及委託專屬亞種配置轉化表。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Monster Corpse Harvest Table
    Scenario: Monster seed defines corpse harvest items and skill requirements
      Given monster seed "token_raging_hare_1"
      When reading corpseHarvestTable
      Then table contains items with requiredSkillTag "anatomy" or "skinning"
      And direct defeat drop table is undefined or empty
  ```

---

### Slice 52: 四類基礎消耗品種子資料集擴充 (Consumables Master Seeds Expansion)
- **目標檔案**: `src/data/items.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 新增回復類（固定/百分比）、解除類、增益類、功能類之 Tier 0~1 標準消耗品種子。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Consumables Master Seeds Expansion
    Scenario: Verify existence of 4 consumable categories in master items
      Given SEEDED_ITEMS list
      When filtering items with itemType "CONSUMABLE"
      Then recovery, cure, buff, and utility items are present
      And all items conform to structured schema
  ```

---

### Slice 53: 種族天賦資料契約與型別定義 (Racial Talent Types & Schema)
- **目標檔案**: `src/domain/talent/types.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 定義 `MasterTalent`、`TalentUnlockCondition`、`TalentModifier`、`TalentState` 與三色屬性常態資料結構。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Racial Talent Types
    Scenario: Talent schema defines unlock conditions, modifiers, and synthesis recipes
      Given a MasterTalent definition
      When inspecting structure
      Then it contains id, race, unlock conditions with non-attribute counters
      And it supports modifiers with positive and negative trade-offs
      And it defines optional synthesizedFrom requirements
  ```

---

### Slice 54: 隱藏成就達標解鎖求值器 (Talent Unlock Evaluator)
- **目標檔案**: `src/domain/talent/talentUnlockEvaluator.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數 `isTalentUnlocked(talent, context)`，依行為計數檢驗解鎖條件，落實反循環鐵律。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Talent Unlock Evaluator
    Scenario: Unlock talent when counters meet or exceed thresholds
      Given talent with unlock counters { "physical_damage_dealt": 3000 }
      When evaluating with counter 3500
      Then isTalentUnlocked returns true
    Scenario: Keep locked when counters insufficient
      Given talent with unlock counters { "physical_damage_dealt": 3000 }
      When evaluating with counter 2000
      Then isTalentUnlocked returns false
  ```

---

### Slice 55: 天賦開關與三色綠字屬性折算器 (Talent Toggle & Green Stat Resolver)
- **目標檔案**: `src/domain/talent/talentToggleManager.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數 `calculateTalentModifiers(activeTalents)` 與 `toggleTalent(activeIds, talentId)`，維護點亮/暗掉狀態並匯總綠字屬性。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Talent Toggle and Green Stat Aggregator
    Scenario: Toggle talent on and off
      Given active talent list ["t_str_1"]
      When toggling "t_str_1"
      Then active list becomes []
    Scenario: Aggregate green attribute modifiers from active talents
      Given active talents with STR +1, INT +2, evasionRate -2%
      When calculating talent modifiers
      Then total green STR is 1, INT is 2, and evasionRate penalty is -2%
  ```

---

### Slice 56: 天賦手動確認融合與原料銷毀引擎 (Talent Synthesis Engine)
- **目標檔案**: `src/domain/talent/talentSynthesisEngine.ts`
- **程式碼預算**: <= 20 LOC
- **職責**: 純函數 `findAvailableSyntheses` 與 `executeSynthesis`，支援高階同系替代，手動確認後 100% 徹底銷毀原料天賦。
- **Gherkin 驗收標準**:
  ```gherkin
  Feature: Talent Synthesis with Material Destruction
    Scenario: Identify synthesizable recipes with higher-tier subsumption
      Given recipe requiring "t_str_1"
      And player owns "t_str_2" (higher tier)
      When finding available syntheses
      Then recipe is listed as synthesizable
    Scenario: Execute synthesis and completely destroy material talents
      Given owned talents ["t_bar_1", "t_bar_2", "t_unrelated"]
      When executing synthesis for "t_merchant_1" from ["t_bar_1", "t_bar_2"]
      Then owned talents becomes ["t_unrelated", "t_merchant_1"]
      And material talents "t_bar_1" and "t_bar_2" are completely purged
  ```




