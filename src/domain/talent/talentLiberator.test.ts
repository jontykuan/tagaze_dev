import { describe, it, expect } from 'vitest';
import { TalentLiberator, LiberationInput } from './talentLiberator';

describe('TalentLiberator (Slice 13 - Basic Talent Liberation via Fairy Dust)', () => {
  it('unlocks basic talent by consuming 1 fairy dust when experience requirement is satisfied', () => {
    const input: LiberationInput = {
      talentId: 'talent_dwarf_stout',
      isRequirementMet: true,
      inventory: [{ id: 'MT51001', count: 2 }, { id: 'potion', count: 5 }]
    };

    const result = TalentLiberator.liberate(input);

    expect(result.success).toBe(true);
    expect(result.unlockedTalentId).toBe('talent_dwarf_stout');
    expect(result.updatedInventory.find(i => i.id === 'MT51001')?.count).toBe(1);
  });

  it('fails if requirement not met or fairy dust missing', () => {
    const inputNoDust: LiberationInput = {
      talentId: 'talent_dwarf_stout',
      isRequirementMet: true,
      inventory: [{ id: 'potion', count: 5 }]
    };
    expect(TalentLiberator.liberate(inputNoDust).success).toBe(false);

    const inputNotMet: LiberationInput = {
      talentId: 'talent_dwarf_stout',
      isRequirementMet: false,
      inventory: [{ id: 'MT51001', count: 2 }]
    };
    expect(TalentLiberator.liberate(inputNotMet).success).toBe(false);
  });
});
