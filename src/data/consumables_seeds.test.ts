import { describe, it, expect } from 'vitest';
import { SEEDED_ITEMS, MasterItem } from './items';

describe('Slice 52 (Specifier): Consumables Master Seeds Expansion', () => {
  it('includes standard restoration, cure, buff, and utility consumables', () => {
    const consumables = SEEDED_ITEMS.filter(i => i.itemType === 'CONSUMABLE');
    expect(consumables.length).toBeGreaterThan(0);

    // 1. Recovery
    const hpPotion = consumables.find(c => c.id === 'CS11001');
    expect(hpPotion).toBeDefined();
    expect(hpPotion?.specialEffects).toContain('TRIGGER_HP_LTE_40');

    // 2. Cure
    const cureHerbs = consumables.find(c => c.id === 'CS11002');
    expect(cureHerbs).toBeDefined();

    // 3. Buff
    const stimPotion = consumables.find(c => c.id === 'CS11003');
    expect(stimPotion).toBeDefined();

    // 4. Utility
    const flare = consumables.find(c => c.id === 'CS31003');
    expect(flare).toBeDefined();

    // 5. Arrow ammo
    const arrow = consumables.find(c => c.id === 'CS31004');
    expect(arrow).toBeDefined();
    expect(arrow?.specialEffects).toContain('ARROW_AMMO');
  });
});
