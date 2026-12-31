import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_ITEMS } from '../../server/db/gameData';

describe('Muscle Forged to Steel (Foca Sidequest) Full Spec Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. S1 (act_side_foca_01): Foca fold-forging requires 12 black iron ore and 12 metal scrap', () => {
    terminalStore.setCurrentStoryActId('act_10104_01');

    // Attempt without enough materials -> fails
    terminalStore.handleStoryChoice('deliver_foca_ore_materials');
    expect(terminalStore.completedActs).not.toContain('act_10104_01');

    // Grant 8 ore, 8 scrap -> fails
    terminalStore.grantNarrativeItems(['MT11001'], SEEDED_ITEMS, 8);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 8);
    terminalStore.handleStoryChoice('deliver_foca_ore_materials');
    expect(terminalStore.completedActs).not.toContain('act_10104_01');

    // Grant remaining 4 ore, 4 scrap -> reaches 12/12
    terminalStore.grantNarrativeItems(['MT11001'], SEEDED_ITEMS, 4);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 4);
    expect(terminalStore.getItemQty('MT11001')).toBe(12);
    expect(terminalStore.getItemQty('MT11004')).toBe(12);

    // Deliver materials -> succeeds!
    terminalStore.handleStoryChoice('deliver_foca_ore_materials');
    expect(terminalStore.completedActs).toContain('act_10104_01');
    expect(terminalStore.currentStoryActId).toBe('act_10104_02');

    // 12 ore and 12 scrap consumed
    expect(terminalStore.getItemQty('MT11001')).toBe(0);
    expect(terminalStore.getItemQty('MT11004')).toBe(0);
  });

  it('2. S2 (act_side_foca_02): Muscle burnout requires 12 beast meat and 12 energy tubers', () => {
    terminalStore.setCurrentStoryActId('act_10104_02');

    // Attempt without enough materials -> fails
    terminalStore.handleStoryChoice('deliver_foca_food_materials');
    expect(terminalStore.completedActs).not.toContain('act_10104_02');

    // Grant 12 meat and 12 tubers
    terminalStore.grantNarrativeItems(['MT31006'], SEEDED_ITEMS, 12);
    terminalStore.grantNarrativeItems(['MT21011'], SEEDED_ITEMS, 12);
    expect(terminalStore.getItemQty('MT31006')).toBe(12);
    expect(terminalStore.getItemQty('MT21011')).toBe(12);

    // Deliver materials -> succeeds!
    terminalStore.handleStoryChoice('deliver_foca_food_materials');
    expect(terminalStore.completedActs).toContain('act_10104_02');
    expect(terminalStore.currentStoryActId).toBe('act_10104_03');

    // 12 meat and 12 tubers consumed
    expect(terminalStore.getItemQty('MT31006')).toBe(0);
    expect(terminalStore.getItemQty('MT21011')).toBe(0);
  });

  it('3. S3 (act_side_foca_03): Mysterious powder from Barney, Beja clinical safety check, Taina feast cooking', () => {
    terminalStore.setCurrentStoryActId('act_10104_03');

    // Step A: Barney gives mysterious powder
    terminalStore.handleStoryChoice('foca_ask_barney_powder');
    expect(terminalStore.inventory.some(i => i.itemId === 'MT91001')).toBe(true);
    expect(terminalStore.currentStoryNodeIndex).toBe(1);

    // Step B: Beja evaluates powder -> converts to safe protein powder
    terminalStore.handleStoryChoice('foca_beja_check_powder');
    expect(terminalStore.inventory.some(i => i.itemId === 'MT91001')).toBe(false);
    expect(terminalStore.inventory.some(i => i.itemId === 'MT91003')).toBe(true);
    expect(terminalStore.currentStoryNodeIndex).toBe(2);

    // Step C: Taina cooks the mega muscle feast
    terminalStore.handleStoryChoice('foca_cook_muscle_feast');
    expect(terminalStore.inventory.some(i => i.itemId === 'MT91003')).toBe(false);
    expect(terminalStore.inventory.some(i => i.itemId === 'CS22001')).toBe(true);
    expect(terminalStore.completedActs).toContain('act_10104_03');
    expect(terminalStore.currentStoryActId).toBe('act_10104_04');
  });

  it('4. S4 (act_side_foca_04): Foca feast feeding, muscle pump hurricane, rewards & prerequisite flags', () => {
    terminalStore.setCurrentStoryActId('act_10104_04');
    terminalStore.character.silver = 500;
    terminalStore.character.exp = 200;
    terminalStore.grantNarrativeItems(['CS22001'], SEEDED_ITEMS, 1);

    // Feed Foca the feast
    terminalStore.handleStoryChoice('foca_feed_feast');

    // Feast consumed
    expect(terminalStore.inventory.some(i => i.itemId === 'CS22001')).toBe(false);

    // Act completed
    expect(terminalStore.completedActs).toContain('act_10104_04');

    // Rewards verified: +1500 silver, +800 EXP
    expect(terminalStore.character.silver).toBe(2000);
    expect(terminalStore.character.exp).toBe(1000);

    // Prerequisite flags for future Kementa-Foca questlines
    expect(terminalStore.character.flags.hundredfold_forging_attempted).toBe(true);
    expect(terminalStore.character.flags.foca_muscle_awakened).toBe(true);
  });
});
