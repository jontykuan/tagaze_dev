import { describe, it, expect } from 'vitest';
import { TalentFusionLiberator, FusionInput } from './talentFusionLiberator';

describe('TalentFusionLiberator (STANDARDS.md 4.4.3 - Cross-Talent Fusion via MT54001 Fairy Gem)', () => {
  it('fuses advanced talent by destroying raw materials and consuming 1 fairy gem (MT54001)', () => {
    const input: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones'],
      ownedTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones', 'talent_dwarf_stout'],
      inventory: [{ id: 'MT54001', count: 1 }, { id: 'potion', count: 3 }]
    };

    const result = TalentFusionLiberator.fuse(input);

    expect(result.success).toBe(true);
    expect(result.fusedTalentId).toBe('talent_dwarf_adamantine_skin');
    expect(result.updatedTalentIds).toEqual(['talent_dwarf_stout', 'talent_dwarf_adamantine_skin']);
    expect(result.updatedInventory.find(i => i.id === 'MT54001')?.count).toBe(0);
  });

  it('fails if missing raw materials, missing MT54001, or holding wrong tier MT52001', () => {
    const inputWrongTier: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin'],
      ownedTalentIds: ['talent_dwarf_iron_skin'],
      inventory: [{ id: 'MT52001', count: 1 }]
    };
    expect(TalentFusionLiberator.fuse(inputWrongTier).success).toBe(false);

    const inputNoGem: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin'],
      ownedTalentIds: ['talent_dwarf_iron_skin'],
      inventory: [{ id: 'potion', count: 3 }]
    };
    expect(TalentFusionLiberator.fuse(inputNoGem).success).toBe(false);

    const inputMissingRaw: FusionInput = {
      targetTalentId: 'talent_dwarf_adamantine_skin',
      rawTalentIds: ['talent_dwarf_iron_skin', 'talent_dwarf_stone_bones'],
      ownedTalentIds: ['talent_dwarf_iron_skin'],
      inventory: [{ id: 'MT54001', count: 1 }]
    };
    expect(TalentFusionLiberator.fuse(inputMissingRaw).success).toBe(false);
  });
});
