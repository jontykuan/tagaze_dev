import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from './terminalStore';
import { SEEDED_QUEST_ACTS } from '../../server/db/gameData';

describe('Starter Progression Bugfixes: Single Starter Items & Lemei Skill Learning', () => {
  beforeEach(() => {
    terminalStore.reset();
  });

  it('guarantees Act 03 Node 3 grants exactly ONE copy of starter weapon and armor', () => {
    // 1. Advance to Act 03
    terminalStore.completeAct('act_10000_00');
    terminalStore.completeAct('act_10000_01');
    terminalStore.completeAct('act_10000_02');

    expect(terminalStore.currentStoryActId).toBe('act_10000_03');

    // 2. Set node index to Node 3 (index 2: Foca grants gear)
    terminalStore.setStoryNodeIndex(2);

    // Check inventory
    const daggers = terminalStore.inventory.filter(i => i.itemId === 'WP01001');
    const tunics = terminalStore.inventory.filter(i => i.itemId === 'AR04001');

    expect(daggers.length).toBe(1);
    expect(daggers[0].quantity).toBe(1);
    expect(tunics.length).toBe(1);
    expect(tunics[0].quantity).toBe(1);

    // 3. Simulate component remounting / re-granting check
    terminalStore.checkAndGrantCurrentNodeItems();
    terminalStore.checkAndGrantCurrentNodeItems();

    const daggersAfter = terminalStore.inventory.filter(i => i.itemId === 'WP01001');
    const tunicsAfter = terminalStore.inventory.filter(i => i.itemId === 'AR04001');

    expect(daggersAfter.length).toBe(1);
    expect(daggersAfter[0].quantity).toBe(1);
    expect(tunicsAfter.length).toBe(1);
    expect(tunicsAfter[0].quantity).toBe(1);
  });

  it('successfully learns skill and advances story when choosing Lemei skill in Act 04 Node 3', () => {
    // 1. Setup Act 04 on Node 3 (index 2: Lemei choices)
    terminalStore.setCurrentStoryActId('act_10000_04');
    terminalStore.setStoryNodeIndex(2);

    expect(terminalStore.currentStoryActId).toBe('act_10000_04');
    expect(terminalStore.currentStoryNodeIndex).toBe(2);
    expect(terminalStore.learnedSkills).not.toContain('SK10101');

    // 2. Select choice 'SK10101' ([強擊])
    terminalStore.handleStoryChoice('SK10101');

    // 3. Verify skill is learned and story advanced to Node 4 (index 3)
    expect(terminalStore.learnedSkills).toContain('SK10101');
    expect(terminalStore.currentStoryNodeIndex).toBe(3);

    // 4. In Node 4, eventLock is lock_act04_equip_skill requiring EQUIP_SKILL
    const act04 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_04')!;
    const node4 = act04.nodes[3];
    expect(node4.eventLock?.id).toBe('lock_act04_equip_skill');

    // 5. Equipping the learned skill unlocks the lock and advances
    const equipped = terminalStore.toggleEquipSkill('SK10101');
    expect(equipped).toBe(true);
    expect(terminalStore.equippedSkills.some(e => e.skillId === 'SK10101')).toBe(true);
  });
});
