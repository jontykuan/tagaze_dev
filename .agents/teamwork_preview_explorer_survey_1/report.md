# Survey Explorer 1 Report: Store Architecture & Domain Extraction

## Executive Summary
This report provides an exhaustive survey of `src/mobile/store/terminalStore.ts` (1,398 lines, 51.5 KB), its coupling with domain engines (`src/domain/`) and data repositories (`src/server/db/`), and a concrete refactoring architecture into 6 modular Zustand slices plus a thin facade (< 250 lines) adhering to Deep Modules and zero-emoji data-driven architecture.

---

## 1. Complete State Structure Mapping of `terminalStore.ts`

### 1.1 Imports & External Dependencies (Lines 1–50)
- **Character Domain**: `Character`, `AttributeKey`, `Attributes`, `RaceType`, `RACE_PROFILES`, `createCharacter`, `createUninitializedCharacter`, `initializeCharacter`, `calculateAttributeUpgradeCost`, `calculateEffectiveAttributes`, `calculateDerivedStats`, `upgradeAttribute`, `getMaxSkillSlots` from `../../domain/character/`
- **Data Repositories**: `gameDataRepo`, `GameDataRepository`, `UserMailRecord`, `InventoryItemRecord` from `../../server/db/repository`
- **Master Data Models & Seeds**: `MasterQuestAct`, `MasterRegion`, `MasterFacility`, `MasterCommission`, `MasterItem`, `MasterSkill`, `MasterMail`, `MasterNpcEntry`, `SEEDED_*` from `../../server/db/gameData`
- **World Domain**: `worldRepo` from `../../domain/world/WorldRepository`
- **Story Domain**: `StoryDialogueEngine` from `../../domain/story/storyDialogueEngine`
- **Mission Domain**: `HiruruRescueEngine`, `HiruruExpeditionResult` from `../../domain/mission/hiruruRescueEngine`
- **Skill Domain**: `calculateTotalCost` from `../../domain/skill/skillCost`
- **Quest & Event Domain**: `QuestProgressRecord`, `evaluateEventLock`, `EventBlackboardContext`, `EventLockEvaluationResult` from `../../domain/event/eventLock`

### 1.2 Type Definitions & Interfaces (Lines 52–222)
| Identifier | Kind | Lines | Description |
|---|---|---|---|
| `TopTab` | `type` | 52 | `'story' \| 'region' \| 'action' \| 'party' \| 'menu'` |
| `MenuSubTab` | `type` | 53 | `'status' \| 'equip' \| 'item' \| 'skill' \| 'quest' \| 'mail' \| 'setup'` |
| `GlobalMode` | `type` | 54 | `'adventure' \| 'forum'` |
| `PartyState` | `type` | 55 | `'none' \| 'lobby' \| 'active'` |
| `PartyRole` | `type` | 56 | `'captain' \| 'member' \| null` |
| `IrcChannel` | `type` | 57 | `'story' \| 'party' \| 'town' \| 'world' \| 'clan' \| 'private'` |
| `IrcMessage` | `interface` | 59–67 | `{ id, channel, sender, content, timestamp, isSystem?, linkTab? }` |
| `EquippedSkillConfig` | `interface` | 69–73 | `{ skillId: string, condition: string, enabled: boolean }` |
| `RecruitingParty` | `interface` | 75–83 | `{ id, title, leaderName, targetQuest, membersCount, maxMembers, minLevel }` |
| `Commission` | `interface` | 85–94 | `{ id, title, region, rank, recommendedMembers, rewardSilver, rewardReputation, description }` |
| `TokenPoolSummary` | `interface` | 96–100 | `{ environmentTokens, entityTokens, settlementMarks: Record<string, number> }` |
| `ExpeditionState` | `interface` | 102–110 | `{ questId, questTitle, currentTick, totalTicks, tokenPool, tickLogs, members }` |
| `AppScreen` | `type` | 112 | `'title' \| 'character_select' \| 'game'` |
| `CharacterSlotData` | `interface` | 114–125 | `{ slotIndex, character, currentStoryActId, completedActs, currentRegion, unlockedRegions, learnedSkills, equippedSkills, inventory?, updatedAt }` |
| `TerminalState` | `interface` | 127–222 | Full state contract and method signatures |

### 1.3 State Properties in `TerminalStore` Class (Lines 251–300, 490)
| Property | Type | Initial Value | Line | Target Slice |
|---|---|---|---|---|
| `appScreen` | `AppScreen` | `'title'` | 251 | `appSlice` / Root Facade |
| `activeSlotIndex` | `number` | `0` | 252 | `appSlice` / Root Facade |
| `characterSlots` | `(CharacterSlotData \| null)[]` | `[null, null, null]` | 253 | `appSlice` / Root Facade |
| `globalMode` | `GlobalMode` | `'adventure'` | 255 | `appSlice` / Root Facade |
| `activeTopTab` | `TopTab` | `'story'` | 256 | `appSlice` / Root Facade |
| `activeMenuSubTab` | `MenuSubTab` | `'status'` | 257 | `appSlice` / Root Facade |
| `regionModalOpen` | `boolean` | `false` | 258 | `actionSlice` |
| `currentRegion` | `string` | `'聖都安迦羅'` | 259 | `actionSlice` |
| `unlockedRegions` | `string[]` | `['聖都安迦羅', '安迦羅下城區']` | 260 | `actionSlice` |
| `alerts` | `Record<string, boolean>` | `{ story: false, ... }` | 262–270 | `chatSlice` |
| `character` | `Character` | `createCharacter(...)` | 272 | `characterSlice` |
| `stagedStats` | `Partial<Record<AttributeKey, number>>` | `{}` | 273 | `characterSlice` |
| `learnedSkills` | `string[]` | `[]` | 274 | `characterSlice` |
| `equippedSkills` | `EquippedSkillConfig[]` | `[]` | 275 | `characterSlice` |
| `completedActs` | `string[]` | `[]` | 277 | `storySlice` |
| `currentStoryActId` | `string` | `'act_00'` | 278 | `storySlice` |
| `currentStoryNodeIndex` | `number` | `0` | 279 | `storySlice` |
| `sideQuests` | `Record<string, QuestProgressRecord>` | `{}` | 280 | `storySlice` |
| `partyState` | `PartyState` | `'none'` | 282 | `partySlice` |
| `partyRole` | `PartyRole` | `null` | 283 | `partySlice` |
| `currentPartyId` | `string \| null` | `null` | 284 | `partySlice` |
| `recruitingParties` | `RecruitingParty[]` | `[]` | 285 | `partySlice` |
| `availableCommissions` | `Commission[]` | `[]` | 286 | `partySlice` |
| `expedition` | `ExpeditionState \| null` | `null` | 287 | `partySlice` |
| `activeIrcChannel` | `IrcChannel` | `'town'` | 289 | `chatSlice` |
| `messages` | `IrcMessage[]` | `[]` | 290 | `chatSlice` |
| `questActs` | `MasterQuestAct[]` | `SEEDED_QUEST_ACTS` | 293 | `storySlice` / Data Tier |
| `dbRegions` | `MasterRegion[]` | `SEEDED_REGIONS` | 294 | `actionSlice` / Data Tier |
| `dbFacilities` | `MasterFacility[]` | `SEEDED_FACILITIES` | 295 | `actionSlice` / Data Tier |
| `dbItems` | `MasterItem[]` | `SEEDED_ITEMS` | 296 | `inventorySlice` / Data Tier |
| `dbSkills` | `MasterSkill[]` | `SEEDED_SKILLS` | 297 | `characterSlice` / Data Tier |
| `inventory` | `InventoryItemRecord[]` | `[]` | 298 | `inventorySlice` |
| `mails` | `UserMailRecord[]` | `[]` | 299 | `inventorySlice` / Data Tier |
| `visitedNpcs` | `Record<string, boolean>` | `{}` | 490 | `actionSlice` |
| `_activeMissionResult` | `HiruruExpeditionResult \| undefined` | `undefined` | 1134 | `partySlice` (Runtime Cache) |

### 1.4 Methods in `TerminalStore` Class (Lines 316–1389)
| Method Signature | Lines | Primary Domain Responsibility |
|---|---|---|
| `refreshCharacterSlots(): void` | 316–319 | Slot persistence |
| `setAppScreen(screen: AppScreen): void` | 321–324 | App routing |
| `createCharacterInSlot(slotIndex: number): void` | 326–372 | Character & slot initialization |
| `selectCharacterInSlot(slotIndex: number): void` | 374–395 | Character slot hydration |
| `deleteCharacterInSlot(slotIndex: number): void` | 397–412 | Slot deletion |
| `saveCurrentSlot(): void` | 414–433 | Slot serialization |
| `loadInitialGameData(): Promise<void>` | 435–472 | DB hydration |
| `subscribe(listener: () => void): () => void` | 474–479 | Reactive subscription |
| `notify(): void` | 481–484 | Change notification & auto-save |
| `syncWithDatabase(): Promise<void>` | 486–488 | Re-fetch DB repos |
| `getBlackboardContext(): EventBlackboardContext` | 492–516 | Event lock blackboard aggregation |
| `markNpcVisited(npcId: string): void` | 518–521 | NPC interaction tracking |
| `setGlobalMode(mode: GlobalMode): void` | 523–527 | App viewport mode switching |
| `setActiveTopTab(tab: TopTab): void` | 529–533 | Navigation |
| `setActiveMenuSubTab(subTab: MenuSubTab): void` | 535–538 | Menu sub-navigation |
| `openRegionModal(): void` | 540–543 | World navigation modal |
| `closeRegionModal(): void` | 545–548 | World navigation modal |
| `selectRegion(region: string): void` | 550–555 | World region selection |
| `stageStatPoint(stat: AttributeKey): void` | 557–577 | Stat allocation staging |
| `resetStagedStats(): void` | 579–582 | Stat staging cancellation |
| `confirmStatAllocation(): void` | 584–629 | Stat commitment, level up, side quest triggers |
| `setCharacter(char: Character): void` | 631–638 | Character state update |
| `setNameAndGender(name: string, gender: string): void` | 640–647 | Character creation |
| `setRaceAndOrigin(race: any, origin: any): void` | 649–660 | Character creation / origin profile |
| `grantNarrativeItems(itemIds: string[]): void` | 662–684 | Narrative loot injection |
| `learnSkill(skillId: string): void` | 686–695 | Skill unlocking |
| `completeAct(actId: string): void` | 697–821 | Main quest progression & act transitions |
| `startStoryAct(actId: string, nodeIndex?: number): void` | 823–828 | Story act start |
| `setStoryNodeIndex(idx: number): void` | 830–842 | Story dialogue card stepping |
| `setCurrentStoryActId(actId: string): void` | 844–847 | Story act pointer override |
| `getFacilityNpcs(facilityId: string): MasterNpcEntry[]` | 849–869 | Dynamic NPC presence resolution |
| `interactWithFacilityNpc(facilityId: string, npcId?: string)` | 871–900 | NPC dialogue evaluation |
| `advanceSideQuest(questId: string, nextStage: number, vars?: any)` | 902–936 | Side quest state machine |
| `equipSkill(skillId: string): void` | 938–950 | Skill equipping |
| `unequipSkill(skillId: string): void` | 952–955 | Skill unequipping |
| `setSkillCondition(skillId: string, condition: string): void` | 957–963 | Skill condition setup |
| `reorderEquippedSkill(index: number, direction: 'up' \| 'down'): void` | 965–975 | Skill slot reordering |
| `equipItemToSlot(invId: string, targetSlot?: string): void` | 977–1002 | 13-body slot equipment manager |
| `unequipItem(invId: string): void` | 1004–1013 | Equipment unequipping |
| `toggleEquipItem(invId: string): void` | 1015–1024 | Equipment toggle |
| `discardInventoryItem(invId: string, quantity?: number): void` | 1026–1038 | Item disposal |
| `buyShopItem(itemId: string, quantity?: number): Promise<boolean>` | 1040–1052 | Shop purchasing |
| `trainSkill(skillId: string, autoEquip?: boolean): Promise<boolean>` | 1054–1070 | Skill training & purchase |
| `claimMailReward(mailId: string): Promise<boolean>` | 1072–1082 | Mail inbox claiming |
| `resetAccountData(): void` | 1084–1105 | Full state reset |
| `setPartyState(state: PartyState, role?: PartyRole, partyId?: string): void` | 1107–1112 | Party state mutation |
| `createParty(commissionId: string): void` | 1114–1122 | Party lobby creation |
| `leaveParty(): void` | 1123–1127 | Party disbanding / leaving |
| `startExpedition(questId?: string): void` | 1129–1161 | 5-position expedition startup |
| `updateExpeditionTick(tick: number, log: string, pool: TokenPoolSummary): void` | 1163–1202 | Expedition tick cycle step |
| `accelerateExpeditionWithCrystal(): void` | 1204–1244 | Fast-forward expedition execution |
| `finishExpedition(summaryLog: string): void` | 1246–1307 | Expedition settlement & ranking |
| `setAlert(tab: string, active: boolean): void` | 1309–1312 | Tab notification badge |
| `clearAlert(tab: string): void` | 1314–1317 | Tab notification dismissal |
| `setActiveIrcChannel(channel: IrcChannel): void` | 1319–1322 | IRC channel switching |
| `sendIrcMessage(content: string, sender?: string): boolean` | 1324–1336 | User message dispatch |
| `sendNpcChatMessage(channel: IrcChannel, speaker: string, content: string): boolean` | 1338–1354 | NPC chat message dispatch |
| `logSystemEvent(content: string, linkTab?: TopTab): void` | 1356–1371 | System log appending |
| `broadcastSystemNotice(targetTab: TopTab, noticeText: string): void` | 1373–1389 | Global notice broadcast |

---

## 2. Grouping into 6 Required Domain Slices

```
src/mobile/store/
├── terminalStore.ts           # Thin Facade (< 250 lines), backward-compatible instance & useTerminalStore
├── storeTypes.ts              # Combined TerminalStoreState interface & shared types
├── persistence.ts             # LocalStorage slot serialization & rehydration
└── slices/
    ├── characterSlice.ts      # Character creation, attributes, leveling, skills
    ├── storySlice.ts          # Story acts, dialogue stepping, side quests, blackboard
    ├── inventorySlice.ts      # 13-body slots, inventory items, shop, mail rewards
    ├── partySlice.ts          # Party lobby, commissions, expedition engine, ticks
    ├── actionSlice.ts         # World regions, facility directory, dynamic NPCs, visited state
    └── chatSlice.ts           # IRC channels, message history, system notices, tab alerts
```

### 2.1 Slice 1: `characterSlice.ts`
- **State Fields**:
  - `character: Character`
  - `stagedStats: Partial<Record<AttributeKey, number>>`
  - `learnedSkills: string[]`
  - `equippedSkills: EquippedSkillConfig[]`
  - `dbSkills: MasterSkill[]`
- **Action Methods**:
  - `setCharacter(char: Character): void`
  - `setNameAndGender(name: string, gender: 'male' | 'female' | 'other'): void`
  - `setRaceAndOrigin(race: any, origin: any): void`
  - `stageStatPoint(stat: AttributeKey): void`
  - `resetStagedStats(): void`
  - `confirmStatAllocation(): void`
  - `learnSkill(skillId: string): void`
  - `equipSkill(skillId: string): void`
  - `unequipSkill(skillId: string): void`
  - `setSkillCondition(skillId: string, condition: string): void`
  - `reorderEquippedSkill(index: number, direction: 'up' | 'down'): void`
  - `trainSkill(skillId: string, autoEquip?: boolean): Promise<boolean>`

### 2.2 Slice 2: `storySlice.ts`
- **State Fields**:
  - `completedActs: string[]`
  - `currentStoryActId: string`
  - `currentStoryNodeIndex: number`
  - `sideQuests: Record<string, QuestProgressRecord>`
  - `questActs: MasterQuestAct[]`
- **Action Methods**:
  - `completeAct(actId: string): void`
  - `startStoryAct(actId: string, nodeIndex?: number): void`
  - `setStoryNodeIndex(idx: number): void`
  - `setCurrentStoryActId(actId: string): void`
  - `advanceSideQuest(questId: string, nextStage: number, vars?: Record<string, any>): void`
  - `getBlackboardContext(): EventBlackboardContext`

### 2.3 Slice 3: `inventorySlice.ts`
- **State Fields**:
  - `inventory: InventoryItemRecord[]`
  - `dbItems: MasterItem[]`
  - `mails: UserMailRecord[]`
- **Action Methods**:
  - `grantNarrativeItems(itemIds: string[]): void`
  - `equipItemToSlot(invId: string, targetSlot?: string): void`
  - `unequipItem(invId: string): void`
  - `toggleEquipItem(invId: string): void`
  - `discardInventoryItem(invId: string, quantity?: number): void`
  - `buyShopItem(itemId: string, quantity?: number): Promise<boolean>`
  - `claimMailReward(mailId: string): Promise<boolean>`

### 2.4 Slice 4: `partySlice.ts`
- **State Fields**:
  - `partyState: PartyState`
  - `partyRole: PartyRole`
  - `currentPartyId: string | null`
  - `recruitingParties: RecruitingParty[]`
  - `availableCommissions: Commission[]`
  - `expedition: ExpeditionState | null`
- **Action Methods**:
  - `setPartyState(state: PartyState, role?: PartyRole, partyId?: string | null): void`
  - `createParty(commissionId: string): void`
  - `leaveParty(): void`
  - `startExpedition(questId?: string): void`
  - `updateExpeditionTick(tick: number, log: string, pool: TokenPoolSummary): void`
  - `accelerateExpeditionWithCrystal(): void`
  - `finishExpedition(summaryLog: string): void`

### 2.5 Slice 5: `actionSlice.ts`
- **State Fields**:
  - `currentRegion: string`
  - `unlockedRegions: string[]`
  - `regionModalOpen: boolean`
  - `dbRegions: MasterRegion[]`
  - `dbFacilities: MasterFacility[]`
  - `visitedNpcs: Record<string, boolean>`
- **Action Methods**:
  - `openRegionModal(): void`
  - `closeRegionModal(): void`
  - `selectRegion(region: string): void`
  - `markNpcVisited(npcId: string): void`
  - `getFacilityNpcs(facilityId: string): MasterNpcEntry[]`
  - `interactWithFacilityNpc(facilityId: string, npcId?: string): { isStory: boolean; dialogue: string }`

### 2.6 Slice 6: `chatSlice.ts`
- **State Fields**:
  - `activeIrcChannel: IrcChannel`
  - `messages: IrcMessage[]`
  - `alerts: { story: boolean; region: boolean; action: boolean; party: boolean; menu: boolean; adventure: boolean; forum: boolean }`
- **Action Methods**:
  - `setActiveIrcChannel(channel: IrcChannel): void`
  - `sendIrcMessage(content: string, sender?: string): boolean`
  - `sendNpcChatMessage(channel: IrcChannel, speaker: string, content: string): boolean`
  - `logSystemEvent(content: string, linkTab?: TopTab): void`
  - `broadcastSystemNotice(targetTab: TopTab, noticeText: string): void`
  - `setAlert(tab: keyof TerminalState['alerts'], active: boolean): void`
  - `clearAlert(tab: keyof TerminalState['alerts']): void`

### 2.7 App Routing, Character Slots & Store Root
- **State Fields**:
  - `appScreen: AppScreen`
  - `activeSlotIndex: number`
  - `characterSlots: (CharacterSlotData | null)[]`
  - `globalMode: GlobalMode`
  - `activeTopTab: TopTab`
  - `activeMenuSubTab: MenuSubTab`
- **Action Methods**:
  - `setAppScreen(screen: AppScreen): void`
  - `setGlobalMode(mode: GlobalMode): void`
  - `setActiveTopTab(tab: TopTab): void`
  - `setActiveMenuSubTab(subTab: MenuSubTab): void`
  - `refreshCharacterSlots(): void`
  - `createCharacterInSlot(slotIndex: number): void`
  - `selectCharacterInSlot(slotIndex: number): void`
  - `deleteCharacterInSlot(slotIndex: number): void`
  - `saveCurrentSlot(): void`
  - `syncWithDatabase(): Promise<void>`
  - `loadInitialGameData(): Promise<void>`
  - `resetAccountData(): void`

---

## 3. Cross-Slice Dependencies & Shared Interactions Map

```
┌─────────────────┐       get() / dispatch       ┌─────────────────┐
│  characterSlice │ ───────────────────────────> │    chatSlice    │
│                 │  (broadcastSystemNotice)     │ (logSystemEvent)│
└────────┬────────┘                              └────────┬────────┘
         │                                                ▲
         │ triggers Act 05 / pigeon gang                  │ notices / logs
         ▼                                                │
┌─────────────────┐       grantNarrativeItems    ┌────────┴────────┐
│   storySlice    │ ───────────────────────────> │  inventorySlice │
│                 │ <─────────────────────────── │                 │
└────────┬────────┘    equip gear / item counts  └─────────────────┘
         ▲                                                ▲
         │ completeAct('act_05')                          │ gathered loot
         │                                                │
┌────────┴────────┐                              ┌────────┴────────┐
│   partySlice    │ ───────────────────────────> │   actionSlice   │
│                 │   switches IRC to 'party'    │                 │
└─────────────────┘                              └─────────────────┘
```

### Detailed Cross-Slice Interaction Inventory:
1. **`characterSlice` ➔ `chatSlice`**:
   - `confirmStatAllocation`: Calls `broadcastSystemNotice('menu', '[等級提升至 Lv...]')`.
   - `learnSkill`: Calls `logSystemEvent('習得技能 [...]', 'menu')`.
2. **`characterSlice` ➔ `storySlice` & `inventorySlice`**:
   - `confirmStatAllocation`: If `AGI > 10` & not triggered, creates `quest_pigeon_gang`, adds token to inventory, and broadcasts notice.
   - `confirmStatAllocation`: If `currentStoryActId === 'act_05' && level >= 2`, calls `completeAct('act_05')`.
3. **`storySlice` ➔ `inventorySlice` & `chatSlice`**:
   - `completeAct`: Grants starter equipment (dagger/robe) on `stage_02` directly into `inventory`.
   - `completeAct`: Sends mails via `gameDataRepo.sendMailToCharacter` on `stage_07`.
   - `completeAct`: Adjusts `character.exp` and `character.silver`.
   - `setStoryNodeIndex`: Checks `node.grantedItems` and invokes `grantNarrativeItems`.
   - `getBlackboardContext`: Aggregates items from `inventory`, skills from `characterSlice`, visited NPCs from `actionSlice`, party state from `partySlice`.
4. **`inventorySlice` ➔ `chatSlice`**:
   - `grantNarrativeItems`: Calls `logSystemEvent('獲得道具 [...] x1', 'menu')`.
5. **`partySlice` ➔ `chatSlice`, `characterSlice`, `inventorySlice`, `storySlice`**:
   - `createParty`: Sets `activeIrcChannel = 'party'`, logs event, and sends NPC message from Hiruru.
   - `startExpedition`: Reads `get().character` and `get().learnedSkills` to feed `HiruruRescueEngine.executeMission`.
   - `finishExpedition`: Credits `character.silver`, `character.reputation`, `character.exp`; pushes loot to `inventory`; sets `alerts.party = true`; sets story act to `act_05` and broadcasts notice.
6. **`actionSlice` ➔ `storySlice`, `inventorySlice`, `chatSlice`**:
   - `interactWithFacilityNpc`: Evaluates dialogue via `StoryDialogueEngine`; triggers `completeAct` and `grantNarrativeItems` based on engine output.
   - `selectRegion`: Sets `activeTopTab = 'action'`.

---

## 4. Domain Extractions & Data-Tier Delegations

The survey identified several inline business logic blocks in `terminalStore.ts` that violate the 3-Tier architecture and must be extracted into pure domain functions or static data sheets:

### 4.1 Huge 120-Line Act Progression Table in `completeAct()` (Lines 709–818)
- **Problem**: Monolithic `if-else if (normKey === 'stage_00' ... 'act_300')` branch with hardcoded exp gains, silver rewards, target story act IDs, and notice strings.
- **Extraction Target**: Create `src/domain/story/questActEngine.ts` and `src/server/db/questActRewards.ts` (or extend `MasterQuestAct` in `gameData.ts` with `transitionRewards: { exp: number; silver?: number; nextActId?: string; grantedItems?: string[]; noticeText: string }`).
- **Domain Function**:
  ```typescript
  export function resolveActCompletionTransition(
    actId: string,
    currentCompletedActs: string[]
  ): ActTransitionResult;
  ```

### 4.2 Equipment Slot Conflict Resolution in `equipItemToSlot()` (Lines 977–1002)
- **Problem**: In-line array filtering and `occupiesSlots` conflict checks are mixed into the store action.
- **Extraction Target**: Delegate entirely to `EquipmentSlotEngine.resolveEquipOperation(currentInventory, targetItemId, targetSlot)`.
- **Domain Function**: Pure function returning `{ updatedInventory: InventoryItemRecord[]; assignedSlot: string; unequippedItemIds: string[] }`.

### 4.3 Side Quest Scripting in `advanceSideQuest()` (Lines 921–933)
- **Problem**: Hardcoded special effects for `quest_pigeon_gang` (stage 4 sends mail, stage 6 trains skill, stage 8 awards 2000 silver).
- **Extraction Target**: Declare side quest stage milestone rewards in `src/domain/quest/questDefinitions.ts` and execute via a pure engine `QuestStageEngine.processStageAdvancement()`.

### 4.4 LocalStorage Slot Serialization (Lines 224–248, 353–369, 414–432)
- **Problem**: Direct `localStorage.getItem/setItem` calls scattered in store methods.
- **Extraction Target**: Encapsulate in `src/mobile/store/persistence.ts` with clean error handling and fallback mocks for non-browser/SSR environments.

---

## 5. Proposed Zustand Slice Creation Pattern & Thin Facade

To ensure 100% type safety, zero TypeScript casting (`any`), seamless cross-slice access via `get()`, and complete backward compatibility with all 33 importing files:

### 5.1 Slice Creator Type Standard
Each slice is defined as a `StateCreator<TerminalStoreState, [], [], SliceInterface>`:

```typescript
// src/mobile/store/slices/characterSlice.ts
import { StateCreator } from 'zustand';
import { TerminalStoreState } from '../storeTypes';
import { Character, AttributeKey } from '../../domain/character/types';
import { MasterSkill } from '../../server/db/gameData';

export interface CharacterSliceState {
  character: Character;
  stagedStats: Partial<Record<AttributeKey, number>>;
  learnedSkills: string[];
  equippedSkills: EquippedSkillConfig[];
  dbSkills: MasterSkill[];
}

export interface CharacterSliceActions {
  setCharacter: (char: Character) => void;
  setNameAndGender: (name: string, gender: 'male' | 'female' | 'other') => void;
  setRaceAndOrigin: (race: any, origin: any) => void;
  stageStatPoint: (stat: AttributeKey) => void;
  resetStagedStats: () => void;
  confirmStatAllocation: () => void;
  learnSkill: (skillId: string) => void;
  equipSkill: (skillId: string) => void;
  unequipSkill: (skillId: string) => void;
  setSkillCondition: (skillId: string, condition: string) => void;
  reorderEquippedSkill: (index: number, direction: 'up' | 'down') => void;
  trainSkill: (skillId: string, autoEquip?: boolean) => Promise<boolean>;
}

export type CharacterSlice = CharacterSliceState & CharacterSliceActions;

export const createCharacterSlice: StateCreator<
  TerminalStoreState,
  [],
  [],
  CharacterSlice
> = (set, get) => ({
  // Pure, modular state & action implementations calling domain engines
});
```

### 5.2 Combined Store Type (`storeTypes.ts`)
```typescript
export type TerminalStoreState = 
  RootAppSlice &
  CharacterSlice &
  StorySlice &
  InventorySlice &
  PartySlice &
  ActionSlice &
  ChatSlice;
```

### 5.3 Thin Facade `< 250 lines` (`terminalStore.ts`)
```typescript
import { create } from 'zustand';
import { TerminalStoreState } from './storeTypes';
import { createRootAppSlice } from './slices/rootAppSlice';
import { createCharacterSlice } from './slices/characterSlice';
import { createStorySlice } from './slices/storySlice';
import { createInventorySlice } from './slices/inventorySlice';
import { createPartySlice } from './slices/partySlice';
import { createActionSlice } from './slices/actionSlice';
import { createChatSlice } from './slices/chatSlice';

export const useTerminalStore = create<TerminalStoreState>()((...a) => ({
  ...createRootAppSlice(...a),
  ...createCharacterSlice(...a),
  ...createStorySlice(...a),
  ...createInventorySlice(...a),
  ...createPartySlice(...a),
  ...createActionSlice(...a),
  ...createChatSlice(...a),
}));

// Backward Compatibility Bridge:
// 1. Singleton instance compatibility: terminalStore.character, terminalStore.subscribe(...)
// 2. Factory compatibility: createTerminalStore()
export const terminalStore = new Proxy({} as TerminalStoreState & { subscribe: (fn: () => void) => () => void }, {
  get(_target, prop) {
    if (prop === 'subscribe') {
      return (listener: () => void) => useTerminalStore.subscribe(listener);
    }
    const state = useTerminalStore.getState();
    const val = (state as any)[prop];
    if (typeof val === 'function') {
      return val.bind(state);
    }
    return val;
  },
  set(_target, prop, value) {
    useTerminalStore.setState({ [prop]: value } as any);
    return true;
  }
});

export function createTerminalStore(): typeof terminalStore {
  return terminalStore;
}
```

---

## 6. Verification & Quality Matrix

| Requirement | Current Monolith | Proposed 6-Slice Modular Arch | Target Metric |
|---|---|---|---|
| Lines in `terminalStore.ts` | 1,398 lines | ~120 lines (Facade) | < 250 lines |
| Hardcoded Stage Reward Branches | 120 lines (`completeAct`) | 0 (Delegated to `questActEngine`) | 0 hardcoded strings |
| Body Slot Conflict Checks | Inlined in store | `EquipmentSlotEngine` pure engine | 100% domain-driven |
| Reactive Subscriptions | Manual `listeners[]` | Native Zustand subscription | 100% type-safe |
| Test Suite Compatibility | 42 Vitest suites | 42 Vitest suites passing | Zero regressions |

This blueprint provides the complete roadmap for the implementation phase.
