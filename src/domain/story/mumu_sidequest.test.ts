import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_ITEMS, SEEDED_SKILLS, SEEDED_FACILITIES } from '../../server/db/gameData';

describe('Holy Worries (Sister Mumu) Sidequest Full Spec Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. Prerequisite verification: requires reputation >= 5 and completed prologue (act_10000_05)', () => {
    // 1-A: Neither satisfied
    terminalStore.character.reputation = 2;
    terminalStore.handleStoryChoice('mumu_quest_smell');
    expect(terminalStore.currentStoryActId).not.toBe('act_10102_01');

    // 1-B: Only reputation satisfied
    terminalStore.character.reputation = 5;
    terminalStore.handleStoryChoice('mumu_quest_smell');
    expect(terminalStore.currentStoryActId).not.toBe('act_10102_01');

    // 1-C: Both satisfied -> triggers act_side_mumu_01
    terminalStore.completedActs.push('act_10000_05');
    terminalStore.handleStoryChoice('mumu_quest_smell');
    expect(terminalStore.currentStoryActId).toBe('act_10102_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
  });

  it('2. Beat 1 (act_side_mumu_01): completes and progresses to Beja in infirmary (act_side_mumu_02)', () => {
    terminalStore.character.reputation = 5;
    terminalStore.completedActs.push('act_10000_05');
    terminalStore.handleStoryChoice('mumu_quest_smell');

    // Progress through nodes
    terminalStore.setStoryNodeIndex(3);
    terminalStore.completeAct('act_10102_01');

    expect(terminalStore.completedActs).toContain('act_10102_01');
    expect(terminalStore.currentStoryActId).toBe('act_10102_02');
  });

  it('3. Beat 2 (act_side_mumu_02): material verification and delivery of ant acid, slime ball, potion, and lake grass', () => {
    terminalStore.setCurrentStoryActId('act_10102_02');

    // Choose dialogue option
    terminalStore.handleStoryChoice('mumu_beja_blame_friend');
    expect(terminalStore.currentStoryNodeIndex).toBe(1);

    // Try delivering without materials -> fails
    terminalStore.handleStoryChoice('deliver_sobering_materials');
    expect(terminalStore.completedActs).not.toContain('act_10102_02');
    expect(terminalStore.inventory.some(i => i.itemId === 'CS11007')).toBe(false);

    // Grant 4 required materials
    terminalStore.grantNarrativeItems([
      'MT41005',
      'MT41004',
      'CS11001',
      'MT21005'
    ]);
    expect(terminalStore.inventory.filter(i => ['MT41005', 'MT41004', 'CS11001', 'MT21005'].includes(i.itemId)).length).toBe(4);

    // Deliver materials
    terminalStore.handleStoryChoice('deliver_sobering_materials');

    // 4 materials consumed
    expect(terminalStore.inventory.some(i => i.itemId === 'MT41005')).toBe(false);
    expect(terminalStore.inventory.some(i => i.itemId === 'MT21005')).toBe(false);

    // Special sobering potion received
    const potionInv = terminalStore.inventory.find(i => i.itemId === 'CS11007');
    expect(potionInv).toBeDefined();

    // Verify item description exact match
    const potionDef = SEEDED_ITEMS.find(i => i.id === 'CS11007');
    expect(potionDef?.description).toBe('這東西真的有效嗎？');

    // Act progressed to act_side_mumu_03
    expect(terminalStore.completedActs).toContain('act_10102_02');
    expect(terminalStore.currentStoryActId).toBe('act_10102_03');
  });

  it('4. Beat 3 & 4 (act_side_mumu_03 & 04): emergency watering, Beja scolding, and Mumu holy skills unlocked', () => {
    terminalStore.setCurrentStoryActId('act_10102_03');

    // Complete act_side_mumu_03
    terminalStore.completeAct('act_10102_03');
    expect(terminalStore.currentStoryActId).toBe('act_10102_04');

    // Complete act_side_mumu_04 (Finale)
    terminalStore.completeAct('act_10102_04');
    expect(terminalStore.completedActs).toContain('act_10102_04');
    expect(terminalStore.character.flags.mumu_training_unlocked).toBe(true);

    // Verify holy skills present in master database
    const mumuSkills = SEEDED_SKILLS.filter(s => s.trainer === '穆姆修女');
    expect(mumuSkills.map(s => s.name)).toContain('治療');
    expect(mumuSkills.map(s => s.name)).toContain('庇護');
    expect(mumuSkills.map(s => s.name)).toContain('恩典');
    expect(mumuSkills.map(s => s.name)).toContain('淨化');
  });
});
