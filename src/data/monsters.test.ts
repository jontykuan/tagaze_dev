import { describe, it, expect } from 'vitest';
import {
  MasterMonster,
  SEEDED_MONSTERS,
  SEEDED_MONSTER_RECORDS,
  SEEDED_MONSTER_DROPS,
  SEEDED_MONSTER_REGIONS,
  findMasterMonster
} from './monsters';
import {
  findMasterItem,
  SEEDED_ITEM_RECORDS,
  SEEDED_ITEM_OCCUPIED_SLOTS,
  SEEDED_ITEM_ATTRIBUTE_MODIFIERS,
  SEEDED_ITEM_SPECIAL_EFFECTS
} from './items';
import { SEEDED_COMMISSIONS } from './commissions';

describe('Slice 51 & Relational 3NF Monster/Item Database Verification', () => {
  it('defines structured MasterMonster with corpseHarvestTable and zero direct defeat drops', () => {
    const hare: MasterMonster = {
      id: 'token_raging_hare_1',
      name: '狂暴野兔',
      race: '野獸',
      level: 1,
      baseHp: 60,
      baseAtk: 8,
      corpseHarvestTable: [
        { itemId: 'MT31007', weight: 60, requiredSkillTag: 'skinning' },
        { itemId: 'MT31008', weight: 40, requiredSkillTag: 'anatomy' }
      ]
    };

    expect(hare.corpseHarvestTable.length).toBe(2);
    expect(hare.corpseHarvestTable[0].requiredSkillTag).toBe('skinning');
    expect((hare as unknown as Record<string, unknown>).directDrops).toBeUndefined();
  });

  it('provides SEEDED_MONSTERS containing 25+ regional monsters with harvest tables and zero size property', () => {
    expect(SEEDED_MONSTERS).toBeDefined();
    expect(SEEDED_MONSTERS.length).toBeGreaterThanOrEqual(25);
    for (const m of SEEDED_MONSTERS) {
      expect(m.id).toMatch(/^MO\d{5}$/);
    }
    const hare = SEEDED_MONSTERS.find((m) => m.id === 'MO11001' || (m as any).tokenId === 'token_raging_hare_1');
    expect(hare).toBeDefined();
    expect(hare?.corpseHarvestTable.length).toBeGreaterThan(0);

    const thiefRat = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO11002');
    expect(thiefRat?.name).toBe('竊鼠');

    const sewerRat = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO17001');
    expect(sewerRat?.name).toBe('溝鼠');

    const scorpionBoss = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO24002');
    expect(scorpionBoss?.name).toBe('帝王蠍');

    const crab = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO33001');
    expect(crab?.name).toBe('青鉗蟹');

    const bear = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO32002');
    expect(bear?.name).toBe('暴熊');

    const wasp = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO25001');
    expect(wasp?.name).toBe('赤針蜂');

    const spider = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO26001');
    expect(spider?.name).toBe('穴居蜘蛛');

    for (const m of SEEDED_MONSTERS) {
      expect((m as unknown as Record<string, unknown>).size).toBeUndefined();
      expect((m as unknown as Record<string, unknown>).combatRole).toBeUndefined();
      expect(m.canonicalId).toMatch(/^MO\d{5}$/);
      expect(m.element).toBeDefined();
      expect(m.regionIds?.length).toBeGreaterThan(0);
    }
  });

  it('Slice 17: shares species+part drops across wolf/insect subspecies with rare drop weight gradient', () => {
    const forestWolf = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO31001');
    const alphaWolf = SEEDED_MONSTERS.find((m) => m.canonicalId === 'MO32001');
    expect(forestWolf).toBeDefined();
    expect(alphaWolf).toBeDefined();

    expect(forestWolf?.corpseHarvestTable.some((e) => e.itemId === 'MT31001')).toBe(true);
    expect(alphaWolf?.corpseHarvestTable.some((e) => e.itemId === 'MT31001')).toBe(true);

    const baseRare = forestWolf?.corpseHarvestTable.find((e) => e.itemId === 'MT32010')?.weight ?? 0;
    const alphaRare = alphaWolf?.corpseHarvestTable.find((e) => e.itemId === 'MT32010')?.weight ?? 0;
    expect(alphaRare).toBeGreaterThan(baseRare);
  });

  it('enforces RDBMS 3NF relational integrity on SEEDED_MONSTER_RECORDS, SEEDED_MONSTER_DROPS, and SEEDED_MONSTER_REGIONS', () => {
    const canonicalIds = new Set<string>();
    const tokenIds = new Set<string>();

    for (const rec of SEEDED_MONSTER_RECORDS) {
      expect(rec.canonicalId).toMatch(/^MO\d{5}$/);
      expect(canonicalIds.has(rec.canonicalId)).toBe(false);
      canonicalIds.add(rec.canonicalId);

      expect(tokenIds.has(rec.tokenId)).toBe(false);
      tokenIds.add(rec.tokenId);

      // Spectrum scalar sum invariants
      const dmgSum = rec.damageSpectrumS + rec.damageSpectrumB + rec.damageSpectrumP + rec.damageSpectrumM;
      const defSum = rec.defenseSpectrumD + rec.defenseSpectrumMD;
      expect(dmgSum).toBe(100);
      expect(defSum).toBe(100);

      // Every monster must have at least 1 species-exclusive drop in SEEDED_MONSTER_DROPS
      const drops = SEEDED_MONSTER_DROPS.filter((d) => d.monsterCanonicalId === rec.canonicalId);
      expect(drops.length).toBeGreaterThanOrEqual(2);
      expect(drops.some((d) => d.isSpeciesExclusive)).toBe(true);

      // Every monster must have at least 1 region spawn in SEEDED_MONSTER_REGIONS
      const regions = SEEDED_MONSTER_REGIONS.filter((r) => r.monsterCanonicalId === rec.canonicalId);
      expect(regions.length).toBeGreaterThanOrEqual(1);
    }

    // Foreign key verification on SEEDED_MONSTER_DROPS -> SEEDED_ITEMS
    for (const drop of SEEDED_MONSTER_DROPS) {
      expect(canonicalIds.has(drop.monsterCanonicalId)).toBe(true);
      const itemById = findMasterItem(drop.itemId);
      const itemByCanonical = findMasterItem(drop.itemCanonicalId);
      expect(itemById).toBeDefined();
      expect(itemByCanonical).toBeDefined();
    }

    // Material naming philosophy verification
    expect(findMasterItem('MT31017')?.name).toBe('水鳥羽毛');
    expect(findMasterItem('MT32010')?.name).toBe('狼的鬃毛');
    expect(findMasterItem('WP01001')?.name).toBe('新兵短劍');
  });

  it('resolves every revealedMonsters token across all SEEDED_COMMISSIONS via findMasterMonster', () => {
    for (const comm of SEEDED_COMMISSIONS) {
      for (const phase of comm.phases ?? []) {
        for (const tokenKey of phase.spawnMatrix.revealedMonsters ?? []) {
          const resolved = findMasterMonster(tokenKey);
          expect(resolved, `Unresolved commission monster token: ${tokenKey} in ${comm.id}`).toBeDefined();
        }
      }
    }
  });

  it('projects normalized 3NF relational tables for items (SEEDED_ITEM_RECORDS and child tables)', () => {
    expect(SEEDED_ITEM_RECORDS.length).toBeGreaterThan(80);
    const itemIdSet = new Set(SEEDED_ITEM_RECORDS.map((r) => r.itemId));

    for (const slotRec of SEEDED_ITEM_OCCUPIED_SLOTS) {
      expect(itemIdSet.has(slotRec.itemId)).toBe(true);
    }
    for (const attrRec of SEEDED_ITEM_ATTRIBUTE_MODIFIERS) {
      expect(itemIdSet.has(attrRec.itemId)).toBe(true);
    }
    for (const effRec of SEEDED_ITEM_SPECIAL_EFFECTS) {
      expect(itemIdSet.has(effRec.itemId)).toBe(true);
    }
  });

  it('Issue #3: provides E/D commission lootTable and monster corpse drop sources for hard leather (MT31005) and metal scrap (MT11004)', () => {
    const edComms = SEEDED_COMMISSIONS.filter((c) => c.rank === 'E' || c.rank === 'D');
    const hasCommDrop = (itemId: string) =>
      edComms.some((c) => (c.lootTable ?? []).some((l) => l.itemId === itemId));
    expect(hasCommDrop('MT31005')).toBe(true);
    expect(hasCommDrop('MT11004')).toBe(true);
    expect(hasCommDrop('MT31006')).toBe(true);
    expect(hasCommDrop('MT21011')).toBe(true);
    expect(hasCommDrop('MT11001')).toBe(true);
    expect(hasCommDrop('MT41005')).toBe(true);

    expect(SEEDED_MONSTER_DROPS.some((d) => d.itemId === 'MT31005' && d.monsterCanonicalId === 'MO12002')).toBe(true);
    expect(SEEDED_MONSTER_DROPS.some((d) => d.itemId === 'MT11004' && d.monsterCanonicalId === 'MO62001')).toBe(true);
  });
});
