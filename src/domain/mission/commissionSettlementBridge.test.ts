import { describe, it, expect } from 'vitest';
import { CommissionSettlementBridge, SettlementDelta, TownCharacterSnapshot } from './commissionSettlementBridge';

describe('CommissionSettlementBridge (Slice 6 - Settlement Delta Ledger)', () => {
  it('applies delta cumulatively without overwriting existing town equipment or untouched fields', () => {
    const initialCharacter: TownCharacterSnapshot = {
      id: 'char_001',
      silver: 50,
      exp: 100,
      equippedItems: { head: 'iron_helm', armor: 'steel_plate' },
      inventory: [{ id: 'potion_spare', count: 1 }],
      marks: { might: 1, endur: 0, mercy: 0, aware: 0, labor: 2, foison: 0 }
    };

    const delta: SettlementDelta = {
      silverDelta: 100,
      expDelta: 200,
      marksDelta: { might: 2, foison: 3 },
      lootItems: [{ id: 'scorpion_tail', count: 2 }],
      returnedConsumables: [{ id: 'MT21014', count: 1 }]
    };

    const settled = CommissionSettlementBridge.applyDelta(initialCharacter, delta);

    expect(settled.silver).toBe(150);
    expect(settled.exp).toBe(300);
    expect(settled.marks.might).toBe(3);
    expect(settled.marks.foison).toBe(3);
    expect(settled.marks.labor).toBe(2);
    expect(settled.equippedItems).toEqual(initialCharacter.equippedItems);
    expect(settled.inventory).toContainEqual({ id: 'potion_spare', count: 1 });
    expect(settled.inventory).toContainEqual({ id: 'scorpion_tail', count: 2 });
    expect(settled.inventory).toContainEqual({ id: 'MT21014', count: 1 });
  });
});
