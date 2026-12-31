import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_ITEMS, SEEDED_SKILLS, SEEDED_COMMISSIONS, SEEDED_QUEST_LINES } from '../../server/db/gameData';

describe('New 3 Sidequests Integration Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  describe('Q10106: Teyna Herb Collection', () => {
    it('handles first handin with high reward and subsequent handin with reduced reward', () => {
      terminalStore.character.silver = 0;
      terminalStore.character.exp = 0;
      terminalStore.character.reputation = 0;

      // Add 100 flowers
      terminalStore.grantNarrativeItems(['MT21001'], SEEDED_ITEMS, 100);
      expect(terminalStore.getItemQty('MT21001')).toBe(100);

      terminalStore.setCurrentStoryActId('act_10106_01');
      terminalStore.handleStoryChoice('teyna_herb_repeat_handin');

      expect(terminalStore.character.silver).toBe(1200);
      expect(terminalStore.character.exp).toBe(300);
      expect(terminalStore.character.reputation).toBe(3);
      expect(terminalStore.inventory.some(i => i.itemId === 'CS21001')).toBe(true);
      expect(terminalStore.character.flags.teyna_herb_repeat_count).toBe(1);
      expect(terminalStore.completedActs).toContain('act_10106_01');

      // Second handin
      terminalStore.grantNarrativeItems(['MT21001'], SEEDED_ITEMS, 100);
      terminalStore.handleStoryChoice('teyna_herb_repeat_handin');
      expect(terminalStore.character.silver).toBe(1500); // 1200 + 300
      expect(terminalStore.character.exp).toBe(380); // 300 + 80
      expect(terminalStore.character.reputation).toBe(4); // 3 + 1
      expect(terminalStore.character.flags.teyna_herb_repeat_count).toBe(2);
    });

    it('accepts 5 Dawnstar Tears (MT21004) per handin after Issue #3 rebalance', () => {
      terminalStore.character.silver = 0;
      terminalStore.character.exp = 0;
      terminalStore.character.reputation = 0;

      terminalStore.grantNarrativeItems(['MT21004'], SEEDED_ITEMS, 4);
      terminalStore.setCurrentStoryActId('act_10106_01');
      terminalStore.handleStoryChoice('teyna_herb_repeat_handin');
      expect(terminalStore.completedActs).not.toContain('act_10106_01');

      terminalStore.grantNarrativeItems(['MT21004'], SEEDED_ITEMS, 1);
      terminalStore.handleStoryChoice('teyna_herb_repeat_handin');
      expect(terminalStore.completedActs).toContain('act_10106_01');
      expect(terminalStore.getItemQty('MT21004')).toBe(0);
      expect(terminalStore.character.silver).toBe(1200);
    });
  });

  describe('Q10107: City Guard Supply', () => {
    it('progresses smoothly through all 4 stages to completion', () => {
      terminalStore.character.silver = 0;
      terminalStore.character.exp = 0;
      terminalStore.character.reputation = 0;
      terminalStore.setCurrentStoryActId('act_10107_01');

      // S1 -> S2
      terminalStore.handleStoryChoice('to_act_10107_02');
      expect(terminalStore.currentStoryActId).toBe('act_10107_02');

      // S2 -> S3
      terminalStore.handleStoryChoice('guard_supply_submit_materials');
      expect(terminalStore.currentStoryActId).toBe('act_10107_03');

      // S3 -> S4
      terminalStore.handleStoryChoice('guard_supply_dispatch_escort');
      expect(terminalStore.currentStoryActId).toBe('act_10107_04');

      // S4 finish
      terminalStore.handleStoryChoice('guard_supply_finish');
      expect(terminalStore.character.silver).toBe(1500);
      expect(terminalStore.character.exp).toBe(600);
      expect(terminalStore.character.reputation).toBe(30);
      expect(terminalStore.completedActs).toContain('act_10107_04');
    });
  });

  describe('Q10101 Phase 2: Barbary Necklace Continuation', () => {
    it('Route A: Heist -> Clue -> Duel -> Sanai Resolution', () => {
      terminalStore.character.flags = { ...(terminalStore.character.flags || {}), pigeon_hideout_unlocked: true };
      terminalStore.setCurrentStoryActId('act_10101_08a');

      terminalStore.handleStoryChoice('barbary_dispatch_heist');
      expect(terminalStore.currentStoryActId).toBe('act_10101_09a');

      terminalStore.handleStoryChoice('to_act_10101_10a');
      expect(terminalStore.currentStoryActId).toBe('act_10101_10a');

      terminalStore.handleStoryChoice('barbary_clue_green');
      expect(terminalStore.character.flags.quinby_clue_correct).toBe(true);
      expect(terminalStore.currentStoryActId).toBe('act_10101_11a');

      terminalStore.handleStoryChoice('barbary_dispatch_duel');
      expect(terminalStore.currentStoryActId).toBe('act_10101_12a');

      terminalStore.handleStoryChoice('barbary_duel_settle');
      expect(terminalStore.character.flags.barbary_duel_victory).toBe(true);
      expect(terminalStore.currentStoryActId).toBe('act_10101_13a');

      terminalStore.handleStoryChoice('barbary_phase2_finish');
      expect(terminalStore.character.flags.barbary_necklace_phase2_completed).toBe(true);
      expect(terminalStore.completedActs).toContain('act_10101_13a');
    });

    it('Route B: Mansion Invitation -> Escort -> Hideout Open -> Clue -> Sanai Resolution', () => {
      terminalStore.setCurrentStoryActId('act_10101_08b');

      terminalStore.handleStoryChoice('barbary_dispatch_mansion_escort');
      expect(terminalStore.currentStoryActId).toBe('act_10101_09b');

      terminalStore.handleStoryChoice('to_act_10101_10b');
      expect(terminalStore.currentStoryActId).toBe('act_10101_10b');

      terminalStore.handleStoryChoice('barbary_open_pigeon_hideout');
      expect(terminalStore.character.flags.pigeon_hideout_unlocked).toBe(true);
      expect(terminalStore.currentStoryActId).toBe('act_10101_11b');

      terminalStore.handleStoryChoice('barbary_clue_green');
      expect(terminalStore.character.flags.quinby_clue_correct).toBe(true);
      expect(terminalStore.currentStoryActId).toBe('act_10101_12b');

      terminalStore.handleStoryChoice('to_act_10101_13b');
      expect(terminalStore.currentStoryActId).toBe('act_10101_13b');

      terminalStore.handleStoryChoice('barbary_phase2_finish');
      expect(terminalStore.character.flags.barbary_necklace_phase2_completed).toBe(true);
      expect(terminalStore.completedActs).toContain('act_10101_13b');
    });
  });

  describe('Master Data Registries Verification', () => {
    it('contains new items and skills in master seeds', () => {
      expect(SEEDED_ITEMS.some(i => i.id === 'MT21001')).toBe(true);
      expect(SEEDED_ITEMS.some(i => i.id === 'CS21001')).toBe(true);
      expect(SEEDED_SKILLS.some(s => s.id === 'SK10403')).toBe(true);
      expect(SEEDED_SKILLS.some(s => s.id === 'SK30301')).toBe(true);
      expect(SEEDED_SKILLS.some(s => s.id === 'SK30302')).toBe(true);
      expect(SEEDED_COMMISSIONS.some(c => c.id === 'CM40302')).toBe(true);
      expect(SEEDED_COMMISSIONS.some(c => c.id === 'CM40303')).toBe(true);
      expect(SEEDED_COMMISSIONS.some(c => c.id === 'CM40304')).toBe(true);
      expect(SEEDED_COMMISSIONS.some(c => c.id === 'CM40305')).toBe(true);
      expect(SEEDED_QUEST_LINES.some(q => q.id === 'QL20106')).toBe(true);
      expect(SEEDED_QUEST_LINES.some(q => q.id === 'QL20107')).toBe(true);
    });
  });
});
