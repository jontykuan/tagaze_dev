import { describe, it, expect } from 'vitest';
import { CorpseTokenSpawner, DefeatedHostile } from './corpseTokenSpawner';

describe('CorpseTokenSpawner (Slice 11 - Immediate Corpse Resource Generation)', () => {
  it('converts defeated hostile into unharvested corpse resource token', () => {
    const defeated: DefeatedHostile = {
      id: 'mob_sand_scorpion_1',
      name: '沙蠍',
      speciesId: 'sand_scorpion',
      corpseLootTableId: 'loot_scorpion_carcass'
    };

    const corpse = CorpseTokenSpawner.spawnCorpse(defeated);

    expect(corpse.id).toBe('corpse_mob_sand_scorpion_1');
    expect(corpse.name).toBe('沙蠍殘骸');
    expect(corpse.harvested).toBe(false);
    expect(corpse.corpseLootTableId).toBe('loot_scorpion_carcass');
  });
});
