import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from './terminalStore';
import { COMMISSION_WIPE_REST_MS, HILULU_TONIC_COST_SILVER } from '../../domain/config/gameConfig';

describe('Hilulu Nutrient Tonic Gauntlet', () => {
  beforeEach(() => {
    terminalStore.character = {
      id: 'char_test',
      name: '測試冒險者',
      silver: 200,
      level: 1
    } as any;
    terminalStore.setPartyRestUntil(Date.now() + COMMISSION_WIPE_REST_MS);
  });

  it('deducts 100 silver and removes rest cooldown on success', () => {
    expect(terminalStore.isPartyResting()).toBe(true);
    const ok = terminalStore.drinkHiluluNutrientTonic();
    expect(ok).toBe(true);
    expect(terminalStore.character?.silver).toBe(100);
    expect(terminalStore.isPartyResting()).toBe(false);
  });

  it('rejects purchase and preserves cooldown if silver is insufficient', () => {
    terminalStore.character!.silver = 50;
    const ok = terminalStore.drinkHiluluNutrientTonic();
    expect(ok).toBe(false);
    expect(terminalStore.character?.silver).toBe(50);
    expect(terminalStore.isPartyResting()).toBe(true);
  });
});
