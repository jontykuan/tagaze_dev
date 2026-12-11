import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';

describe('Ticket 04: Shop Purchase Pricing & Drawer Filtering', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('rejects purchase and leaves silver untouched when silver is insufficient', async () => {
    // T0 short sword WP01001 costs priceSilver: 45
    terminalStore.character.silver = 30;
    const ok = await terminalStore.buyItem('WP01001', 1, 45);

    expect(ok).toBe(false);
    expect(terminalStore.character.silver).toBe(30);
    expect(terminalStore.hasItem('WP01001')).toBe(false);
  });

  it('deducts priceSilver and deposits item when silver is sufficient', async () => {
    terminalStore.character.silver = 100;
    const ok = await terminalStore.buyItem('WP01001', 1, 45);

    expect(ok).toBe(true);
    expect(terminalStore.character.silver).toBe(55);
    expect(terminalStore.hasItem('WP01001')).toBe(true);
  });

  it('uses item.priceSilver over fallback 450 when priceOverride is omitted', async () => {
    terminalStore.character.silver = 100;
    // CS11001 Life Potion has priceSilver: 30
    const ok = await terminalStore.buyShopItem('CS11001', 1);

    expect(ok).toBe(true);
    expect(terminalStore.character.silver).toBe(70);
    expect(terminalStore.hasItem('CS11001')).toBe(true);
  });
});
