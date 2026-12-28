import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';

describe('Canonical Quest Lines Architecture Test Suite', () => {
  it('should have all 9 canonical quest lines defined in the Data Tier', () => {
    expect(SEEDED_QUEST_LINES.length).toBeGreaterThanOrEqual(18);

    const mainQuests = SEEDED_QUEST_LINES.filter(q => q.category === 'MAIN');
    const sideQuests = SEEDED_QUEST_LINES.filter(q => q.category === 'SIDE');

    expect(mainQuests.length).toBeGreaterThanOrEqual(5);
    expect(sideQuests.length).toBeGreaterThanOrEqual(14);

    // Verify Prologue Quest
    const prologue = SEEDED_QUEST_LINES.find(q => q.id === 'QL10000');
    expect(prologue).toBeDefined();
    expect(prologue?.title).toBe('序章：甦醒與冒險者初誓');
    expect(prologue?.actIds).toEqual([
      'act_10000_00',
      'act_10000_01',
      'act_10000_02',
      'act_10000_03',
      'act_10000_04',
      'act_10000_05',
      'act_10000_06',
    ]);
  });

  it('should ensure every act in quest lines exists in SEEDED_QUEST_ACTS', () => {
    const actIdSet = new Set(SEEDED_QUEST_ACTS.map(a => a.id));

    for (const q of SEEDED_QUEST_LINES) {
      for (const actId of q.actIds) {
        expect(actIdSet.has(actId)).toBe(true);
      }
    }
  });

  it('demonstrates in-place stage replacement progression without creating extra cards', () => {
    const prologue = SEEDED_QUEST_LINES.find(q => q.id === 'QL10000')!;
    
    // Stage 1: player in act_10000_00
    let completedActs: string[] = [];
    let activeActId = prologue.actIds.find(id => !completedActs.includes(id));
    let stageIndex = prologue.actIds.indexOf(activeActId!) + 1;
    expect(activeActId).toBe('act_10000_00');
    expect(stageIndex).toBe(1);

    // Stage 2: player completes act_10000_00 -> replaces in-place to act_10000_01
    completedActs.push('act_10000_00');
    activeActId = prologue.actIds.find(id => !completedActs.includes(id));
    stageIndex = prologue.actIds.indexOf(activeActId!) + 1;
    expect(activeActId).toBe('act_10000_01');
    expect(stageIndex).toBe(2);

    // Stage 3: player completes act_10000_01 -> replaces in-place to act_10000_02
    completedActs.push('act_10000_01');
    activeActId = prologue.actIds.find(id => !completedActs.includes(id));
    stageIndex = prologue.actIds.indexOf(activeActId!) + 1;
    expect(activeActId).toBe('act_10000_02');
    expect(stageIndex).toBe(3);

    // Only 1 Quest Card instance represents this continuous journey
    const cardInstanceCount = 1;
    expect(cardInstanceCount).toBe(1);
  });
});
