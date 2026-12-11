import { describe, it, expect } from 'vitest';
import { TalentFusionLiberator, FusionInput } from './talentFusionLiberator';

describe('TalentFusionLiberator (Slice 14 - Advanced Talent Fusion via Fairy Crystal)', () => {
  it('fuses advanced talent by destroying raw materials and consuming 1 fairy crystal', () => {
    const input: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones'],
      ownedTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones', 'talent_dwarf_stout'],
      inventory: [{ id: 'MT52001', count: 1 }, { id: 'potion', count: 3 }]
    };

    const result = TalentFusionLiberator.fuse(input);

    expect(result.success).toBe(true);
    expect(result.fusedTalentId).toBe('talent_dwarf_adamantine_skin');
    expect(result.updatedTalentIds).toEqual(['talent_dwarf_stout', 'talent_dwarf_adamantine_skin']);
    expect(result.updatedInventory.find(i => i.id === 'MT52001')?.count).toBe(0);
  });

  it('fails if missing raw materials or fairy crystal', () => {
    const inputNoCrystal: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin'],
      ownedTalentIds: ['talent_dwarf_iron_skin'],
      inventory: [{ id: 'potion', count: 3 }]
    };
    expect(TalentFusionLiberator.fuse(inputNoCrystal).success).toBe(false);

    const inputMissingRaw: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones'],
      ownedTalentIds: ['talent_dwarf_iron_skin'],
      inventory: [{ id: 'MT52001', count: 1 }]
    };
    expect(TalentFusionLiberator.fuse(inputMissingRaw).success).toBe(false);
  });
});
