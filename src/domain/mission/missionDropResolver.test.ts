import { describe, it, expect } from 'vitest';
import {
  extractPartyHarvestSkills,
  convertMonsterDropsToEntries,
  resolveMissionHarvestDrops
} from './missionDropResolver';
import { evaluateCorpseHarvest } from './corpseHarvestConverter';
import { SEEDED_MONSTER_DROPS } from '../../data/monsters';
import { SEEDED_SKILLS } from '../../data/skills';

describe('wiring-01b: missionDropResolver', () => {
  it('Scenario 1: party with SK50107 (harvest_corpse) receives monster drops on defeat', () => {
    const sampleDrop = SEEDED_MONSTER_DROPS[0];
    const monsterId = sampleDrop.monsterCanonicalId;
    const monsterDropItemIds = SEEDED_MONSTER_DROPS
      .filter((d) => d.monsterCanonicalId === monsterId)
      .map((d) => d.itemId);

    const harvestSkills = extractPartyHarvestSkills(['SK50107'], SEEDED_SKILLS);
    const harvestEval = evaluateCorpseHarvest(harvestSkills);
    expect(harvestEval.lootAllowed).toBe(true);

    const drops = resolveMissionHarvestDrops({
      defeatedMonsterIds: [monsterId],
      gatheredResourceItemIds: [],
      partySkillIds: ['SK50107'],
      rolls: [0, 0, 0]
    });

    expect(drops.length).toBeGreaterThanOrEqual(1);
    expect(drops.some((d) => monsterDropItemIds.includes(d.itemId))).toBe(true);
  });

  it('Scenario 2: party without harvest_corpse skill receives zero corpse drops', () => {
    const sampleDrop = SEEDED_MONSTER_DROPS[0];
    const monsterId = sampleDrop.monsterCanonicalId;

    const harvestSkills = extractPartyHarvestSkills([], SEEDED_SKILLS);
    const harvestEval = evaluateCorpseHarvest(harvestSkills);
    expect(harvestEval.lootAllowed).toBe(false);

    const drops = resolveMissionHarvestDrops({
      defeatedMonsterIds: [monsterId],
      gatheredResourceItemIds: [],
      partySkillIds: [],
      rolls: [0, 0, 0]
    });

    expect(drops).toEqual([]);
  });

  it('grants +1 bonus quantity per gathered resource when party equips gather_resource skill (SK50102)', () => {
    const drops = resolveMissionHarvestDrops({
      defeatedMonsterIds: [],
      gatheredResourceItemIds: ['MT11002', 'MT21001'],
      partySkillIds: ['SK50102'],
      rolls: [0, 0, 0]
    });

    expect(drops).toEqual([
      { itemId: 'MT11002', quantity: 1, source: 'gather_resource' },
      { itemId: 'MT21001', quantity: 1, source: 'gather_resource' }
    ]);
  });

  it('converts CorpseHarvestEntry weight deterministically to baseDropRatePermille', () => {
    const entries = convertMonsterDropsToEntries([
      { itemId: 'MT31001', weight: 1 },
      { itemId: 'MT31002', weight: 50 },
      { itemId: 'MT31003', weight: 120 }
    ]);
    expect(entries).toEqual([
      { itemId: 'MT31001', baseDropRatePermille: 50 },
      { itemId: 'MT31002', baseDropRatePermille: 500 },
      { itemId: 'MT31003', baseDropRatePermille: 1000 }
    ]);
  });
});
