import { describe, it, expect } from 'vitest';
import { EquipmentSlotEngine } from './equipmentSlotEngine';

describe('EquipmentSlotEngine (TDD)', () => {
  it('should map 13 canonical body slots', () => {
    const slots = EquipmentSlotEngine.getBodySlots();
    expect(slots.length).toBe(13);
    expect(slots.map(s => s.key)).toContain('頭上');
    expect(slots.map(s => s.key)).toContain('上身');
    expect(slots.map(s => s.key)).toContain('下身');
    expect(slots.map(s => s.key)).toContain('主手');
    expect(slots.map(s => s.key)).toContain('副手');
  });

  it('normalizes legacy 右手/左手 to 主手/副手 transparently', () => {
    const equipped = [
      {
        id: 'inv_sword_1',
        itemId: 'item_starter_sword',
        equippedSlot: '右手'
      }
    ];
    const itemDefs = [
      {
        id: 'item_starter_sword',
        name: '開鋒短劍',
        occupiesSlots: ['主手']
      }
    ];
    const item = EquipmentSlotEngine.getEquippedItemForSlot('主手', equipped, itemDefs as any);
    expect(item?.name).toBe('開鋒短劍');
  });

  it('should resolve item occupying both 上身 and 下身 (robe)', () => {
    const equipped = [
      {
        id: 'inv_robe_1',
        itemId: 'AR04001',
        equippedSlot: '上身'
      }
    ];

    const itemDefs = [
      {
        id: 'AR04001',
        name: '粗布探險便服',
        occupiesSlots: ['上身', '下身']
      }
    ];

    const slotTop = EquipmentSlotEngine.getEquippedItemForSlot('上身', equipped, itemDefs as any);
    const slotBottom = EquipmentSlotEngine.getEquippedItemForSlot('下身', equipped, itemDefs as any);

    expect(slotTop?.name).toBe('粗布探險便服');
    expect(slotBottom?.name).toBe('粗布探險便服');
  });
});