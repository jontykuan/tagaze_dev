/**
 * Monsters Master Seed Data (RDBMS 3NF Normalized Tables + Hydrated Runtime View)
 */

export type MonsterRace =
  | '野獸'
  | '昆蟲'
  | '植物'
  | '無機物'
  | '水棲'
  | '爬蟲'
  | '亞人'
  | '人形';

export type MonsterElement =
  | 'neutral'
  | 'earth'
  | 'water'
  | 'fire'
  | 'wind'
  | 'poison'
  | 'dark'
  | 'holy';

// =============================================================
// 1. RDBMS 3NF Normalized Relational Tables
// =============================================================

export interface MonsterRecord {
  canonicalId: string; // PK: MO + [1位種族碼][1位屬性碼][3位流水號]
  tokenId: string; // Unique Runtime Token Key
  name: string;
  race: MonsterRace;
  element: MonsterElement;
  level: number;
  baseHp: number;
  baseAtk: number;
  damageSpectrumS: number;
  damageSpectrumB: number;
  damageSpectrumP: number;
  damageSpectrumM: number;
  defenseSpectrumD: number;
  defenseSpectrumMD: number;
}

export interface MonsterDropRecord {
  id: string; // PK: MD00001..
  monsterCanonicalId: string; // FK -> MonsterRecord.canonicalId
  itemId: string; // FK -> MasterItem.id or canonicalId
  itemCanonicalId: string; // FK -> MasterItem.canonicalId
  weight: number;
  requiredSkillTag?: string;
  isSpeciesExclusive: boolean;
}

export interface MonsterRegionSpawnRecord {
  id: string; // PK: MR00001..
  monsterCanonicalId: string; // FK -> MonsterRecord.canonicalId
  regionId: string; // FK -> Region ID
  spawnWeight: number;
}

export interface MonsterTokenAliasRecord {
  aliasKey: string; // PK: e.g. 'token_grub', 'token_sand_scorpion'
  monsterCanonicalId: string; // FK -> MonsterRecord.canonicalId
}

export const SEEDED_MONSTER_RECORDS: MonsterRecord[] = [
  // --- 聖都安迦羅平原 (ankala_plains) ---
  {
    canonicalId: 'MO11001',
    tokenId: 'token_raging_hare_1',
    name: '狂暴野兔',
    race: '野獸',
    element: 'neutral',
    level: 1,
    baseHp: 60,
    baseAtk: 8,
    damageSpectrumS: 20,
    damageSpectrumB: 50,
    damageSpectrumP: 30,
    damageSpectrumM: 0,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  },
  {
    canonicalId: 'MO11003',
    tokenId: 'token_hare_1',
    name: '野兔',
    race: '野獸',
    element: 'neutral',
    level: 1,
    baseHp: 50,
    baseAtk: 7,
    damageSpectrumS: 15,
    damageSpectrumB: 55,
    damageSpectrumP: 30,
    damageSpectrumM: 0,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  },
  {
    canonicalId: 'MO11004',
    tokenId: 'token_rat_1',
    name: '田鼠',
    race: '野獸',
    element: 'neutral',
    level: 1,
    baseHp: 45,
    baseAtk: 6,
    damageSpectrumS: 20,
    damageSpectrumB: 0,
    damageSpectrumP: 80,
    damageSpectrumM: 0,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },
  {
    canonicalId: 'MO22002',
    tokenId: 'token_caterpillar_1',
    name: '毛蟲',
    race: '昆蟲',
    element: 'earth',
    level: 1,
    baseHp: 55,
    baseAtk: 6,
    damageSpectrumS: 0,
    damageSpectrumB: 40,
    damageSpectrumP: 30,
    damageSpectrumM: 30,
    defenseSpectrumD: 65,
    defenseSpectrumMD: 35
  },
  {
    canonicalId: 'MO12001',
    tokenId: 'token_boar_piglet_1',
    name: '野豬崽',
    race: '野獸',
    element: 'earth',
    level: 2,
    baseHp: 95,
    baseAtk: 13,
    damageSpectrumS: 0,
    damageSpectrumB: 80,
    damageSpectrumP: 20,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO12002',
    tokenId: 'token_wild_boar_1',
    name: '野豬',
    race: '野獸',
    element: 'earth',
    level: 4,
    baseHp: 220,
    baseAtk: 25,
    damageSpectrumS: 10,
    damageSpectrumB: 60,
    damageSpectrumP: 30,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },

  // --- 聖都安迦羅地下水渠 (ankala_sewers) ---
  {
    canonicalId: 'MO11002',
    tokenId: 'token_thief_rat_1',
    name: '竊鼠',
    race: '野獸',
    element: 'neutral',
    level: 2,
    baseHp: 90,
    baseAtk: 12,
    damageSpectrumS: 25,
    damageSpectrumB: 0,
    damageSpectrumP: 75,
    damageSpectrumM: 0,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },
  {
    canonicalId: 'MO17001',
    tokenId: 'token_sewer_rat_1',
    name: '溝鼠',
    race: '野獸',
    element: 'dark',
    level: 3,
    baseHp: 125,
    baseAtk: 16,
    damageSpectrumS: 25,
    damageSpectrumB: 0,
    damageSpectrumP: 65,
    damageSpectrumM: 10,
    defenseSpectrumD: 70,
    defenseSpectrumMD: 30
  },
  {
    canonicalId: 'MO23001',
    tokenId: 'token_leech_1',
    name: '水蛭',
    race: '昆蟲',
    element: 'water',
    level: 3,
    baseHp: 135,
    baseAtk: 14,
    damageSpectrumS: 0,
    damageSpectrumB: 10,
    damageSpectrumP: 60,
    damageSpectrumM: 30,
    defenseSpectrumD: 60,
    defenseSpectrumMD: 40
  },
  {
    canonicalId: 'MO53001',
    tokenId: 'token_mud_slime_1',
    name: '爛泥怪',
    race: '無機物',
    element: 'water',
    level: 4,
    baseHp: 190,
    baseAtk: 15,
    damageSpectrumS: 0,
    damageSpectrumB: 50,
    damageSpectrumP: 0,
    damageSpectrumM: 50,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO17002',
    tokenId: 'token_poison_bat_1',
    name: '毒蝠',
    race: '野獸',
    element: 'dark',
    level: 4,
    baseHp: 110,
    baseAtk: 19,
    damageSpectrumS: 10,
    damageSpectrumB: 0,
    damageSpectrumP: 50,
    damageSpectrumM: 40,
    defenseSpectrumD: 60,
    defenseSpectrumMD: 40
  },
  {
    canonicalId: 'MO22003',
    tokenId: 'token_worker_ant_1',
    name: '工蟻',
    race: '昆蟲',
    element: 'earth',
    level: 4,
    baseHp: 140,
    baseAtk: 17,
    damageSpectrumS: 20,
    damageSpectrumB: 10,
    damageSpectrumP: 50,
    damageSpectrumM: 20,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  },
  {
    canonicalId: 'MO21001',
    tokenId: 'token_soldier_ant_1',
    name: '兵蟻',
    race: '昆蟲',
    element: 'earth',
    level: 6,
    baseHp: 210,
    baseAtk: 26,
    damageSpectrumS: 30,
    damageSpectrumB: 10,
    damageSpectrumP: 60,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO22001',
    tokenId: 'token_ant_queen_1',
    name: '蟻后',
    race: '昆蟲',
    element: 'earth',
    level: 15,
    baseHp: 680,
    baseAtk: 55,
    damageSpectrumS: 25,
    damageSpectrumB: 25,
    damageSpectrumP: 20,
    damageSpectrumM: 30,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },
  {
    canonicalId: 'MO62001',
    tokenId: 'token_goblin_1',
    name: '地精',
    race: '亞人',
    element: 'earth',
    level: 4,
    baseHp: 130,
    baseAtk: 18,
    damageSpectrumS: 20,
    damageSpectrumB: 60,
    damageSpectrumP: 20,
    damageSpectrumM: 0,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },

  // --- 提美亞拉沙漠 & 希歐司綠洲 (timeyara_desert / sios_oasis / howling_canyon) ---
  {
    canonicalId: 'MO24001',
    tokenId: 'token_black_scorpion_1',
    name: '黑蠍',
    race: '昆蟲',
    element: 'fire',
    level: 6,
    baseHp: 185,
    baseAtk: 24,
    damageSpectrumS: 20,
    damageSpectrumB: 10,
    damageSpectrumP: 70,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO24002',
    tokenId: 'token_scorpion_boss',
    name: '帝王蠍',
    race: '昆蟲',
    element: 'fire',
    level: 12,
    baseHp: 520,
    baseAtk: 46,
    damageSpectrumS: 25,
    damageSpectrumB: 30,
    damageSpectrumP: 45,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO22004',
    tokenId: 'token_sand_worm_1',
    name: '沙蟲',
    race: '昆蟲',
    element: 'earth',
    level: 8,
    baseHp: 340,
    baseAtk: 34,
    damageSpectrumS: 10,
    damageSpectrumB: 70,
    damageSpectrumP: 20,
    damageSpectrumM: 0,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  },
  {
    canonicalId: 'MO36001',
    tokenId: 'token_desert_snake_1',
    name: '毒蛇',
    race: '爬蟲',
    element: 'poison',
    level: 5,
    baseHp: 145,
    baseAtk: 22,
    damageSpectrumS: 10,
    damageSpectrumB: 0,
    damageSpectrumP: 75,
    damageSpectrumM: 15,
    defenseSpectrumD: 65,
    defenseSpectrumMD: 35
  },
  {
    canonicalId: 'MO42001',
    tokenId: 'token_cactus_sprite_1',
    name: '仙人掌怪',
    race: '植物',
    element: 'earth',
    level: 5,
    baseHp: 210,
    baseAtk: 18,
    damageSpectrumS: 0,
    damageSpectrumB: 30,
    damageSpectrumP: 70,
    damageSpectrumM: 0,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },
  {
    canonicalId: 'MO33001',
    tokenId: 'token_lake_crab_1',
    name: '青鉗蟹',
    race: '水棲',
    element: 'water',
    level: 4,
    baseHp: 195,
    baseAtk: 19,
    damageSpectrumS: 40,
    damageSpectrumB: 60,
    damageSpectrumP: 0,
    damageSpectrumM: 0,
    defenseSpectrumD: 90,
    defenseSpectrumMD: 10
  },
  {
    canonicalId: 'MO33002',
    tokenId: 'token_oasis_waterfowl_1',
    name: '水鳥',
    race: '水棲',
    element: 'water',
    level: 4,
    baseHp: 120,
    baseAtk: 17,
    damageSpectrumS: 20,
    damageSpectrumB: 0,
    damageSpectrumP: 80,
    damageSpectrumM: 0,
    defenseSpectrumD: 60,
    defenseSpectrumMD: 40
  },
  {
    canonicalId: 'MO64001',
    tokenId: 'token_desert_bandit_1',
    name: '盜賊',
    race: '人形',
    element: 'fire',
    level: 8,
    baseHp: 260,
    baseAtk: 30,
    damageSpectrumS: 75,
    damageSpectrumB: 0,
    damageSpectrumP: 25,
    damageSpectrumM: 0,
    defenseSpectrumD: 70,
    defenseSpectrumMD: 30
  },

  // --- 薄霧森林 & 森之城寨祈魯雅 (mist_forest / qiluya_fortress) ---
  {
    canonicalId: 'MO31001',
    tokenId: 'token_forest_wolf_1',
    name: '森林狼',
    race: '野獸',
    element: 'wind',
    level: 5,
    baseHp: 180,
    baseAtk: 24,
    damageSpectrumS: 65,
    damageSpectrumB: 0,
    damageSpectrumP: 35,
    damageSpectrumM: 0,
    defenseSpectrumD: 70,
    defenseSpectrumMD: 30
  },
  {
    canonicalId: 'MO35001',
    tokenId: 'token_ghost_wolf_1',
    name: '幽靈狼',
    race: '野獸',
    element: 'wind',
    level: 8,
    baseHp: 240,
    baseAtk: 32,
    damageSpectrumS: 60,
    damageSpectrumB: 0,
    damageSpectrumP: 20,
    damageSpectrumM: 20,
    defenseSpectrumD: 55,
    defenseSpectrumMD: 45
  },
  {
    canonicalId: 'MO32001',
    tokenId: 'token_alpha_wolf_1',
    name: '頭狼',
    race: '野獸',
    element: 'wind',
    level: 12,
    baseHp: 450,
    baseAtk: 48,
    damageSpectrumS: 70,
    damageSpectrumB: 0,
    damageSpectrumP: 30,
    damageSpectrumM: 0,
    defenseSpectrumD: 70,
    defenseSpectrumMD: 30
  },
  {
    canonicalId: 'MO32002',
    tokenId: 'token_forest_bear_1',
    name: '暴熊',
    race: '野獸',
    element: 'earth',
    level: 10,
    baseHp: 420,
    baseAtk: 40,
    damageSpectrumS: 45,
    damageSpectrumB: 55,
    damageSpectrumP: 0,
    damageSpectrumM: 0,
    defenseSpectrumD: 85,
    defenseSpectrumMD: 15
  },
  {
    canonicalId: 'MO25001',
    tokenId: 'token_forest_wasp_1',
    name: '赤針蜂',
    race: '昆蟲',
    element: 'wind',
    level: 5,
    baseHp: 130,
    baseAtk: 21,
    damageSpectrumS: 0,
    damageSpectrumB: 0,
    damageSpectrumP: 100,
    damageSpectrumM: 0,
    defenseSpectrumD: 55,
    defenseSpectrumMD: 45
  },
  {
    canonicalId: 'MO26001',
    tokenId: 'token_giant_spider_1',
    name: '穴居蜘蛛',
    race: '昆蟲',
    element: 'poison',
    level: 6,
    baseHp: 195,
    baseAtk: 23,
    damageSpectrumS: 15,
    damageSpectrumB: 0,
    damageSpectrumP: 65,
    damageSpectrumM: 20,
    defenseSpectrumD: 70,
    defenseSpectrumMD: 30
  },
  {
    canonicalId: 'MO42002',
    tokenId: 'token_man_eater_vine_1',
    name: '食人藤',
    race: '植物',
    element: 'earth',
    level: 6,
    baseHp: 230,
    baseAtk: 22,
    damageSpectrumS: 20,
    damageSpectrumB: 60,
    damageSpectrumP: 20,
    damageSpectrumM: 0,
    defenseSpectrumD: 65,
    defenseSpectrumMD: 35
  },
  {
    canonicalId: 'MO42003',
    tokenId: 'token_parasitic_tree_1',
    name: '寄生木',
    race: '植物',
    element: 'earth',
    level: 7,
    baseHp: 290,
    baseAtk: 21,
    damageSpectrumS: 0,
    damageSpectrumB: 50,
    damageSpectrumP: 0,
    damageSpectrumM: 50,
    defenseSpectrumD: 75,
    defenseSpectrumMD: 25
  },
  {
    canonicalId: 'MO42004',
    tokenId: 'token_treant_1',
    name: '樹精',
    race: '植物',
    element: 'earth',
    level: 8,
    baseHp: 350,
    baseAtk: 28,
    damageSpectrumS: 0,
    damageSpectrumB: 60,
    damageSpectrumP: 0,
    damageSpectrumM: 40,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  },
  {
    canonicalId: 'MO42005',
    tokenId: 'token_ancient_treant_1',
    name: '古樹妖',
    race: '植物',
    element: 'earth',
    level: 14,
    baseHp: 640,
    baseAtk: 52,
    damageSpectrumS: 0,
    damageSpectrumB: 50,
    damageSpectrumP: 0,
    damageSpectrumM: 50,
    defenseSpectrumD: 80,
    defenseSpectrumMD: 20
  }
];

export const SEEDED_MONSTER_DROPS: MonsterDropRecord[] = [
  // MO11001: 狂暴野兔
  { id: 'MD00001', monsterCanonicalId: 'MO11001', itemId: 'MT31007', itemCanonicalId: 'MT31007', weight: 60, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00002', monsterCanonicalId: 'MO11001', itemId: 'MT31008', itemCanonicalId: 'MT31008', weight: 40, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },

  // MO11003: 野兔
  { id: 'MD00003', monsterCanonicalId: 'MO11003', itemId: 'MT31007', itemCanonicalId: 'MT31007', weight: 55, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00004', monsterCanonicalId: 'MO11003', itemId: 'MT31008', itemCanonicalId: 'MT31008', weight: 30, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00005', monsterCanonicalId: 'MO11003', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 15, isSpeciesExclusive: false },

  // MO11004: 田鼠
  { id: 'MD00006', monsterCanonicalId: 'MO11004', itemId: 'MT31009', itemCanonicalId: 'MT31009', weight: 70, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00007', monsterCanonicalId: 'MO11004', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 30, isSpeciesExclusive: false },

  // MO22002: 毛蟲
  { id: 'MD00008', monsterCanonicalId: 'MO22002', itemId: 'MT41006', itemCanonicalId: 'MT41006', weight: 65, isSpeciesExclusive: true },
  { id: 'MD00009', monsterCanonicalId: 'MO22002', itemId: 'MT21014', itemCanonicalId: 'MT21014', weight: 35, isSpeciesExclusive: false },

  // MO12001: 野豬崽
  { id: 'MD00010', monsterCanonicalId: 'MO12001', itemId: 'MT31004', itemCanonicalId: 'MT31004', weight: 60, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00011', monsterCanonicalId: 'MO12001', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 40, requiredSkillTag: 'anatomy', isSpeciesExclusive: false },
  { id: 'MD00095', monsterCanonicalId: 'MO12001', itemId: 'MT31005', itemCanonicalId: 'MT31005', weight: 25, requiredSkillTag: 'skinning', isSpeciesExclusive: false },

  // MO12002: 野豬
  { id: 'MD00012', monsterCanonicalId: 'MO12002', itemId: 'MT31011', itemCanonicalId: 'MT31011', weight: 40, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00013', monsterCanonicalId: 'MO12002', itemId: 'MT31004', itemCanonicalId: 'MT31004', weight: 40, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00014', monsterCanonicalId: 'MO12002', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 20, isSpeciesExclusive: false },
  { id: 'MD00094', monsterCanonicalId: 'MO12002', itemId: 'MT31005', itemCanonicalId: 'MT31005', weight: 30, isSpeciesExclusive: false },

  // MO11002: 竊鼠
  { id: 'MD00015', monsterCanonicalId: 'MO11002', itemId: 'MT31009', itemCanonicalId: 'MT31009', weight: 70, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00016', monsterCanonicalId: 'MO11002', itemId: 'MT91004', itemCanonicalId: 'MT91004', weight: 30, requiredSkillTag: 'scavenge', isSpeciesExclusive: true },
  { id: 'MD00098', monsterCanonicalId: 'MO11002', itemId: 'MT11004', itemCanonicalId: 'MT11004', weight: 25, isSpeciesExclusive: false },

  // MO17001: 溝鼠
  { id: 'MD00017', monsterCanonicalId: 'MO17001', itemId: 'MT31010', itemCanonicalId: 'MT31010', weight: 55, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00018', monsterCanonicalId: 'MO17001', itemId: 'MT31009', itemCanonicalId: 'MT31009', weight: 30, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00019', monsterCanonicalId: 'MO17001', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 15, isSpeciesExclusive: false },

  // MO23001: 水蛭
  { id: 'MD00020', monsterCanonicalId: 'MO23001', itemId: 'MT41007', itemCanonicalId: 'MT41007', weight: 60, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00021', monsterCanonicalId: 'MO23001', itemId: 'MT41012', itemCanonicalId: 'MT41012', weight: 40, isSpeciesExclusive: false },

  // MO53001: 爛泥怪
  { id: 'MD00022', monsterCanonicalId: 'MO53001', itemId: 'MT41008', itemCanonicalId: 'MT41008', weight: 35, isSpeciesExclusive: true },
  { id: 'MD00023', monsterCanonicalId: 'MO53001', itemId: 'MT41004', itemCanonicalId: 'MT41004', weight: 40, isSpeciesExclusive: false },
  { id: 'MD00024', monsterCanonicalId: 'MO53001', itemId: 'MT41012', itemCanonicalId: 'MT41012', weight: 25, isSpeciesExclusive: false },

  // MO17002: 毒蝠
  { id: 'MD00025', monsterCanonicalId: 'MO17002', itemId: 'MT31003', itemCanonicalId: 'MT31003', weight: 50, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00026', monsterCanonicalId: 'MO17002', itemId: 'MT31012', itemCanonicalId: 'MT31012', weight: 30, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00027', monsterCanonicalId: 'MO17002', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 20, isSpeciesExclusive: false },

  // MO22003: 工蟻
  { id: 'MD00028', monsterCanonicalId: 'MO22003', itemId: 'MT41005', itemCanonicalId: 'MT41005', weight: 50, isSpeciesExclusive: true },
  { id: 'MD00029', monsterCanonicalId: 'MO22003', itemId: 'MT41003', itemCanonicalId: 'MT41003', weight: 20, isSpeciesExclusive: true },
  { id: 'MD00030', monsterCanonicalId: 'MO22003', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 30, isSpeciesExclusive: false },

  // MO21001: 兵蟻
  { id: 'MD00031', monsterCanonicalId: 'MO21001', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 55, isSpeciesExclusive: false },
  { id: 'MD00032', monsterCanonicalId: 'MO21001', itemId: 'MT41003', itemCanonicalId: 'MT41003', weight: 30, isSpeciesExclusive: true },
  { id: 'MD00033', monsterCanonicalId: 'MO21001', itemId: 'MT41005', itemCanonicalId: 'MT41005', weight: 12, isSpeciesExclusive: true },
  { id: 'MD00034', monsterCanonicalId: 'MO21001', itemId: 'MT42010', itemCanonicalId: 'MT42010', weight: 3, isSpeciesExclusive: true },

  // MO22001: 蟻后
  { id: 'MD00035', monsterCanonicalId: 'MO22001', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 40, isSpeciesExclusive: false },
  { id: 'MD00036', monsterCanonicalId: 'MO22001', itemId: 'MT41003', itemCanonicalId: 'MT41003', weight: 25, isSpeciesExclusive: true },
  { id: 'MD00037', monsterCanonicalId: 'MO22001', itemId: 'MT42010', itemCanonicalId: 'MT42010', weight: 35, isSpeciesExclusive: true },

  // MO62001: 地精
  { id: 'MD00038', monsterCanonicalId: 'MO62001', itemId: 'MT91005', itemCanonicalId: 'MT91005', weight: 45, requiredSkillTag: 'scavenge', isSpeciesExclusive: true },
  { id: 'MD00039', monsterCanonicalId: 'MO62001', itemId: 'MT91002', itemCanonicalId: 'MT91002', weight: 40, isSpeciesExclusive: false },
  { id: 'MD00040', monsterCanonicalId: 'MO62001', itemId: 'MT11002', itemCanonicalId: 'MT11002', weight: 15, isSpeciesExclusive: false },
  { id: 'MD00097', monsterCanonicalId: 'MO62001', itemId: 'MT11004', itemCanonicalId: 'MT11004', weight: 30, isSpeciesExclusive: false },

  // MO24001: 黑蠍
  { id: 'MD00041', monsterCanonicalId: 'MO24001', itemId: 'MT41009', itemCanonicalId: 'MT41009', weight: 45, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00042', monsterCanonicalId: 'MO24001', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 35, isSpeciesExclusive: false },
  { id: 'MD00043', monsterCanonicalId: 'MO24001', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 20, isSpeciesExclusive: false },

  // MO24002: 帝王蠍
  { id: 'MD00044', monsterCanonicalId: 'MO24002', itemId: 'MT42001', itemCanonicalId: 'MT42001', weight: 40, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00045', monsterCanonicalId: 'MO24002', itemId: 'MT41009', itemCanonicalId: 'MT41009', weight: 35, isSpeciesExclusive: true },
  { id: 'MD00046', monsterCanonicalId: 'MO24002', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 25, isSpeciesExclusive: false },

  // MO22004: 沙蟲
  { id: 'MD00047', monsterCanonicalId: 'MO22004', itemId: 'MT42002', itemCanonicalId: 'MT42002', weight: 35, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00048', monsterCanonicalId: 'MO22004', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 50, isSpeciesExclusive: false },
  { id: 'MD00049', monsterCanonicalId: 'MO22004', itemId: 'MT11003', itemCanonicalId: 'MT11003', weight: 15, isSpeciesExclusive: false },

  // MO36001: 毒蛇
  { id: 'MD00050', monsterCanonicalId: 'MO36001', itemId: 'MT31014', itemCanonicalId: 'MT31014', weight: 50, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00051', monsterCanonicalId: 'MO36001', itemId: 'MT31015', itemCanonicalId: 'MT31015', weight: 30, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00052', monsterCanonicalId: 'MO36001', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 20, isSpeciesExclusive: false },

  // MO42001: 仙人掌怪
  { id: 'MD00053', monsterCanonicalId: 'MO42001', itemId: 'MT21008', itemCanonicalId: 'MT21008', weight: 55, isSpeciesExclusive: true },
  { id: 'MD00054', monsterCanonicalId: 'MO42001', itemId: 'MT21012', itemCanonicalId: 'MT21012', weight: 35, isSpeciesExclusive: true },
  { id: 'MD00055', monsterCanonicalId: 'MO42001', itemId: 'MT21009', itemCanonicalId: 'MT21009', weight: 10, isSpeciesExclusive: false },

  // MO33001: 青鉗蟹
  { id: 'MD00056', monsterCanonicalId: 'MO33001', itemId: 'MT31016', itemCanonicalId: 'MT31016', weight: 40, isSpeciesExclusive: true },
  { id: 'MD00057', monsterCanonicalId: 'MO33001', itemId: 'MT31002', itemCanonicalId: 'MT31002', weight: 45, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00058', monsterCanonicalId: 'MO33001', itemId: 'MT21003', itemCanonicalId: 'MT21003', weight: 15, isSpeciesExclusive: false },

  // MO33002: 水鳥
  { id: 'MD00059', monsterCanonicalId: 'MO33002', itemId: 'MT31017', itemCanonicalId: 'MT31017', weight: 65, isSpeciesExclusive: true },
  { id: 'MD00060', monsterCanonicalId: 'MO33002', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 35, isSpeciesExclusive: false },

  // MO64001: 盜賊
  { id: 'MD00061', monsterCanonicalId: 'MO64001', itemId: 'MT91006', itemCanonicalId: 'MT91006', weight: 45, requiredSkillTag: 'scavenge', isSpeciesExclusive: true },
  { id: 'MD00062', monsterCanonicalId: 'MO64001', itemId: 'MT91002', itemCanonicalId: 'MT91002', weight: 35, isSpeciesExclusive: false },
  { id: 'MD00063', monsterCanonicalId: 'MO64001', itemId: 'MT31005', itemCanonicalId: 'MT31005', weight: 20, isSpeciesExclusive: false },
  { id: 'MD00099', monsterCanonicalId: 'MO64001', itemId: 'MT11004', itemCanonicalId: 'MT11004', weight: 25, isSpeciesExclusive: false },

  // MO31001: 森林狼
  { id: 'MD00064', monsterCanonicalId: 'MO31001', itemId: 'MT31001', itemCanonicalId: 'MT31001', weight: 65, isSpeciesExclusive: true },
  { id: 'MD00065', monsterCanonicalId: 'MO31001', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 30, isSpeciesExclusive: false },
  { id: 'MD00066', monsterCanonicalId: 'MO31001', itemId: 'MT32010', itemCanonicalId: 'MT32010', weight: 5, isSpeciesExclusive: true },
  { id: 'MD00096', monsterCanonicalId: 'MO31001', itemId: 'MT31005', itemCanonicalId: 'MT31005', weight: 20, isSpeciesExclusive: false },

  // MO35001: 幽靈狼
  { id: 'MD00067', monsterCanonicalId: 'MO35001', itemId: 'MT32002', itemCanonicalId: 'MT32002', weight: 45, requiredSkillTag: 'skinning', isSpeciesExclusive: true },
  { id: 'MD00068', monsterCanonicalId: 'MO35001', itemId: 'MT31001', itemCanonicalId: 'MT31001', weight: 40, isSpeciesExclusive: true },
  { id: 'MD00069', monsterCanonicalId: 'MO35001', itemId: 'MT32010', itemCanonicalId: 'MT32010', weight: 15, isSpeciesExclusive: true },

  // MO32001: 頭狼
  { id: 'MD00070', monsterCanonicalId: 'MO32001', itemId: 'MT31001', itemCanonicalId: 'MT31001', weight: 50, isSpeciesExclusive: true },
  { id: 'MD00071', monsterCanonicalId: 'MO32001', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 20, isSpeciesExclusive: false },
  { id: 'MD00072', monsterCanonicalId: 'MO32001', itemId: 'MT32010', itemCanonicalId: 'MT32010', weight: 30, isSpeciesExclusive: true },

  // MO32002: 暴熊
  { id: 'MD00073', monsterCanonicalId: 'MO32002', itemId: 'MT32003', itemCanonicalId: 'MT32003', weight: 45, requiredSkillTag: 'anatomy', isSpeciesExclusive: true },
  { id: 'MD00074', monsterCanonicalId: 'MO32002', itemId: 'MT31006', itemCanonicalId: 'MT31006', weight: 35, isSpeciesExclusive: false },
  { id: 'MD00075', monsterCanonicalId: 'MO32002', itemId: 'MT31005', itemCanonicalId: 'MT31005', weight: 20, isSpeciesExclusive: false },

  // MO25001: 赤針蜂
  { id: 'MD00076', monsterCanonicalId: 'MO25001', itemId: 'MT41011', itemCanonicalId: 'MT41011', weight: 45, isSpeciesExclusive: true },
  { id: 'MD00077', monsterCanonicalId: 'MO25001', itemId: 'MT32001', itemCanonicalId: 'MT32001', weight: 40, isSpeciesExclusive: true },
  { id: 'MD00078', monsterCanonicalId: 'MO25001', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 15, isSpeciesExclusive: false },

  // MO26001: 穴居蜘蛛
  { id: 'MD00079', monsterCanonicalId: 'MO26001', itemId: 'MT41010', itemCanonicalId: 'MT41010', weight: 55, isSpeciesExclusive: true },
  { id: 'MD00080', monsterCanonicalId: 'MO26001', itemId: 'MT41002', itemCanonicalId: 'MT41002', weight: 25, isSpeciesExclusive: false },
  { id: 'MD00081', monsterCanonicalId: 'MO26001', itemId: 'MT41001', itemCanonicalId: 'MT41001', weight: 20, isSpeciesExclusive: false },

  // MO42002: 食人藤
  { id: 'MD00082', monsterCanonicalId: 'MO42002', itemId: 'MT21013', itemCanonicalId: 'MT21013', weight: 40, isSpeciesExclusive: true },
  { id: 'MD00083', monsterCanonicalId: 'MO42002', itemId: 'MT21010', itemCanonicalId: 'MT21010', weight: 45, isSpeciesExclusive: true },
  { id: 'MD00084', monsterCanonicalId: 'MO42002', itemId: 'CS11004', itemCanonicalId: 'CS11004', weight: 15, isSpeciesExclusive: false },

  // MO42003: 寄生木
  { id: 'MD00085', monsterCanonicalId: 'MO42003', itemId: 'MT22002', itemCanonicalId: 'MT22002', weight: 50, isSpeciesExclusive: true },
  { id: 'MD00086', monsterCanonicalId: 'MO42003', itemId: 'MT21002', itemCanonicalId: 'MT21002', weight: 30, isSpeciesExclusive: false },
  { id: 'MD00087', monsterCanonicalId: 'MO42003', itemId: 'MT21007', itemCanonicalId: 'MT21007', weight: 20, isSpeciesExclusive: false },

  // MO42004: 樹精
  { id: 'MD00088', monsterCanonicalId: 'MO42004', itemId: 'MT22001', itemCanonicalId: 'MT22001', weight: 50, isSpeciesExclusive: true },
  { id: 'MD00089', monsterCanonicalId: 'MO42004', itemId: 'MT21007', itemCanonicalId: 'MT21007', weight: 30, isSpeciesExclusive: false },
  { id: 'MD00090', monsterCanonicalId: 'MO42004', itemId: 'MT21002', itemCanonicalId: 'MT21002', weight: 20, isSpeciesExclusive: false },

  // MO42005: 古樹妖
  { id: 'MD00091', monsterCanonicalId: 'MO42005', itemId: 'MT23001', itemCanonicalId: 'MT23001', weight: 45, isSpeciesExclusive: true },
  { id: 'MD00092', monsterCanonicalId: 'MO42005', itemId: 'MT22001', itemCanonicalId: 'MT22001', weight: 30, isSpeciesExclusive: true },
  { id: 'MD00093', monsterCanonicalId: 'MO42005', itemId: 'MT22002', itemCanonicalId: 'MT22002', weight: 25, isSpeciesExclusive: false }
];

export const SEEDED_MONSTER_REGIONS: MonsterRegionSpawnRecord[] = [
  // 安迦羅平原
  { id: 'MR00001', monsterCanonicalId: 'MO11001', regionId: 'ankala_plains', spawnWeight: 35 },
  { id: 'MR00002', monsterCanonicalId: 'MO11003', regionId: 'ankala_plains', spawnWeight: 45 },
  { id: 'MR00003', monsterCanonicalId: 'MO11004', regionId: 'ankala_plains', spawnWeight: 40 },
  { id: 'MR00004', monsterCanonicalId: 'MO22002', regionId: 'ankala_plains', spawnWeight: 35 },
  { id: 'MR00005', monsterCanonicalId: 'MO12001', regionId: 'ankala_plains', spawnWeight: 30 },
  { id: 'MR00006', monsterCanonicalId: 'MO12002', regionId: 'ankala_plains', spawnWeight: 15 },
  { id: 'MR00007', monsterCanonicalId: 'MO62001', regionId: 'ankala_plains', spawnWeight: 10 },

  // 安迦羅地下水渠 & 下城區暗巷
  { id: 'MR00008', monsterCanonicalId: 'MO11002', regionId: 'ankala_sewers', spawnWeight: 35 },
  { id: 'MR00009', monsterCanonicalId: 'MO17001', regionId: 'ankala_sewers', spawnWeight: 40 },
  { id: 'MR00010', monsterCanonicalId: 'MO23001', regionId: 'ankala_sewers', spawnWeight: 30 },
  { id: 'MR00011', monsterCanonicalId: 'MO53001', regionId: 'ankala_sewers', spawnWeight: 30 },
  { id: 'MR00012', monsterCanonicalId: 'MO17002', regionId: 'ankala_sewers', spawnWeight: 25 },
  { id: 'MR00013', monsterCanonicalId: 'MO22003', regionId: 'ankala_sewers', spawnWeight: 30 },
  { id: 'MR00014', monsterCanonicalId: 'MO21001', regionId: 'ankala_sewers', spawnWeight: 15 },
  { id: 'MR00015', monsterCanonicalId: 'MO22001', regionId: 'ankala_sewers', spawnWeight: 5 },
  { id: 'MR00016', monsterCanonicalId: 'MO62001', regionId: 'ankala_sewers', spawnWeight: 20 },
  { id: 'MR00017', monsterCanonicalId: 'MO62001', regionId: 'ankala_city', spawnWeight: 10 },

  // 提美亞拉沙漠 & 希歐司綠洲 & 呼嘯峽谷
  { id: 'MR00018', monsterCanonicalId: 'MO24001', regionId: 'timeyara_desert', spawnWeight: 35 },
  { id: 'MR00019', monsterCanonicalId: 'MO24001', regionId: 'howling_canyon', spawnWeight: 30 },
  { id: 'MR00020', monsterCanonicalId: 'MO24002', regionId: 'timeyara_desert', spawnWeight: 5 },
  { id: 'MR00021', monsterCanonicalId: 'MO22004', regionId: 'timeyara_desert', spawnWeight: 20 },
  { id: 'MR00022', monsterCanonicalId: 'MO36001', regionId: 'timeyara_desert', spawnWeight: 35 },
  { id: 'MR00023', monsterCanonicalId: 'MO36001', regionId: 'sios_oasis', spawnWeight: 25 },
  { id: 'MR00024', monsterCanonicalId: 'MO42001', regionId: 'timeyara_desert', spawnWeight: 30 },
  { id: 'MR00025', monsterCanonicalId: 'MO42001', regionId: 'sios_oasis', spawnWeight: 20 },
  { id: 'MR00026', monsterCanonicalId: 'MO33001', regionId: 'sios_oasis', spawnWeight: 40 },
  { id: 'MR00027', monsterCanonicalId: 'MO33002', regionId: 'sios_oasis', spawnWeight: 30 },
  { id: 'MR00028', monsterCanonicalId: 'MO64001', regionId: 'timeyara_desert', spawnWeight: 15 },

  // 薄霧森林 & 森之城寨祈魯雅
  { id: 'MR00029', monsterCanonicalId: 'MO31001', regionId: 'mist_forest', spawnWeight: 40 },
  { id: 'MR00030', monsterCanonicalId: 'MO35001', regionId: 'mist_forest', spawnWeight: 20 },
  { id: 'MR00031', monsterCanonicalId: 'MO32001', regionId: 'mist_forest', spawnWeight: 8 },
  { id: 'MR00032', monsterCanonicalId: 'MO32002', regionId: 'mist_forest', spawnWeight: 12 },
  { id: 'MR00033', monsterCanonicalId: 'MO25001', regionId: 'mist_forest', spawnWeight: 35 },
  { id: 'MR00034', monsterCanonicalId: 'MO25001', regionId: 'qiluya_fortress', spawnWeight: 25 },
  { id: 'MR00035', monsterCanonicalId: 'MO26001', regionId: 'mist_forest', spawnWeight: 30 },
  { id: 'MR00036', monsterCanonicalId: 'MO42002', regionId: 'mist_forest', spawnWeight: 30 },
  { id: 'MR00037', monsterCanonicalId: 'MO42003', regionId: 'mist_forest', spawnWeight: 25 },
  { id: 'MR00038', monsterCanonicalId: 'MO42004', regionId: 'mist_forest', spawnWeight: 18 },
  { id: 'MR00039', monsterCanonicalId: 'MO42005', regionId: 'mist_forest', spawnWeight: 5 }
];

export const SEEDED_MONSTER_TOKEN_ALIASES: MonsterTokenAliasRecord[] = [
  { aliasKey: 'token_hare', monsterCanonicalId: 'MO11003' },
  { aliasKey: 'token_raging_hare', monsterCanonicalId: 'MO11001' },
  { aliasKey: 'token_rat', monsterCanonicalId: 'MO11004' },
  { aliasKey: 'token_thief_rat', monsterCanonicalId: 'MO11002' },
  { aliasKey: 'token_caterpillar', monsterCanonicalId: 'MO22002' },
  { aliasKey: 'token_grub', monsterCanonicalId: 'MO22002' },
  { aliasKey: 'token_boar_piglet', monsterCanonicalId: 'MO12001' },
  { aliasKey: 'token_wild_boar', monsterCanonicalId: 'MO12002' },
  { aliasKey: 'token_sewer_rat', monsterCanonicalId: 'MO17001' },
  { aliasKey: 'token_leech', monsterCanonicalId: 'MO23001' },
  { aliasKey: 'token_mud_slime', monsterCanonicalId: 'MO53001' },
  { aliasKey: 'token_poison_bat', monsterCanonicalId: 'MO17002' },
  { aliasKey: 'token_worker_ant', monsterCanonicalId: 'MO22003' },
  { aliasKey: 'token_soldier_ant', monsterCanonicalId: 'MO21001' },
  { aliasKey: 'token_ant_queen', monsterCanonicalId: 'MO22001' },
  { aliasKey: 'token_goblin', monsterCanonicalId: 'MO62001' },
  { aliasKey: 'token_scorpion', monsterCanonicalId: 'MO24001' },
  { aliasKey: 'token_sand_scorpion', monsterCanonicalId: 'MO24001' },
  { aliasKey: 'token_black_scorpion', monsterCanonicalId: 'MO24001' },
  { aliasKey: 'token_scorpion_boss', monsterCanonicalId: 'MO24002' },
  { aliasKey: 'token_sand_worm', monsterCanonicalId: 'MO22004' },
  { aliasKey: 'token_snake', monsterCanonicalId: 'MO36001' },
  { aliasKey: 'token_desert_snake', monsterCanonicalId: 'MO36001' },
  { aliasKey: 'token_cactus', monsterCanonicalId: 'MO42001' },
  { aliasKey: 'token_cactus_sprite', monsterCanonicalId: 'MO42001' },
  { aliasKey: 'token_lake_crab', monsterCanonicalId: 'MO33001' },
  { aliasKey: 'token_oasis_waterfowl', monsterCanonicalId: 'MO33002' },
  { aliasKey: 'token_desert_bandit', monsterCanonicalId: 'MO64001' },
  { aliasKey: 'token_wolf', monsterCanonicalId: 'MO31001' },
  { aliasKey: 'token_forest_wolf', monsterCanonicalId: 'MO31001' },
  { aliasKey: 'token_ghost_wolf', monsterCanonicalId: 'MO35001' },
  { aliasKey: 'token_alpha_wolf', monsterCanonicalId: 'MO32001' },
  { aliasKey: 'token_forest_bear', monsterCanonicalId: 'MO32002' },
  { aliasKey: 'token_forest_wasp', monsterCanonicalId: 'MO25001' },
  { aliasKey: 'token_spider', monsterCanonicalId: 'MO26001' },
  { aliasKey: 'token_giant_spider', monsterCanonicalId: 'MO26001' },
  { aliasKey: 'token_vine', monsterCanonicalId: 'MO42002' },
  { aliasKey: 'token_man_eater_vine', monsterCanonicalId: 'MO42002' },
  { aliasKey: 'token_parasitic_tree', monsterCanonicalId: 'MO42003' },
  { aliasKey: 'token_treant', monsterCanonicalId: 'MO42004' },
  { aliasKey: 'token_ancient_treant', monsterCanonicalId: 'MO42005' }
];

// =============================================================
// 2. Runtime Hydrated View (Backward-Compatible Composite Model)
// =============================================================

export interface CorpseHarvestEntry {
  itemId: string;
  weight: number;
  requiredSkillTag?: string;
  isSpeciesExclusive?: boolean;
}

export interface MasterMonster {
  id: string;
  canonicalId?: string;
  name: string;
  race: string;
  element?: MonsterElement;
  level: number;
  baseHp: number;
  baseAtk: number;
  regionIds?: string[];
  damageSpectrum?: { S: number; B: number; P: number; M: number };
  defenseSpectrum?: { D: number; MD: number };
  corpseHarvestTable: CorpseHarvestEntry[];
}

export const SEEDED_MONSTERS: MasterMonster[] = SEEDED_MONSTER_RECORDS.map((rec) => {
  const drops = SEEDED_MONSTER_DROPS
    .filter((d) => d.monsterCanonicalId === rec.canonicalId)
    .map((d) => ({
      itemId: d.itemId,
      weight: d.weight,
      ...(d.requiredSkillTag ? { requiredSkillTag: d.requiredSkillTag } : {}),
      isSpeciesExclusive: d.isSpeciesExclusive
    }));

  const regionIds = SEEDED_MONSTER_REGIONS
    .filter((r) => r.monsterCanonicalId === rec.canonicalId)
    .map((r) => r.regionId);

  return {
    id: rec.canonicalId,
    tokenId: rec.tokenId,
    canonicalId: rec.canonicalId,
    name: rec.name,
    race: rec.race,
    element: rec.element,
    level: rec.level,
    baseHp: rec.baseHp,
    baseAtk: rec.baseAtk,
    regionIds,
    damageSpectrum: {
      S: rec.damageSpectrumS,
      B: rec.damageSpectrumB,
      P: rec.damageSpectrumP,
      M: rec.damageSpectrumM
    },
    defenseSpectrum: {
      D: rec.defenseSpectrumD,
      MD: rec.defenseSpectrumMD
    },
    corpseHarvestTable: drops
  };
});

export function findMasterMonster(idOrTokenKey: string): MasterMonster | undefined {
  const direct = SEEDED_MONSTERS.find(
    (m) => m.id === idOrTokenKey || m.canonicalId === idOrTokenKey
  );
  if (direct) return direct;

  const baseKey = idOrTokenKey.replace(/_\d+$/, '');
  const alias = SEEDED_MONSTER_TOKEN_ALIASES.find(
    (a) => a.aliasKey === baseKey || a.aliasKey === idOrTokenKey
  );
  if (alias) {
    return SEEDED_MONSTERS.find((m) => m.canonicalId === alias.monsterCanonicalId);
  }
  return undefined;
}
