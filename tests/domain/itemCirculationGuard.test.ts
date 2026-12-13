import { describe, it, expect } from 'vitest';
import { SEEDED_ITEMS, type MasterItem } from '../../src/data/items';
import { assertItemCirculationAllowed } from '../../src/domain/item/circulationGuard';

describe('11a: Item Circulation Flags & Guard', () => {
  it('seeds CS99001 with strict paid-item circulation flags', () => {
    const item = SEEDED_ITEMS.find((entry) => entry.id === 'CS99001');
    expect(item).toBeDefined();
    expect(item?.name).toBe('海寧根之淚');
    expect(item?.auctionable).toBe(false);
    expect(item?.mailable).toBe(false);
    expect(item?.sellableToShop).toBe(false);
    expect(item?.droppable).toBe(false);
    expect(item?.storable).toBe(true);
    expect(item?.boundOnAcquire).toBe(true);
    expect(item?.acquisition).toBe('official_store_only');
  });

  it('blocks auction, mail, and shop_sell for CS99001 while allowing storage', () => {
    const item = SEEDED_ITEMS.find((entry) => entry.id === 'CS99001') as MasterItem;
    expect(assertItemCirculationAllowed(item, 'auction').allowed).toBe(false);
    expect(assertItemCirculationAllowed(item, 'mail').allowed).toBe(false);
    expect(assertItemCirculationAllowed(item, 'shop_sell').allowed).toBe(false);
    expect(assertItemCirculationAllowed(item, 'storage').allowed).toBe(true);
  });

  it('defaults undefined circulation flags to allowed for regular items', () => {
    const regularItem: MasterItem = {
      id: 'TEST001',
      name: 'Test Item',
      itemType: 'CONSUMABLE',
      tier: 1,
      priceSilver: 10,
      weight: 1,
      description: 'Regular item without circulation flags.',
    };
    expect(assertItemCirculationAllowed(regularItem, 'auction').allowed).toBe(true);
    expect(assertItemCirculationAllowed(regularItem, 'mail').allowed).toBe(true);
    expect(assertItemCirculationAllowed(regularItem, 'shop_sell').allowed).toBe(true);
    expect(assertItemCirculationAllowed(regularItem, 'storage').allowed).toBe(true);
  });
});
