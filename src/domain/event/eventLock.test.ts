import { describe, it, expect } from 'vitest';
import {
  evaluateAtomicCondition,
  evaluateEventLock,
  EventLockDefinition,
  EventBlackboardContext
} from './eventLock';
import { createCharacter } from '../character/character';

describe('Universal Atomic Event Lock Engine (Zero Hardcode)', () => {
  const dummyChar = createCharacter('Hero', 'human', 'noble');

  const baseContext: EventBlackboardContext = {
    character: dummyChar,
    completedActs: ['act_00'],
    inventoryItemIds: ['item_potion'],
    inventoryItemCounts: { item_potion: 3, item_wood: 10 },
    equippedItemIds: ['item_sword'],
    equippedSkills: ['SK10102'],
    learnedSkills: ['SK10102', 'SK30102'],
    titles: ['title_novice_adventurer'],
    flags: { talked_to_totoro_act01: true, sewer_unlocked: true },
    visitedNpcs: { barney: true, hiruru: true },
    isInParty: true,
    completedMissionsCount: 1,
    lastCompletedMissionType: 'gather'
  };

  it('should evaluate TALK_NPC correctly', () => {
    expect(evaluateAtomicCondition({ type: 'TALK_NPC', npcId: 'barney' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'TALK_NPC', npcId: 'unknown_npc' }, baseContext)).toBe(false);
  });

  it('should evaluate EQUIP_GEAR correctly', () => {
    expect(evaluateAtomicCondition({ type: 'EQUIP_GEAR' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'EQUIP_GEAR', itemId: 'item_sword' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'EQUIP_GEAR', itemId: 'item_axe' }, baseContext)).toBe(false);
  });

  it('should evaluate LEVEL_GTE and LEVEL_LTE correctly', () => {
    expect(evaluateAtomicCondition({ type: 'LEVEL_GTE', minLevel: 1 }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'LEVEL_GTE', minLevel: 5 }, baseContext)).toBe(false);
    expect(evaluateAtomicCondition({ type: 'LEVEL_LTE', maxLevel: 2 }, baseContext)).toBe(true);
  });

  it('should evaluate HOLD_ITEM quantity correctly', () => {
    expect(evaluateAtomicCondition({ type: 'HOLD_ITEM', itemId: 'item_potion', itemQuantity: 2 }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'HOLD_ITEM', itemId: 'item_potion', itemQuantity: 5 }, baseContext)).toBe(false);
  });

  it('should evaluate FORM_PARTY and HOLD_TITLE correctly', () => {
    expect(evaluateAtomicCondition({ type: 'FORM_PARTY' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'HOLD_TITLE', titleId: 'title_novice_adventurer' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'HOLD_TITLE', titleId: 'title_legend' }, baseContext)).toBe(false);
  });

  it('should evaluate EQUIP_SKILL and HOLD_SKILL correctly', () => {
    expect(evaluateAtomicCondition({ type: 'EQUIP_SKILL', skillId: 'SK10102' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'HOLD_SKILL', skillId: 'SK30102' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'HOLD_SKILL', skillId: 'skill_meteor' }, baseContext)).toBe(false);
  });

  it('should evaluate COMPLETE_STANDARD_MISSION correctly', () => {
    expect(evaluateAtomicCondition({ type: 'COMPLETE_STANDARD_MISSION', missionType: 'gather' }, baseContext)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'COMPLETE_STANDARD_MISSION', missionType: 'hunt' }, baseContext)).toBe(false);
  });

  it('should evaluate full EventLockDefinition and return target metadata when locked', () => {
    const lock: EventLockDefinition = {
      id: 'lock_visit_totoro',
      condition: { type: 'TALK_NPC', npcId: 'totoro' },
      target: { district: 'lower', facilityId: 'tavern', npcId: 'totoro', npcName: '多多羅' },
      promptText: '請前往【[action] -> 下城區 -> 公會酒館】與公會長多多羅對話！'
    };

    const res = evaluateEventLock(lock, baseContext);
    expect(res.isLocked).toBe(true);
    expect(res.lockType).toBe('TALK_NPC');
    expect(res.promptText).toContain('多多羅');
    expect(res.target?.facilityId).toBe('tavern');
  });

  it('should handle partial or missing context gracefully without throwing includes error', () => {
    const partialCtx: any = {
      completedActs: ['act_02'],
      visitedNpcs: { foca: true },
    };
    const equipLock: EventLockDefinition = {
      id: 'lock_act03_equip_gear',
      condition: { type: 'EQUIP_GEAR', itemIds: ['WP01001', 'AR04001'] },
      promptText: '請前往 [menu] -> [equip] 穿戴裝備。'
    };

    expect(() => evaluateEventLock(equipLock, partialCtx)).not.toThrow();
    const res = evaluateEventLock(equipLock, partialCtx);
    expect(res.isLocked).toBe(true);
  });

  it('should evaluate REPUTATION_GTE and REPUTATION_LTE correctly', () => {
    const repChar = { ...dummyChar, reputation: 5 };
    const ctx = { ...baseContext, character: repChar };
    expect(evaluateAtomicCondition({ type: 'REPUTATION_GTE', minReputation: 3 }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'REPUTATION_GTE', minReputation: 10 }, ctx)).toBe(false);
    expect(evaluateAtomicCondition({ type: 'REPUTATION_LTE', maxReputation: 5 }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'REPUTATION_LTE', maxReputation: 4 }, ctx)).toBe(false);
  });

  it('should evaluate COMPLETE_QUEST and COMPLETE_COMMISSION with numeric IDs and codes', () => {
    const ctx = {
      ...baseContext,
      completedActs: ['act_00', 'Q10000'],
      completedQuests: ['Q10001'],
      completedCommissions: ['40101', 'CM40201']
    };

    expect(evaluateAtomicCondition({ type: 'COMPLETE_QUEST', numericQuestId: 10000 }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'COMPLETE_QUEST', questCode: 'Q10001' }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'COMPLETE_QUEST', numericQuestId: 10002 }, ctx)).toBe(false);

    expect(evaluateAtomicCondition({ type: 'COMPLETE_COMMISSION', numericCommissionId: 40101 }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'COMPLETE_COMMISSION', commissionId: 'CM40201' }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'COMPLETE_COMMISSION', numericCommissionId: 40102 }, ctx)).toBe(false);
  });

  it('should evaluate FLAG_EQUALS using canonical flag format', () => {
    const ctx = {
      ...baseContext,
      flags: {
        NPC_5005_FORGE_ARMOR_UNLOCKED: true,
        SYS_STIR_SECRET_UNLOCKED: true
      }
    };

    // Query canonical flag when canonical is stored
    expect(evaluateAtomicCondition({ type: 'FLAG_EQUALS', flagKey: 'NPC_5005_FORGE_ARMOR_UNLOCKED', expectedValue: true }, ctx)).toBe(true);
    expect(evaluateAtomicCondition({ type: 'FLAG_EQUALS', flagKey: 'SYS_STIR_SECRET_UNLOCKED', expectedValue: true }, ctx)).toBe(true);

    // Mismatch expected value
    expect(evaluateAtomicCondition({ type: 'FLAG_EQUALS', flagKey: 'SYS_STIR_SECRET_UNLOCKED', expectedValue: false }, ctx)).toBe(false);
  });
});

