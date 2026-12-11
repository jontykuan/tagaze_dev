import { describe, it, expect } from 'vitest';
import {
  SEEDED_NPCS,
  SEEDED_FACILITIES,
  resolveCanonicalNpcId,
  findMasterNpc
} from './facilitiesAndNpcs';

describe('facilitiesAndNpcs 2+4+1 Standard and Canonical Resolver', () => {
  it('should enforce 7-character 2+4+1 ID format (NPxxxxV) for seeded NPCs', () => {
    expect(SEEDED_NPCS.length).toBeGreaterThan(0);
    for (const npc of SEEDED_NPCS) {
      expect(npc.id).toMatch(/^NP\d{4}[0-9]$/);
      expect(npc.canonicalId).toBe(npc.id);
      expect(npc.variantIndex).toBeDefined();
    }
  });

  it('should enforce 7-character 2+4+1 ID format for nested facility NPCs', () => {
    for (const facility of SEEDED_FACILITIES) {
      if (facility.npcs) {
        for (const npc of facility.npcs) {
          expect(npc.id).toMatch(/^NP\d{4}[0-9]$/);
          expect(npc.canonicalId).toBe(npc.id);
        }
      }
    }
  });

  it('should resolve legacy 5-char IDs to canonical 7-char IDs', () => {
    expect(resolveCanonicalNpcId('NP001')).toBe('NP50010');
    expect(resolveCanonicalNpcId('NP002')).toBe('NP50020');
    expect(resolveCanonicalNpcId('NP005')).toBe('NP50050');
    expect(resolveCanonicalNpcId('NP05001')).toBe('NP50010');
    expect(resolveCanonicalNpcId('NP05005')).toBe('NP50050');
  });

  it('should resolve canonical 7-char IDs transparently', () => {
    expect(resolveCanonicalNpcId('NP50010')).toBe('NP50010');
    expect(resolveCanonicalNpcId('NP50050')).toBe('NP50050');
  });

  it('should find master NPC using either canonical or legacy ID', () => {
    const byCanonical = findMasterNpc('NP50010');
    expect(byCanonical).toBeDefined();
    expect(byCanonical?.name).toBe('希魯魯');

    const byLegacy = findMasterNpc('NP001');
    expect(byLegacy).toBeDefined();
    expect(byLegacy?.name).toBe('希魯魯');

    const focaLegacy = findMasterNpc('NP005');
    expect(focaLegacy).toBeDefined();
    expect(focaLegacy?.name).toBe('佛卡');
  });
});
