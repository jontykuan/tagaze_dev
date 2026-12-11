import { describe, it, expect } from 'vitest';
import { canEquipItem, CharacterAttributesInput } from './equipmentValidator';
import { MasterItem } from '../../data/items';

describe('Slice 47 (Specifier): Equipment Requirements Validator', () => {
  const baseChar: CharacterAttributesInput = {
    level: 5,
    attributes: { STR: 16, DEX: 12, AGI: 14, INT: 10, VIT: 12, SPR: 10, LUK: 10 }
  };

  it('allows equipping when character satisfies both level and 7-attribute requirements', () => {
    const item: MasterItem = {
      id: 'sword_req_test',
      name: '良鋼長劍',
      itemType: 'WEAPON',
      tier: 1,
      priceSilver: 300,
      weight: 4,
      requirements: { level: 3, attributes: { STR: 14 } },
      description: '需要力量14的長劍'
    };

    const res = canEquipItem(baseChar, item);
    expect(res.isValid).toBe(true);
  });

  it('rejects equipping when character level is below requirement', () => {
    const item: MasterItem = {
      id: 'high_lvl_item',
      name: '高級輕甲',
      itemType: 'ARMOR',
      tier: 2,
      priceSilver: 800,
      weight: 5,
      requirements: { level: 10 },
      description: '需要等級10'
    };

    const res = canEquipItem(baseChar, item);
    expect(res.isValid).toBe(false);
    expect(res.reason).toBe('LEVEL_TOO_LOW');
  });

  it('rejects equipping when any of the 7-attributes are below requirement', () => {
    const item: MasterItem = {
      id: 'heavy_axe',
      name: '巨斧',
      itemType: 'WEAPON',
      tier: 2,
      priceSilver: 900,
      weight: 8,
      requirements: { attributes: { STR: 20 } },
      description: '需要力量20'
    };

    const res = canEquipItem(baseChar, item);
    expect(res.isValid).toBe(false);
    expect(res.reason).toBe('ATTRIBUTE_REQUIREMENT_UNMET');
  });
});
