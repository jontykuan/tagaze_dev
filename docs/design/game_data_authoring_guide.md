# 《TAGAZE》全系統遊戲資料檔編寫指南 (Game Data Authoring Guide)

本指南旨在提供企劃與開發團隊標準化、結構化的資料建立規範。所有資料均採用「整數 ID 識別（避免字串比對拼寫錯誤）」與「原型-實例（Prototype-Instance）關聯式結構」，並嚴格遵守專案的零 Emoji（Zero-Emoji）輸出規範。

---

## 目錄
1. [實體 ID 分配與編碼規範](#1-實體-id-分配與編碼規範)
2. [人物與 NPC 資料頁規格 (NPCs)](#2-人物與-npc-資料頁規格-npcs)
3. [地點與設施架構 (Towns & Facilities)](#3-地點與設施架構-towns--facilities)
4. [道具與裝備規格 (Items & Equipment)](#4-道具與裝備規格-items--equipment)
5. [技能庫與戰術規格 (Skills)](#5-技能庫與戰術規格-skills)
6. [劇情章節與事件鎖規格 (Story Acts & Event Locks)](#6-劇情章節與事件鎖規格-story-acts--event-locks)
7. [委託、出征與 Token 池 (Commissions & Tokens)](#7-委託出征與-token-池-commissions--tokens)
8. [程式碼參數整合範例](#8-程式碼參數整合範例)
9. [資料新增建議與標準工作流 (Workflow)](#9-資料新增建議與標準工作流-workflow)

---

## 1. 實體 ID 分配與編碼規範

全遊戲實體統一使用純整數 ID 作為核心鍵值，各類別區間劃分如下：

| 實體類別 | 整數 ID 區間 | 說明 | 範例 |
| :--- | :--- | :--- | :--- |
| **設施原型 (Facility Prototypes)** | `100 ~ 999` | 全球通用之設施類型範本 | `101` (醫護所), `102` (酒館), `103` (鍛造鋪) |
| **城鎮聚落 (Towns & Settlements)** | `1000 ~ 4999` | 隨世界擴展的獨立聚落主表 | `1001` (聖都安迦羅), `1002` (巴巴利領地) |
| **NPC 人物 (Master NPCs)** | `5000 ~ 9999` | 獨立人物資料頁，含動態派駐規則 | `5001` (希魯魯), `5004` (多多羅), `5005` (佛卡) |
| **劇情章節 (Quest Acts)** | `10000 ~ 19999` | 主線與支線章節編號 | `10000` (Act 00), `10001` (Act 01) |
| **道具 / 裝備 / 素材 (Items)** | `20000 ~ 29999` | 武器、防具、消耗品、任務素材 | `20001` (新兵短劍), `21001` (晨星淚) |
| **魔物 Token (Monsters)** | `30000 ~ 30999` | 出征戰鬥魔物實體 | `30001` (暴躁野兔), `30002` (竊鼠) |
| **資源 Token (Resources)** | `31000 ~ 31999` | 平原與地城採集物 | `31001` (晨星淚), `31002` (木材) |
| **環境 Token (Environments)** | `32000 ~ 32999` | 地形負面或特殊狀態 | `32001` (泥沼地) |
| **委託任務 (Commissions)** | `40000 ~ 49999` | 公會組隊委託主表 | `40001` (緊急緊急！希魯魯大救援！) |

---

## 2. 人物與 NPC 資料頁規格 (NPCs)

每個 NPC 都是一個獨立的資料檔案（位於 `src/domain/world/npcs/`），包含角色背景、7 大屬性（遵循玩家同款數值體系）、對話、提供服務與動態派駐規則（支援在不同章節出現在不同設施）。

### 格式範例：`hiruru.ts`
```typescript
import { MasterNpcSheet } from '../types';
import { NPC_ID, TOWN_ID, FACILITY_TYPE, QUEST_ACT_ID } from '../constants';

export const HiruruNpc: MasterNpcSheet = {
  id: NPC_ID.HIRURU, // 5001
  stringKey: 'hiruru',
  name: '希魯魯',
  role: '前哨隨行軍醫 (高原人女性)',
  race: 'highland_human',
  gender: 'female',
  background: '高原人醫者家庭出身，加加萊之妹。個性溫柔但戰鬥中冷靜幹練。',
  
  // 7 大基礎屬性 (STR, AGI, VIT, INT, DEX, LUK, SPR)
  attributes: {
    STR: 8,
    AGI: 14,
    VIT: 16,
    INT: 18,
    DEX: 12,
    LUK: 15,
    SPR: 20
  },

  // 預設與情境對話
  defaultDialogue: '「哎呀呀～你醒了呀？傷口還疼嗎？快躺下別亂動，先喝口希魯魯特製的熱甘菊茶吧～」',
  dialoguePool: [
    {
      actId: QUEST_ACT_ID.ACT_00,
      dialogue: '「先別急著起身，貝加護理長馬上就過來了喔。」'
    },
    {
      actId: QUEST_ACT_ID.ACT_05,
      dialogue: '「平原深處有同伴受困了，能請你作為前衛護衛我前往現場施救嗎？」'
    }
  ],

  // 提供的互動服務
  services: [
    {
      id: 'hiruru_tea',
      label: '享用甘菊熱茶 (回復微量生命)',
      actionType: 'custom_action'
    }
  ],

  // 動態派駐規則 (Dynamic Presence Rules)
  // 控制 NPC 在不同章節位於哪個城鎮的哪個設施
  presenceRules: [
    {
      townId: TOWN_ID.ANKALA_CITY,       // 1001: 聖都安迦羅
      facilityTypeId: FACILITY_TYPE.INFIRMARY, // 101: 醫護所
      minActId: QUEST_ACT_ID.ACT_00,     // 始於 Act 00
      maxActId: QUEST_ACT_ID.ACT_04      // 終於 Act 04
    },
    {
      townId: TOWN_ID.ANKALA_CITY,       // 1001: 聖都安迦羅
      facilityTypeId: FACILITY_TYPE.TAVERN,    // 102: 公會酒館 (出征準備)
      minActId: QUEST_ACT_ID.ACT_05,
      maxActId: QUEST_ACT_ID.ACT_05
    }
  ]
};
```

---

## 3. 地點與設施架構 (Towns & Facilities)

世界由「城鎮主表」與「設施原型」組裝而成。同一種設施類型（如鍛造鋪 `103`）可在不同城鎮重複實例化，並指派獨立的店名與 NPC。

### A. 設施原型定義 (`facilities/index.ts`)
```typescript
import { FacilityPrototype } from '../types';
import { FACILITY_TYPE } from '../constants';

export const BlacksmithPrototype: FacilityPrototype = {
  facilityTypeId: FACILITY_TYPE.BLACKSMITH, // 103
  stringKey: 'blacksmith',
  name: '鍛造鋪 (Forge)',
  category: 'craft',
  description: '提供武器裝備打造、修理、強化與古刃精煉服務。'
};
```

### B. 城鎮主表與實例化設施 (`towns/ankalaCity.ts`)
```typescript
import { TownMasterSheet } from '../types';
import { TOWN_ID, FACILITY_TYPE, NPC_ID } from '../constants';

export const AnkalaCity: TownMasterSheet = {
  id: TOWN_ID.ANKALA_CITY, // 1001
  stringKey: 'ankala_city',
  name: '聖都安迦羅',
  region: '中央王國要塞',
  description: '在對抗魔物侵襲浪潮中屹立不搖的巨大石造要塞首都。',
  facilities: [
    {
      instanceId: 100101,
      facilityTypeId: FACILITY_TYPE.INFIRMARY, // 101
      instanceName: '城郊野戰醫護所',
      district: 'outskirts',
      primaryNpcId: NPC_ID.HIRURU,            // 5001: 希魯魯
      residentNpcIds: [NPC_ID.HIRURU, NPC_ID.BEJA] // 希魯魯, 貝加
    },
    {
      instanceId: 100103,
      facilityTypeId: FACILITY_TYPE.BLACKSMITH, // 103
      instanceName: '佛卡黑鐵鍛造鋪',
      district: 'lower',
      primaryNpcId: NPC_ID.FOCA,              // 5005: 佛卡
      residentNpcIds: [NPC_ID.FOCA]
    }
  ]
};
```

---

## 4. 道具與裝備規格 (Items & Equipment)

道具涵蓋武器（WEAPON）、防具（ARMOR、SHIELD、HELMET）、消耗品（CONSUMABLE）與素材（MATERIAL）。

### 格式範例：`SEEDED_ITEMS`
```typescript
export const SEEDED_ITEMS: MasterItem[] = [
  // 1. 裝備類：新手短劍
  {
    id: 'item_starter_dagger',
    numericId: 20001,
    name: '新兵短劍',
    itemType: 'WEAPON',
    tier: 0,
    priceSilver: 50,
    weight: 2,
    extraStat: '近戰物攻 +6',
    description: '鍛造鋪領回的備用短劍，刃口有些許磨損但十分輕巧。'
  },
  // 2. 消耗品類：初級生命藥劑
  {
    id: 'item_potion_hp',
    numericId: 21001,
    name: '初級生命藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    extraStat: '立即回復 100 點 HP',
    description: '泰納婆婆精心調配的草本藥劑，能快速癒合外傷。'
  },
  // 3. 素材類：晨星淚
  {
    id: 'item_dawnstar_tears',
    numericId: 22001,
    name: '晨星淚',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 5,
    weight: 1,
    description: '安迦羅平原深處盛開的微光花卉，晶瑩剔透，售予道具店可貼補家用。'
  }
];
```

---

## 5. 技能庫與戰術規格 (Skills)

技能分為 5 大行動類別（`attack` 戰鬥、`defense` 防禦、`support` 支援、`recon` 搜索、`work` 作業）。

### 格式範例：`SEEDED_SKILLS`
```typescript
export const SEEDED_SKILLS: MasterSkill[] = [
  // 樂美教官戰術技能
  {
    id: 'skill_power_strike',
    numericId: 25001,
    name: '強擊',
    trainer: '樂美教官',
    priceSilver: 100,
    category: 'attack',
    description: '對一個對象造成 120% 物理傷害。',
    tokenEffect: '擊敗敵人時產出 1 枚【強勢】標記'
  },
  {
    id: 'skill_magic_bullet',
    numericId: 25002,
    name: '魔彈',
    trainer: '樂美教官',
    priceSilver: 100,
    category: 'attack',
    description: '對兩個對象造成 90% 魔法傷害。',
    tokenEffect: '擊敗敵人時產出 1 枚【強勢】標記'
  },
  // 希魯魯專屬技能
  {
    id: 'skill_enemy_tracking',
    numericId: 25010,
    name: '尋敵',
    trainer: '希魯魯',
    priceSilver: 0,
    category: 'recon',
    description: '在搜索行動中發動，移除 3 個隨機敵人的先攻狀態。',
    tokenEffect: '移除 3 個隨機敵人先攻狀態'
  },
  {
    id: 'skill_hiruru_embrace',
    numericId: 25013,
    name: '希魯魯的大擁抱',
    trainer: '希魯魯',
    priceSilver: 0,
    category: 'support',
    description: '在支援行動中發動，當隊友 HP 為 0 時，將其生命值恢復至最大生命值的 10%。',
    tokenEffect: '瀕死隊友 HP 恢復至 10%'
  }
];
```

---

## 6. 劇情章節與事件鎖規格 (Story Acts & Event Locks)

劇情章節包含節次定義、對話幕次（Nodes）以及推進所需達成的**原子事件鎖（EventLock）**。

### 10 種標準原子事件鎖類型
1. `TALK_NPC`：與指定 NPC 對話完成。
2. `EQUIP_GEAR`：在選單裝備指定裝備。
3. `LEARN_SKILL`：向導師習得指定技能。
4. `COMPLETE_EXPEDITION`：完成指定出征委託。
5. `STAT_UPGRADE`：完成一次屬性加點升級。
6. `VISIT_FACILITY`：造訪指定設施。
7. `SEND_MAIL`：讀取或領取信件獎勵。
8. `JOIN_PARTY`：加入或組織隊伍。
9. `TRIGGER_VOTE`：參與突發事件投票。
10. `PURCHASE_ITEM`：於商店購買指定道具。

### 格式範例：`SEEDED_QUEST_ACTS` (以 Act 02 鍛造鋪佛卡為例)
```typescript
export const SEEDED_QUEST_ACTS: MasterQuestAct[] = [
  {
    id: 'act_02',
    numericId: 10002,
    title: '第二節：公會長的囑託',
    summary: '多多羅會長指示前往下城區鍛造鋪尋找佛卡。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '「既然精神恢復了，先去鍛造鋪看看吧。佛卡那傢伙剛才還來打聽你的情況呢。」'
      },
      {
        nodeOrder: 2,
        speaker: '多多羅',
        text: '「去吧，他在下城區的黑鐵鍛造鋪等著你。」',
        // 綁定事件鎖：前往鍛造鋪找佛卡對話
        eventLock: {
          id: 'lock_act_02_talk_foca',
          type: 'TALK_NPC',
          targetNpcId: 'foca',
          numericNpcId: 5005,             // 5005: 佛卡
          targetFacilityId: 'blacksmith',
          facilityTypeId: 103,            // 103: 鍛造鋪
          numericTownId: 1001,            // 1001: 聖都安迦羅
          description: '前往下城區鍛造鋪，與鐵匠佛卡對話'
        }
      }
    ]
  }
];
```

---

## 7. 委託、出征與 Token 池 (Commissions & Tokens)

出征任務包含委託基本情報、3 個時間帶（去程、任務、返程）的 Token 刷新矩陣與戰力配置。

### 格式範例：`hiruruRescueEngine.ts`
```typescript
// 1. 委託主表定義
export const HiruruRescueCommission: MasterCommission = {
  id: 'comm_01',
  numericId: 40001,
  title: '【緊急緊急！希魯魯大救援！】',
  regionId: 'ankala_plains',
  rank: 'E',
  recommendedMembers: 2,
  rewardSilver: 1000,
  rewardReputation: 5,
  description: '安迦羅平原深處有負傷冒險者受困，護衛軍醫希魯魯前往現場施救並全員安全生還。'
};

// 2. 3 時間帶 Spawn 矩陣
export function getHiruruPlainsRescueSpawnMatrix(): MissionSpawnTick[] {
  return [
    // Tick 1 (去程移動): 1 隻野兔 + 2 處資源點
    {
      tickNumber: 1,
      monsters: [createRagingHareToken('tick1_1')],
      resources: [{ ...WoodResource }, { ...StoneResource }],
      environments: []
    },
    // Tick 2 (任務現場): 1 隻竊鼠 + 2 朵晨星淚
    {
      tickNumber: 2,
      monsters: [createThiefRatToken('tick2_1')],
      resources: [{ ...DawnstarTearsResource }, { ...DawnstarTearsResource }],
      environments: []
    },
    // Tick 3 (返程回防): 無新刷新
    {
      tickNumber: 3,
      monsters: [],
      resources: [],
      environments: []
    }
  ];
}
```

---

## 8. 程式碼參數整合範例

在 UI 或業務邏輯中，嚴格透過 `WorldRepository` 進行結構化查詢，切勿硬編碼字串比對：

### 範例：動態獲取某設施目前的 NPC 清單
```typescript
import { worldRepo } from '../domain/world/WorldRepository';
import { TOWN_ID, FACILITY_TYPE, QUEST_ACT_ID } from '../domain/world/constants';

// 獲取聖都安迦羅 (1001) 醫護所 (101) 在 Act 00 時在場的 NPC
const currentNpcs = worldRepo.getPresentNpcsInFacility(
  TOWN_ID.ANKALA_CITY,
  FACILITY_TYPE.INFIRMARY,
  QUEST_ACT_ID.ACT_00
);

// 回傳結果：[HiruruNpc, BejaNpc] (希魯魯與貝加)
```

### 範例：評估事件鎖是否解鎖
```typescript
import { evaluateEventLock, EventBlackboardContext } from '../domain/event/eventLock';

const blackboard: EventBlackboardContext = {
  currentActId: 'act_02',
  completedActs: ['act_00', 'act_01'],
  inventory: [{ itemId: 'item_starter_dagger', isEquipped: false }],
  talkedNpcIds: [5005], // 5005: 佛卡
  currentFacilityTypeId: 103 // 103: 鍛造鋪
};

const result = evaluateEventLock(currentNode.eventLock, blackboard);
if (result.isUnlocked) {
  // 解鎖推進劇情
}
```

---

## 9. 資料新增建議與標準工作流 (Workflow)

當要為遊戲新增一個新 NPC、新城鎮或新委託時，請依循以下 5 個步驟：

1. **配置整數 ID**：在 `src/domain/world/constants.ts` 中登記唯一的枚舉鍵值（例如 `NPC_ID.NEW_NPC = 5011`）。
2. **建立實體資料頁**：在 `src/domain/world/npcs/` 建立專屬 TypeScript 檔，填寫 7 屬性與 `presenceRules`。
3. **註冊至資料庫**：將新建之檔案導入 `src/domain/world/WorldRepository.ts` 或 `src/server/db/gameData.ts`。
4. **驗證事件鎖關聯**：若涉及主線或任務，確保 `EventLock` 的 `numericNpcId` 或 `facilityTypeId` 與常數完全對齊。
5. **執行單元測試與模擬**：執行 `npx vitest run`，確保新加入的數值通過 100% 迴歸測試！
