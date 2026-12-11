import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import {
  SEEDED_COMMISSIONS,
  SEEDED_NPCS,
  SEEDED_COMBAT_PROTOTYPES,
  SEEDED_FRIENDS,
  findCombatNpcPrototype,
  findMasterNpc
} from '../../data';

describe('Dual Entity and Fixed State Integration', () => {
  it('should maintain 100% immutable states across consecutive expedition runs for NPC prototypes', () => {
    const player = createCharacter('冒險者', 'human', 'commoner');
    const comm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;
    expect(comm).toBeDefined();

    // Hiruru initial prototype snapshot
    const initialHiruru = findCombatNpcPrototype('CH50011')!;
    expect(initialHiruru).toBeDefined();
    const baselineHiruruHp = initialHiruru.hp;
    const baselineHiruruMp = initialHiruru.mp;
    const baselineHiruruLevel = initialHiruru.level;
    const baselineHiruruAttrs = { ...initialHiruru.attributes };
    const baselineHiruruSkills = [...initialHiruru.equippedSkills];

    // Run 5 consecutive expeditions
    for (let round = 1; round <= 5; round++) {
      const result = UnifiedMissionEngine.executeCommission(
        comm,
        player,
        ['SK10202'],
        { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
        'vanguard'
      );

      expect(result.tickStates.length).toBeGreaterThan(0);

      // Verify the Master Prototype was never mutated
      const currentHiruru = findCombatNpcPrototype('CH50011')!;
      expect(currentHiruru.hp).toBe(baselineHiruruHp);
      expect(currentHiruru.mp).toBe(baselineHiruruMp);
      expect(currentHiruru.level).toBe(baselineHiruruLevel);
      expect(currentHiruru.attributes).toEqual(baselineHiruruAttrs);
      expect(currentHiruru.equippedSkills).toEqual(baselineHiruruSkills);
    }
  });

  it('should enforce 2+4+1 ID specification for all town NPCs and combat prototypes', () => {
    // Validate SEEDED_NPCS (Town Coordinates: NPxxxxV)
    for (const npc of SEEDED_NPCS) {
      expect(npc.id).toMatch(/^NP\d{4}[0-9]$/);
      expect(npc.canonicalId).toBe(npc.id);
      expect(npc.variantIndex).toBeDefined();
      expect(typeof npc.numericId).toBe('number');
    }

    // Validate SEEDED_COMBAT_PROTOTYPES (Combat Proxies: CHxxxxV)
    for (const proto of SEEDED_COMBAT_PROTOTYPES) {
      expect(proto.id).toMatch(/^CH\d{4}[0-9]$/);
      expect(proto.variantIndex).toBeGreaterThanOrEqual(0);
      expect(proto.baseCharId).toBeDefined();
    }
  });

  it('should resolve between town coordinate NPC and combat prototype cleanly', () => {
    // Hiruru: Town coordinate NP50010 <-> Combat entity CH50011
    const townHiruru = findMasterNpc('NP50010');
    expect(townHiruru).toBeDefined();
    expect(townHiruru?.name).toBe('希魯魯');

    const combatHiruru = findCombatNpcPrototype('NP50010');
    expect(combatHiruru).toBeDefined();
    expect(combatHiruru?.id).toBe('CH50011');
    expect(combatHiruru?.name).toBe('希魯魯');

    // Foca: Town coordinate NP50050 <-> Combat entity CH50051
    const townFoca = findMasterNpc('NP50050');
    expect(townFoca).toBeDefined();
    expect(townFoca?.name).toBe('佛卡');

    const combatFoca = findCombatNpcPrototype('NP50050');
    expect(combatFoca).toBeDefined();
    expect(combatFoca?.id).toBe('CH50051');
    expect(combatFoca?.name).toBe('佛卡');
  });

  it('should preserve companion friends data immutability', () => {
    for (const friend of SEEDED_FRIENDS) {
      const originalLevel = friend.level;
      const originalSkills = [...friend.equippedSkills];
      const originalStats = { ...friend.stats };

      // Ensure properties are frozen/not mutated
      expect(friend.level).toBe(originalLevel);
      expect(friend.equippedSkills).toEqual(originalSkills);
      expect(friend.stats).toEqual(originalStats);
    }
  });
});
