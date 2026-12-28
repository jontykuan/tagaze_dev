import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_QUEST_ACTS, SEEDED_FACILITIES, SEEDED_SKILLS } from '../../server/db/gameData';

describe('Barbary Family Necklace Sidequest (S1 ~ S7) Full Spec Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.character.silver = 10000;
  });

  it('S1: grants [皮皮幫信物] item_pigeon_token upon node completion', () => {
    terminalStore.setCurrentStoryActId('act_10101_01');
    expect(terminalStore.inventory.some(i => i.itemId === 'AR13001')).toBe(false);

    // Advance to node 2 (0-indexed: 3rd node with grantedItems)
    terminalStore.setStoryNodeIndex(2);
    expect(terminalStore.inventory.some(i => i.itemId === 'AR13001')).toBe(true);
  });

  it('S6: borrows strange knife for 5,000 silver deposit', () => {
    terminalStore.character.silver = 6000;
    terminalStore.setCurrentStoryActId('act_10101_06');

    terminalStore.handleStoryChoice('borrow_strange_knife');

    expect(terminalStore.character.silver).toBe(4000);
    expect(terminalStore.character.flags.foca_knife_deposit_paid).toBe(true);
    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(true);
    expect(terminalStore.currentStoryActId).toBe('act_10101_07');
  });

  it('S7 - Branch 1: give knife -> loses knife and unlocks pigeon hideout', () => {
    terminalStore.character.silver = 10000;
    terminalStore.handleStoryChoice('borrow_strange_knife');
    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(true);

    terminalStore.handleStoryChoice('barbary_branch_give_knife');

    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(false);
    expect(terminalStore.character.flags.pigeon_hideout_unlocked).toBe(true);
    expect(terminalStore.character.flags.pigeon_hideout_closed).toBe(false);
    expect(terminalStore.completedActs).toContain('act_10101_07');
  });

  it('S7 - Branch 2-A: fight Quinby then go to hideout -> loses knife and unlocks hideout', () => {
    terminalStore.character.silver = 10000;
    terminalStore.handleStoryChoice('borrow_strange_knife');

    // First fight Quinby
    terminalStore.handleStoryChoice('barbary_branch_fight_quinby');
    expect(terminalStore.currentStoryNodeIndex).toBe(1);

    // Then choose 2-A
    terminalStore.handleStoryChoice('barbary_branch_go_hideout');

    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(false);
    expect(terminalStore.character.flags.pigeon_hideout_unlocked).toBe(true);
    expect(terminalStore.character.flags.pigeon_hideout_closed).toBe(false);
    expect(terminalStore.completedActs).toContain('act_10101_07');
  });

  it('S7 - Branch 2-B: fight Quinby then return to mansion -> keeps knife, temporarily closes hideout, earns reward & skill, and gets Foca refund', () => {
    terminalStore.character.silver = 10000;
    terminalStore.handleStoryChoice('borrow_strange_knife');
    expect(terminalStore.character.silver).toBe(8000);

    // Fight Quinby
    terminalStore.handleStoryChoice('barbary_branch_fight_quinby');

    // Choose 2-B (Return to mansion)
    terminalStore.handleStoryChoice('barbary_branch_return_mansion');

    // 1. Knife is retained
    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(true);

    // 2. 5,000 silver reward received (8000 + 5000 = 13000)
    expect(terminalStore.character.silver).toBe(13000);

    // 3. Skill [忠誠] granted
    const learnedSkills = ((terminalStore.character as any).learnedSkills ?? []) as string[];
    expect(learnedSkills.includes('SK20108') || terminalStore.character.skills?.['SK20108'] === 1).toBe(true);

    // 4. Germien knight training unlocked
    expect(terminalStore.character.flags.germien_training_unlocked).toBe(true);

    // 5. User rule: Pigeon Hideout is TEMPORARILY CLOSED
    expect(terminalStore.character.flags.pigeon_hideout_closed).toBe(true);

    // 6. Return knife to Foca: full 2,000 silver deposit refunded (13000 + 2000 = 15000)
    terminalStore.handleStoryChoice('foca_refund_knife_deposit');
    expect(terminalStore.character.silver).toBe(15000);
    expect(terminalStore.inventory.some(i => i.itemId === 'WP02901')).toBe(false);
    expect(terminalStore.character.flags.foca_knife_deposit_refunded).toBe(true);
  });

  it('SEEDED_FACILITIES: contains noble mansion with Germien training and pigeon hideout with Quinby', () => {
    const noble = SEEDED_FACILITIES.find(f => f.id === 'FC00107' || f.id === 'noble_mansion');
    expect(noble).toBeDefined();
    const germien = noble?.npcs?.find(n => n.id === 'NP50140' || n.id === 'NP05014' || n.legacyId === 'NP05014' || n.id === 'germien');
    expect(germien?.services?.some(s => s.id === 'train_knight')).toBe(true);

    const hideout = SEEDED_FACILITIES.find(f => f.id === 'FC00111' || f.id === 'pigeon_hideout');
    expect(hideout).toBeDefined();
    const quinby = hideout?.npcs?.find(n => n.id === 'NP50150' || n.id === 'NP05015' || n.legacyId === 'NP05015' || n.id === 'quinby');
    expect(quinby?.services?.some(s => s.id === 'train_thief')).toBe(true);
  });
});
