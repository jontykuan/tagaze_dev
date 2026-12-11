import { describe, it, expect } from 'vitest';
import { evaluateAutoConsumable, TriggerContext } from './autoConsumableEngine';
import { MasterItem } from '../../data/items';

describe('Slice 50 (Specifier): Auto Consumable Engine in Non-Active Steps', () => {
  const potion: MasterItem = {
    id: 'potion_hp_small',
    name: '小型治癒藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 50,
    weight: 1,
    specialEffects: ['TRIGGER_HP_LTE_40', 'RESTORE_HP_50'],
    description: '恢復50HP'
  };

  it('triggers consumable when target condition is satisfied and returns micro actionGaugeCost', () => {
    const ctx: TriggerContext = {
      currentHp: 30,
      maxHp: 100,
      hasDebuff: false
    };

    const res = evaluateAutoConsumable(ctx, [potion]);
    expect(res.triggered).toBe(true);
    expect(res.usedItemId).toBe('potion_hp_small');
    expect(res.actionGaugeCost).toBe(10);
  });

  it('does not trigger consumable when condition is not satisfied', () => {
    const ctx: TriggerContext = {
      currentHp: 80,
      maxHp: 100,
      hasDebuff: false
    };

    const res = evaluateAutoConsumable(ctx, [potion]);
    expect(res.triggered).toBe(false);
    expect(res.usedItemId).toBeUndefined();
  });
});
