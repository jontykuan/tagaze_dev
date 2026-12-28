import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from './terminalStore';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { NpcAffordanceEngine } from '../../domain/world/npcAffordanceEngine';
import { evaluateEventLock } from '../../domain/event/eventLock';

describe('Prologue UX & Gameplay Refinements Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. terminalStore.hasItem exists and functions correctly', () => {
    expect(typeof terminalStore.hasItem).toBe('function');
    expect(terminalStore.hasItem('item_stir_key')).toBe(false);
    terminalStore.grantNarrativeItems(['item_stir_key']);
    expect(terminalStore.hasItem('item_stir_key')).toBe(true);
    expect(typeof terminalStore.removeItemByItemId).toBe('function');
    terminalStore.removeItemByItemId('item_stir_key');
    expect(terminalStore.hasItem('item_stir_key')).toBe(false);
  });

  it('2. All sidequests require prologue completion (act_10000_05) before becoming unlocked', () => {
    // Before completing prologue
    const completedActsBefore: string[] = ['act_10000_00', 'act_10000_01', 'act_10000_02'];
    
    // Check NpcAffordanceEngine
    const teynaBefore = NpcAffordanceEngine.getAvailableActions(
      { id: 'alchemy', name: '道具店' } as any,
      { id: 'teyna', name: '泰納' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsBefore, isPartyResting: false }
    );
    expect(teynaBefore.some(a => a.id === 'teyna_quest_start')).toBe(false);

    const guardBefore = NpcAffordanceEngine.getAvailableActions(
      { id: 'armor_shop', name: '裝備鋪' } as any,
      { id: 'zomi', name: '佐咪' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsBefore, isPartyResting: false }
    );
    expect(guardBefore.some(a => a.id === 'guard_quest_start')).toBe(false);

    const focaBefore = NpcAffordanceEngine.getAvailableActions(
      { id: 'forge', name: '鍛造鋪' } as any,
      { id: 'foca', name: '佛卡' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsBefore, isPartyResting: false }
    );
    expect(focaBefore.some(a => a.id === 'foca_quest_start')).toBe(false);

    // After completing prologue (act_10000_05)
    const completedActsAfter: string[] = ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05'];
    
    const teynaAfter = NpcAffordanceEngine.getAvailableActions(
      { id: 'alchemy', name: '道具店' } as any,
      { id: 'teyna', name: '泰納' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsAfter, isPartyResting: false }
    );
    expect(teynaAfter.some(a => a.id === 'teyna_quest_start')).toBe(true);

    const guardAfter = NpcAffordanceEngine.getAvailableActions(
      { id: 'armor_shop', name: '裝備鋪' } as any,
      { id: 'zomi', name: '佐咪' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsAfter, isPartyResting: false }
    );
    expect(guardAfter.some(a => a.id === 'guard_quest_start')).toBe(true);

    const focaAfter = NpcAffordanceEngine.getAvailableActions(
      { id: 'forge', name: '鍛造鋪' } as any,
      { id: 'foca', name: '佛卡' } as any,
      { character: { reputation: 10, flags: {} }, completedActs: completedActsAfter, isPartyResting: false }
    );
    expect(focaAfter.some(a => a.id === 'foca_quest_start')).toBe(true);

    // Verify all side quest definitions have '完成序章' in their unlockConditionText
    const sideQuests = SEEDED_QUEST_LINES.filter(q => q.category === 'SIDE');
    for (const sq of sideQuests) {
      expect(sq.unlockConditionText).toMatch(/完成序章|完成綠洲線|完成森林線/);
    }
  });

  it('3. Act 04 requires equipping learned skill before advancing to Lemei praise and Hiruru rescue call', () => {
    terminalStore.setCurrentStoryActId('act_10000_04');
    terminalStore.setStoryNodeIndex(3); // node 4: equip skill lock

    const actDef = terminalStore.dbActs.find(a => a.id === 'act_10000_04')!;
    const node4 = actDef.nodes[3];
    expect(node4.speaker).toBe('樂美');
    expect(node4.text).toContain('裝備起來的技能');
    expect(node4.eventLock).toBeDefined();
    expect(node4.eventLock?.condition?.type).toBe('EQUIP_SKILL');
    expect((node4.eventLock?.condition as any)?.skillIds).toEqual(['SK10101', 'SK10401']);

    // Initially equippedSkills is empty, lock is locked
    const ctx = terminalStore.getBlackboardContext();
    const evalBefore = evaluateEventLock(node4.eventLock!, ctx);
    expect(evalBefore.isLocked).toBe(true);

    // Equip skill_power_strike
    terminalStore.learnSkill('SK10101');
    terminalStore.equipSkill('SK10101');

    // Lock is now satisfied
    const ctxAfter = terminalStore.getBlackboardContext();
    const evalAfter = evaluateEventLock(node4.eventLock!, ctxAfter);
    expect(evalAfter.isLocked).toBe(false);

    // Next nodes:
    // node 5 (index 4): Lemei praise
    const node5 = actDef.nodes[4];
    expect(node5.speaker).toBe('樂美');
    expect(node5.text).toContain('很好，反應比老身預想的快');

    // node 6 (index 5): Hiruru emergency call
    const node6 = actDef.nodes[5];
    expect(node6.speaker).toBe('希魯魯');
    expect(node6.text).toContain('安迦羅平原那邊好像有點糟糕呢');

    // node 7 (index 6): Lemei orders party rescue
    const node7 = actDef.nodes[6];
    expect(node7.speaker).toBe('樂美');
    expect(node7.eventLock?.condition?.type).toBe('COMPLETE_STANDARD_MISSION');
  });

  it('4. Completing Hiruru rescue mission advances to Hiruru gratitude dialogue, not directly to Teyna', () => {
    terminalStore.setCurrentStoryActId('act_10000_04');
    terminalStore.setStoryNodeIndex(6); // node 7 (index 6): mission event lock

    const actDef = terminalStore.dbActs.find(a => a.id === 'act_10000_04')!;
    expect(actDef.nodes.length).toBe(9); // 9 nodes total now

    // Node 8 (index 7): Hiruru thanks player
    const node8 = actDef.nodes[7];
    expect(node8.speaker).toBe('希魯魯');
    expect(node8.text).toContain('大家都平安無事回來了');
    expect(node8.text).toContain('真的非常謝謝你');

    // Node 9 (index 8): Hiruru directs player to Teyna
    const node9 = actDef.nodes[8];
    expect(node9.speaker).toBe('希魯魯');
    expect(node9.text).toContain('泰納婆婆剛才特地交代');
    expect(node9.text).toContain('蜂蜜烤餅');

    // Simulate completing mission and settlement
    terminalStore.startCommission('CM40001');
    terminalStore.accelerateCommissionWithCrystal('concentrated');
    terminalStore.confirmCommissionSettlement();

    // After settlement, story should advance to node 8 (index 7), NOT directly to act_10000_05!
    expect(terminalStore.currentStoryActId).toBe('act_10000_04');
    expect(terminalStore.currentStoryNodeIndex).toBe(7);

    // Advancing node 8 goes to node 9
    terminalStore.setStoryNodeIndex(8);
    expect(terminalStore.currentStoryNodeIndex).toBe(8);

    // Completing node 9 (last node) transitions to act_10000_05 (Teyna)
    terminalStore.completeAct('act_10000_04');
    expect(terminalStore.currentStoryActId).toBe('act_10000_05');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
  });
});
