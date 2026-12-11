import { describe, it, expect } from 'vitest';
import { openStarterSupplyBox } from './supplyBoxOpener';

describe('supplyBoxOpener (Slice 19)', () => {
  it('opens item_starter_supply_box into multiple starter potions and herbs', () => {
    const res = openStarterSupplyBox('CS90001');
    expect(res.success).toBe(true);
    expect(res.consumedBoxId).toBe('CS90001');
    expect(res.grantedItems.length).toBeGreaterThanOrEqual(2);
    expect(res.grantedItems).toEqual(
      expect.arrayContaining([
        { itemId: 'CS11001', quantity: 2 },
        { itemId: 'CS11004', quantity: 2 }
      ])
    );
  });

  it('supports canonical ID CS90001 and rejects non-supply-box items', () => {
    expect(openStarterSupplyBox('CS90001').success).toBe(true);
    expect(openStarterSupplyBox('CS11001').success).toBe(false);
  });
});
