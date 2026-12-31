import { describe, it, expect } from 'vitest';
import {
  PHYSICAL_MITIGATION_K,
  MAGICAL_MITIGATION_K,
  extractCombatAffixesFromItems,
  applySmoothMitigation,
  resolveParticipantDefense,
  resolveSpectrumCombatDamage
} from './itemAffixAdapter';
import { TickPipeline } from '../engine/pipeline';
import { PhaseTokenPool } from '../pool/tokenPool';
import type { MasterItem } from '../../data/items';
import type { ParticipantPlan } from '../engine/types';

function makeWeapon(id: string, baseAtk: number, critBonus?: number): MasterItem {
  return {
    id,
    name: `測試武器_${id}`,
    itemType: 'WEAPON',
    tier: 1,
    priceSilver: 100,
    weight: 5,
    baseValue: baseAtk,
    baseAtk,
    damageSpectrum: { S: 100, B: 0, P: 0, M: 0 },
    ...(critBonus !== undefined ? { advancedModifiers: { critBonus } } : {}),
    description: '測試用武器'
  };
}

function makePlan(overrides: Partial<ParticipantPlan> = {}): ParticipantPlan {
  return {
    characterId: 'char_c1',
    name: 'CombatTester',
    role: 'vanguard',
    actions: ['combat'],
    drawCapacity: 2,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    stats: { STR: 10, AGI: 10, VIT: 10, INT: 10, DEX: 10, LUK: 10, SPR: 10 },
    equippedItemIds: [],
    ...overrides
  };
}

describe('wiring-05: combat spectrum, smooth mitigation & affix adapter', () => {
  it('Scenario 1: physical attack 100 against 4000 DEF deals exactly 50 damage (k = 4000)', () => {
    expect(PHYSICAL_MITIGATION_K).toBe(4000);
    expect(applySmoothMitigation(100, 4000, 'physical')).toBe(50);
  });

  it('Scenario 2: magical attack 100 against 1000 MDEF deals exactly 50 damage (k = 1000)', () => {
    expect(MAGICAL_MITIGATION_K).toBe(1000);
    expect(applySmoothMitigation(100, 1000, 'magical')).toBe(50);
  });

  it('extractCombatAffixesFromItems maps baseAtk, baseDef, and positive critBonus', () => {
    const items: MasterItem[] = [
      makeWeapon('WP_TEST_1', 20, 0.15),
      {
        id: 'AR_TEST_1',
        name: '測試護甲',
        itemType: 'ARMOR',
        tier: 1,
        priceSilver: 100,
        weight: 8,
        baseValue: 100,
        baseDef: 35,
        defenseSpectrum: { D: 80, MD: 20 },
        advancedModifiers: { critBonus: 0 },
        description: '測試護甲'
      }
    ];
    const affixes = extractCombatAffixesFromItems(items);
    expect(affixes).toEqual([
      { type: 'FLAT_ATTACK', value: 20 },
      { type: 'INC_PHYSICAL_DMG', value: 0.15 },
      { type: 'FLAT_ARMOR', value: 35 }
    ]);

    const defProfile = resolveParticipantDefense(items);
    expect(defProfile).toEqual({ def: 80, mdef: 20 });
  });

  it('Scenario 3: armed participant (baseAtk = 20) deals strictly higher damage than unarmed in TickPipeline', () => {
    const sword = makeWeapon('WP_ATK20', 20);

    const runWithEquipment = (equippedItemIds: string[]): number => {
      const pool = new PhaseTokenPool();
      pool.addToken({
        id: 'enemy_dummy',
        category: 'entity',
        subType: 'enemy_normal',
        name: '木樁魔偶',
        hp: 500,
        maxHp: 500,
        attackPower: 0
      });
      const plan = makePlan({ equippedItemIds });
      TickPipeline.executeTick({
        tickIndex: 1,
        totalTicks: 1,
        phaseId: 'phase_1',
        pool,
        participants: [plan],
        itemsDb: [sword]
      });
      const dummy = pool.getEntityTokens().find((e) => e.id === 'enemy_dummy')!;
      return 500 - (dummy.hp ?? 500);
    };

    const unarmedDamage = runWithEquipment([]);
    const armedDamage = runWithEquipment(['WP_ATK20']);

    expect(unarmedDamage).toBeGreaterThanOrEqual(1);
    expect(armedDamage).toBeGreaterThan(unarmedDamage);
  });

  it('resolveSpectrumCombatDamage clamps final damage to >= 1 on extreme defense', () => {
    const dmg = resolveSpectrumCombatDamage({
      baseAttack: 10,
      role: 'vanguard',
      stats: { STR: 5, AGI: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      equippedItems: [],
      targetDef: 999999,
      targetMdef: 999999
    });
    expect(dmg).toBeGreaterThanOrEqual(1);
  });
});
