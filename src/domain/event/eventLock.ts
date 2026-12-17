import type { Character } from '../character/types';
import { getFlag } from '../types/flags';

export type LockType =
  | 'TALK_NPC'                  // 與特定 NPC 對話 / 拜訪 (numericNpcId 5001~5015)
  | 'EQUIP_GEAR'                // 穿戴指定或任意裝備 (numericItemId 20001~29999)
  | 'LEVEL_GTE'                 // 高於或等於特定等級
  | 'LEVEL_LTE'                 // 低於或等於特定等級
  | 'REPUTATION_GTE'            // 高於或等於特定聲望
  | 'REPUTATION_LTE'            // 低於或等於特定聲望
  | 'HOLD_ITEM'                 // 持有特定道具與數量 (numericItemId 20001~29999)
  | 'HAVE_ITEM_QTY'             // 持有特定道具與數量 (別名)
  | 'SWITCH_TAB'                // 切換至指定頁籤 (如 forum, party)
  | 'FORM_PARTY'                // 進行組隊 / 處於組隊狀態
  | 'NOT_IN_PARTY'              // 未處於組隊或委託狀態
  | 'HOLD_TITLE'                // 持有特定稱號
  | 'EQUIP_SKILL'               // 裝備指定或任意技能 (numericSkillId 30001~39999)
  | 'HOLD_SKILL'                // 持有 / 習得指定技能 (numericSkillId 30001~39999)
  | 'COMPLETE_STANDARD_MISSION' // 完成符合標準的組隊委託任務
  | 'COMPLETE_QUEST'            // 完成特定主線/支線任務 (numericQuestId 10000~19999)
  | 'COMPLETE_COMMISSION'       // 完成特定委託 (numericCommissionId 40001~40409)
  | 'FLAG_EQUALS';              // 任意黑板旗標比對 (支援標準化資料庫旗標與別名)

export interface LockTargetLocation {
  townId?: number | string;
  district?: 'upper' | 'lower' | 'outskirts';
  facilityTypeId?: number;
  facilityId?: string;           // 如 'tavern', 'blacksmith', 'training_ground'
  facilityName?: string;         // 如 '公會酒館', '鍛造鋪'
  numericNpcId?: number;
  npcId?: string;                // 如 'totoro', 'barney', 'hiruru'
  npcName?: string;              // 如 '多多羅', '巴尼'
  tabLink?: 'story' | 'action' | 'party' | 'menu' | 'forum';
}

export interface AtomicLockCondition {
  type: LockType;
  npcId?: string;
  numericNpcId?: number;        // 5001 ~ 5015
  minLevel?: number;
  maxLevel?: number;
  minReputation?: number;
  maxReputation?: number;
  itemId?: string;
  itemIds?: string[];
  numericItemId?: number;       // 20001 ~ 29999
  itemQuantity?: number;
  minQty?: number;
  tabName?: string;
  titleId?: string;
  skillId?: string;
  skillIds?: string[];
  numericSkillId?: number;      // 30001 ~ 39999
  missionType?: string;
  questCode?: string;           // e.g. "Q10000"
  numericQuestId?: number;      // 10000 ~ 19999
  commissionId?: string;        // e.g. "CM40101"
  numericCommissionId?: number; // 40001 ~ 40409
  flagKey?: string;             // [DOMAIN]_[NUMERIC_ID]_[STATE] or legacy alias
  expectedValue?: any;
}

export interface EventLockDefinition {
  id?: string;
  lockType?: string;
  [key: string]: any;
  numericId?: number;
  condition?: AtomicLockCondition;
  target?: LockTargetLocation;
  promptText: string;
}

export interface EventBlackboardContext {
  character: Character;
  completedActs: string[];
  completedQuests?: string[];
  completedCommissions?: string[];
  inventoryItemIds: string[];
  inventoryItemCounts: Record<string, number>;
  equippedItemIds: string[];
  equippedSkills: string[];
  learnedSkills: string[];
  titles: string[];
  flags: Record<string, any>;
  visitedNpcs: Record<string, boolean>;
  visitedTabs?: Record<string, boolean>;
  isInParty: boolean;
  completedMissionsCount: number;
  lastCompletedMissionType?: string;
}

export type BlackboardContext = EventBlackboardContext;

export interface EventLockEvaluationResult {
  isLocked: boolean;
  lockType?: LockType;
  promptText?: string;
  target?: LockTargetLocation;
}

/**
 * Universal Atomic Condition Evaluator (零 Hardcode 求值器)
 */
export function evaluateAtomicCondition(
  condition: AtomicLockCondition,
  ctx: Partial<EventBlackboardContext> & { inventory?: any[]; characterLevel?: number; hasEquippedGear?: boolean; hasLearnedSkill?: boolean; partyState?: any }
): boolean {
  const visitedNpcs = ctx.visitedNpcs || {};
  const equippedItemIds = ctx.equippedItemIds || (ctx.inventory ? ctx.inventory.filter((i: any) => i.isEquipped).map((i: any) => i.itemId) : []);
  const equippedSkills = ctx.equippedSkills || [];
  const learnedSkills = ctx.learnedSkills || [];
  const titles = ctx.titles || [];
  const flags = ctx.flags || {};
  const inventoryItemCounts = ctx.inventoryItemCounts || {};
  const characterLevel = ctx.character?.level ?? ctx.characterLevel ?? 1;
  const isInParty = ctx.isInParty ?? (ctx.partyState && ctx.partyState !== 'idle') ?? false;

  switch (condition.type) {
    case 'TALK_NPC':
      if (!condition.npcId && !condition.numericNpcId) return true;
      const isStringVisited = condition.npcId ? !!visitedNpcs[condition.npcId] : false;
      const isNumericVisited = condition.numericNpcId ? !!visitedNpcs[String(condition.numericNpcId)] : false;
      return isStringVisited || isNumericVisited;

    case 'EQUIP_GEAR': {
      const isEquippedMatch = (targetId: string) => {
        return equippedItemIds.some((id: string) => id === targetId);
      };
      if (condition.itemIds && condition.itemIds.length > 0) {
        return condition.itemIds.every(id => isEquippedMatch(id));
      }
      if (condition.itemId) {
        return isEquippedMatch(condition.itemId);
      }
      if (condition.numericItemId) {
        return isEquippedMatch(String(condition.numericItemId));
      }
      return equippedItemIds.length > 0;
    }

    case 'LEVEL_GTE':
      return characterLevel >= (condition.minLevel || 1);

    case 'LEVEL_LTE':
      return characterLevel <= (condition.maxLevel || 99);

    case 'REPUTATION_GTE':
      return (ctx.character?.reputation ?? 0) >= (condition.minReputation || 0);

    case 'REPUTATION_LTE':
      return (ctx.character?.reputation ?? 0) <= (condition.maxReputation ?? 999999);

    case 'HOLD_ITEM':
    case 'HAVE_ITEM_QTY': {
      if (!condition.itemId && !condition.numericItemId) return true;
      const rawKey = condition.itemId || String(condition.numericItemId);
      const count = inventoryItemCounts[rawKey] || (ctx.inventory ? ctx.inventory.filter((i: any) => {
        const iKey = i.itemId || i.id;
        return iKey === rawKey;
      }).reduce((acc: number, cur: any) => acc + (cur.quantity || 1), 0) : 0);
      const reqQty = condition.minQty || condition.itemQuantity || 1;
      return count >= reqQty;
    }

    case 'SWITCH_TAB': {
      if (!condition.tabName) return true;
      const visited = ctx.visitedTabs || flags.visitedTabs || {};
      return flags.activeTab === condition.tabName || flags.currentTab === condition.tabName || !!visited[condition.tabName] || !!flags[`tab_visited_${condition.tabName}`];
    }

    case 'FORM_PARTY':
      return isInParty;

    case 'NOT_IN_PARTY':
      return !isInParty;

    case 'HOLD_TITLE':
      if (!condition.titleId) return true;
      return titles.includes(condition.titleId);

    case 'EQUIP_SKILL':
      if (condition.skillIds && Array.isArray(condition.skillIds)) {
        return condition.skillIds.some(id => equippedSkills.includes(id));
      }
      if (condition.skillId) {
        return equippedSkills.includes(condition.skillId);
      }
      if (condition.numericSkillId) {
        return equippedSkills.includes(String(condition.numericSkillId));
      }
      return equippedSkills.length > 0;

    case 'HOLD_SKILL':
      if (condition.skillIds && Array.isArray(condition.skillIds)) {
        return condition.skillIds.some(id => learnedSkills.includes(id));
      }
      if (condition.skillId) {
        return learnedSkills.includes(condition.skillId);
      }
      if (condition.numericSkillId) {
        return learnedSkills.includes(String(condition.numericSkillId));
      }
      return true;

    case 'COMPLETE_STANDARD_MISSION': {
      if ((ctx.completedMissionsCount || 0) < 1) return false;
      if (condition.missionType && ctx.lastCompletedMissionType !== condition.missionType) {
        return false;
      }
      const completedIds = (ctx as { completedMissionIds?: string[] }).completedMissionIds ?? ctx.completedCommissions ?? [];
      const reqId = condition.commissionId || (condition as { targetKey?: string }).targetKey;
      if (reqId && !completedIds.includes(reqId)) {
        return false;
      }
      return true;
    }

    case 'COMPLETE_QUEST': {
      const qCode = condition.questCode || (condition.numericQuestId ? `Q${condition.numericQuestId}` : undefined);
      if (!qCode) return true;
      const acts = ctx.completedActs || [];
      const quests = ctx.completedQuests || [];
      const numStr = condition.numericQuestId ? String(condition.numericQuestId) : undefined;
      return acts.includes(qCode) || quests.includes(qCode) || (numStr ? acts.includes(numStr) || quests.includes(numStr) : false);
    }

    case 'COMPLETE_COMMISSION': {
      const cId = condition.commissionId || (condition.numericCommissionId ? String(condition.numericCommissionId) : undefined);
      if (!cId) return true;
      const comms = ctx.completedCommissions || [];
      return comms.includes(cId);
    }

    case 'FLAG_EQUALS':
      if (!condition.flagKey) return true;
      return getFlag(flags, condition.flagKey) === condition.expectedValue;

    default:
      return true;
  }
}

/**
 * Evaluates an EventLock definition against the current blackboard context.
 */
export function evaluateEventLock(
  lock: EventLockDefinition | undefined,
  ctx: Partial<EventBlackboardContext> & { inventory?: any[]; characterLevel?: number; hasEquippedGear?: boolean; hasLearnedSkill?: boolean; partyState?: any }
): EventLockEvaluationResult {
  if (!lock) {
    return { isLocked: false };
  }

  let cond = lock.condition;
  if (!cond && (lock as any).lockType) {
    const l = lock as any;
    cond = {
      type: l.lockType,
      npcId: l.targetKey || l.npcId,
      itemId: l.itemId,
      minQty: l.minQty || l.requiredCount,
      minLevel: l.minLevel,
      commissionId: l.commissionId || (l.lockType === 'COMPLETE_STANDARD_MISSION' || l.lockType === 'COMPLETE_COMMISSION' ? l.targetKey : undefined)
    };
  }
  if (!cond) {
    return { isLocked: false };
  }

  const isSatisfied = evaluateAtomicCondition(cond, ctx);

  if (isSatisfied) {
    return { isLocked: false };
  }

  return {
    isLocked: true,
    lockType: cond.type,
    promptText: lock.promptText,
    target: lock.target
  };
}
