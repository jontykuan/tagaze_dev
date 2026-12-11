export * from './types';
import type { MonsterTokenEntity, ResourceTokenEntity, EnvironmentTokenEntity, MissionSpawnTick } from './types';
import { calculateDerivedStats } from '../../character/character';

// =============================================================
// 1. 安迦羅平原 (Ankala Plains) - 初期草野 (Level 1~10)
// =============================================================

export function createHareToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 8, AGI: 14, VIT: 6, INT: 2, DEX: 8, LUK: 6, SPR: 3 };
  const derived = calculateDerivedStats({ attributes, level: 1 } as any);
  return {
    id: 30001,
    stringKey: `token_hare_${idSuffix}`,
    name: '野兔',
    type: 'monster',
    size: 'small',
    race: 'animal',
    element: 'neutral',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '突襲',
    specialSkillEffect: '開局先攻造成物理傷害',
    lootDropKey: 'MT21001'
  };
}
// Alias for backward compatibility
export const createRagingHareToken = createHareToken;

export function createRatToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 6, AGI: 18, VIT: 5, INT: 4, DEX: 14, LUK: 10, SPR: 4 };
  const derived = calculateDerivedStats({ attributes, level: 1 } as any);
  return {
    id: 30002,
    stringKey: `token_rat_${idSuffix}`,
    name: '田鼠',
    type: 'monster',
    size: 'small',
    race: 'animal',
    element: 'neutral',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '啃咬',
    specialSkillEffect: '單體物理撕咬',
    lootDropKey: 'MT31010'
  };
}
// Alias for backward compatibility
export const createThiefRatToken = createRatToken;

export function createCaterpillarToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 5, AGI: 4, VIT: 12, INT: 8, DEX: 6, LUK: 4, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 1 } as any);
  return {
    id: 30003,
    stringKey: `token_caterpillar_${idSuffix}`,
    name: '綠毛蟲',
    type: 'monster',
    size: 'small',
    race: 'insect',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '吐絲',
    specialSkillEffect: '附加 1 層遲緩',
    lootDropKey: 'MT21014'
  };
}
// Alias for backward compatibility
export const createGrubToken = createCaterpillarToken;

export function createBoarPigletToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 12, AGI: 8, VIT: 10, INT: 2, DEX: 6, LUK: 4, SPR: 4 };
  const derived = calculateDerivedStats({ attributes, level: 1 } as any);
  return {
    id: 30004,
    stringKey: `token_boar_piglet_${idSuffix}`,
    name: '野豬崽',
    type: 'monster',
    size: 'small',
    race: 'animal',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '衝撞',
    specialSkillEffect: '開局先攻物理衝撞',
    lootDropKey: 'MT21001'
  };
}

// =============================================================
// 2. 地下水渠 (Ankala Sewers) - 暗道淤泥 (Level 10~20)
// =============================================================

export function createSewerRatToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 14, AGI: 16, VIT: 12, INT: 6, DEX: 12, LUK: 8, SPR: 6 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30011,
    stringKey: `token_sewer_rat_${idSuffix}`,
    name: '溝鼠',
    type: 'monster',
    size: 'medium',
    race: 'animal',
    element: 'dark',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '疫病咬',
    specialSkillEffect: '物理傷害並附加 1 層中毒',
    lootDropKey: 'MT31010'
  };
}

export function createLeechToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 10, AGI: 10, VIT: 16, INT: 8, DEX: 8, LUK: 4, SPR: 10 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30012,
    stringKey: `token_leech_${idSuffix}`,
    name: '水蛭',
    type: 'monster',
    size: 'small',
    race: 'insect',
    element: 'water',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '吸血',
    specialSkillEffect: '造成傷害並轉化為自身 HP 恢復',
    lootDropKey: 'MT41012'
  };
}

export function createMudSlimeToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 12, AGI: 6, VIT: 22, INT: 10, DEX: 6, LUK: 4, SPR: 12 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30013,
    stringKey: `token_mud_slime_${idSuffix}`,
    name: '爛泥怪',
    type: 'monster',
    size: 'medium',
    race: 'inorganic',
    element: 'water',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '污泥潑灑',
    specialSkillEffect: '水屬性傷害並附加 1 層遲緩',
    lootDropKey: 'MT41012'
  };
}

export function createPoisonBatToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 11, AGI: 20, VIT: 8, INT: 12, DEX: 14, LUK: 10, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30014,
    stringKey: `token_poison_bat_${idSuffix}`,
    name: '毒蝠',
    type: 'monster',
    size: 'small',
    race: 'animal',
    element: 'dark',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '超音波',
    specialSkillEffect: '暗屬性傷害並有機率附加混亂',
    lootDropKey: 'MT11005'
  };
}

// =============================================================
// 3. 沙漠 (Timeyara Desert) - 沙丘荒漠 (Level 20~35)
// =============================================================

export function createScorpionToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 18, AGI: 14, VIT: 16, INT: 8, DEX: 12, LUK: 8, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30021,
    stringKey: `token_scorpion_${idSuffix}`,
    name: '黑蠍',
    type: 'monster',
    size: 'medium',
    race: 'insect',
    element: 'fire',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '毒針',
    specialSkillEffect: '火屬性物理打擊並附加 1 層中毒',
    lootDropKey: 'item_scorpion_poison'
  };
}

export function createSandWormToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 24, AGI: 8, VIT: 26, INT: 6, DEX: 10, LUK: 6, SPR: 10 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30022,
    stringKey: `token_sand_worm_${idSuffix}`,
    name: '沙蟲',
    type: 'monster',
    size: 'large',
    race: 'insect',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '吞噬',
    specialSkillEffect: '造成 140% 重型地屬性物理傷害',
    lootDropKey: 'MT11003'
  };
}

export function createSnakeToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 14, AGI: 22, VIT: 10, INT: 8, DEX: 16, LUK: 12, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30023,
    stringKey: `token_snake_${idSuffix}`,
    name: '毒蛇',
    type: 'monster',
    size: 'small',
    race: 'animal',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '毒牙',
    specialSkillEffect: '快速突刺並附加 1 層中毒',
    lootDropKey: 'MT31014'
  };
}

export function createCactusToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 16, AGI: 6, VIT: 28, INT: 12, DEX: 8, LUK: 6, SPR: 14 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30024,
    stringKey: `token_cactus_${idSuffix}`,
    name: '仙人掌怪',
    type: 'monster',
    size: 'medium',
    race: 'plant',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '針刺反擊',
    specialSkillEffect: '受到近戰傷害時反噬固定傷害',
    lootDropKey: 'MT11003'
  };
}

// =============================================================
// 4. 森林 (Mist Forest) - 祈魯雅密林 (Level 20~35)
// =============================================================

export function createWolfToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 20, AGI: 20, VIT: 14, INT: 6, DEX: 14, LUK: 10, SPR: 6 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30031,
    stringKey: `token_wolf_${idSuffix}`,
    name: '野狼',
    type: 'monster',
    size: 'medium',
    race: 'animal',
    element: 'wind',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '撕咬',
    specialSkillEffect: '風屬性撲擊並附加 1 層流血',
    lootDropKey: 'MT21007'
  };
}

export function createVineToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 18, AGI: 10, VIT: 22, INT: 14, DEX: 10, LUK: 6, SPR: 12 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30032,
    stringKey: `token_vine_${idSuffix}`,
    name: '食人藤',
    type: 'monster',
    size: 'medium',
    race: 'plant',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '藤蔓纏繞',
    specialSkillEffect: '地屬性纏繞並附加牽制狀態',
    lootDropKey: 'MT21006'
  };
}

export function createSpiderToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 16, AGI: 18, VIT: 16, INT: 12, DEX: 16, LUK: 10, SPR: 10 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30033,
    stringKey: `token_spider_${idSuffix}`,
    name: '穴居蜘蛛',
    type: 'monster',
    size: 'medium',
    race: 'insect',
    element: 'dark',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '結網',
    specialSkillEffect: '噴吐蛛網附加 2 層遲緩',
    lootDropKey: 'MT41010'
  };
}

export function createTreantToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 26, AGI: 4, VIT: 32, INT: 18, DEX: 8, LUK: 4, SPR: 16 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30034,
    stringKey: `token_treant_${idSuffix}`,
    name: '樹精',
    type: 'monster',
    size: 'large',
    race: 'plant',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '落葉術',
    specialSkillEffect: '召喚飛葉造成範圍地屬性魔法傷害',
    lootDropKey: 'item_ether_crystal'
  };
}

export function createAncientTreantToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 32, AGI: 6, VIT: 38, INT: 24, DEX: 10, LUK: 6, SPR: 20 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30035,
    stringKey: `token_ancient_treant_${idSuffix}`,
    name: '古樹妖',
    type: 'monster',
    size: 'large',
    race: 'plant',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '大地震擊',
    specialSkillEffect: '造成重創範圍地屬性魔法巨創並附加 1 層暈眩',
    lootDropKey: 'item_ether_crystal'
  };
}

// =============================================================
// 5. 資源標記 (Resource Tokens)
// =============================================================

export const WoodResource: ResourceTokenEntity = {
  id: 31001,
  stringKey: 'res_wood',
  name: '原木',
  type: 'resource',
  sellPrice: 10,
  itemKey: 'MT21001',
  description: '平原地帶常見的普通原木。'
};

export const StoneResource: ResourceTokenEntity = {
  id: 31002,
  stringKey: 'res_stone',
  name: '碎石',
  type: 'resource',
  sellPrice: 10,
  itemKey: 'MT11002',
  description: '質地普通的堅硬碎石。'
};

export const DawnstarTearsResource: ResourceTokenEntity = {
  id: 31003,
  stringKey: 'res_dawnstar_tears',
  name: '晨星淚',
  type: 'resource',
  sellPrice: 25,
  itemKey: 'MT21004',
  description: '安迦羅平原深處盛開的晨露花朵。'
};

export const ScrapIronResource: ResourceTokenEntity = {
  id: 31011,
  stringKey: 'res_scrap_iron',
  name: '鐵屑',
  type: 'resource',
  sellPrice: 15,
  itemKey: 'MT11005',
  description: '下水道廢棄管線中收集的鐵屑。'
};

export const HardwoodResource: ResourceTokenEntity = {
  id: 31021,
  stringKey: 'res_hardwood',
  name: '硬木',
  type: 'resource',
  sellPrice: 20,
  itemKey: 'MT21007',
  description: '森林深處古樹的堅硬樹幹。'
};

export const SandCrystalResource: ResourceTokenEntity = {
  id: 31031,
  stringKey: 'res_sand_crystal',
  name: '沙晶',
  type: 'resource',
  sellPrice: 25,
  itemKey: 'MT11003',
  description: '沙漠高溫凝結而成的結晶石。'
};

// =============================================================
// 6. 環境標記 (Environment Tokens)
// =============================================================

export const BreezeEnvironment: EnvironmentTokenEntity = {
  id: 32001,
  stringKey: 'env_breeze',
  name: '微風',
  type: 'environment',
  injectedAttachments: ['haste'],
  triggerTiming: 'tick_start',
  description: '平原上的舒適微風，使全體隊員獲得 1 層【迅捷】(AV 消耗 -5%)。'
};

export const MuddySwampEnvironment: EnvironmentTokenEntity = {
  id: 32002,
  stringKey: 'env_muddy_swamp',
  name: '沼澤',
  type: 'environment',
  speedPenaltyPercent: 15,
  failureChancePercent: 10,
  injectedAttachments: ['slow'],
  triggerTiming: 'tick_start',
  description: '下水道與泥淖地形，全體掛載 1 層【遲緩】，作業有 10% 機率失敗。'
};

export const DarknessEnvironment: EnvironmentTokenEntity = {
  id: 32003,
  stringKey: 'env_darkness',
  name: '黑暗',
  type: 'environment',
  accuracyPenaltyPercent: 5,
  injectedAttachments: ['darkness'],
  triggerTiming: 'tick_start',
  description: '陰暗無光的地下水渠，全體掛載【黑暗】，判定成功率下降 5%。'
};

export const SandstormEnvironment: EnvironmentTokenEntity = {
  id: 32004,
  stringKey: 'env_sandstorm',
  name: '沙暴',
  type: 'environment',
  speedPenaltyPercent: 20,
  failureChancePercent: 15,
  injectedAttachments: ['slow', 'darkness'],
  triggerTiming: 'tick_start',
  description: '狂烈風沙侵襲，全體掛載【遲緩】與【黑暗】，作業有 15% 機率失敗。'
};

export const FogEnvironment: EnvironmentTokenEntity = {
  id: 32005,
  stringKey: 'env_fog',
  name: '濃霧',
  type: 'environment',
  accuracyPenaltyPercent: 10,
  injectedAttachments: ['hidden'],
  triggerTiming: 'tick_start',
  description: '森林瀰漫的深沉迷霧，所有戰場標記掛載【隱藏】，搜索探明難度增加。'
};

// =============================================================
// 7. 序章教學 3 時間帶 Spawn 矩陣
// =============================================================

export function getHiruruPlainsRescueSpawnMatrix(): MissionSpawnTick[] {
  return [
    {
      tickNumber: 1,
      monsters: [createHareToken('tick1_1')],
      resources: [{ ...WoodResource }, { ...StoneResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    {
      tickNumber: 2,
      monsters: [createRatToken('tick2_1')],
      resources: [{ ...DawnstarTearsResource }, { ...DawnstarTearsResource }],
      environments: []
    },
    {
      tickNumber: 3,
      monsters: [],
      resources: [],
      environments: []
    }
  ];
}

// =============================================================
// 8. 主線專屬委託【飛沙走石！沙漠大搜救】5 階段 7 時間帶 Spawn 矩陣
// =============================================================

export function getDesertRescueSpawnMatrix(): MissionSpawnTick[] {
  return [
    // Phase 1: 去程移動 (Tick 1) - 荒地行軍
    {
      tickNumber: 1,
      monsters: [createHareToken('p1_1'), createRatToken('p1_2')],
      resources: [{ ...StoneResource }, { ...WoodResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    // Phase 2: 任務目標 (Tick 2) - 搜尋蹤跡
    {
      tickNumber: 2,
      monsters: [createSnakeToken('p2_1'), createSnakeToken('p2_2')],
      resources: [{ ...DawnstarTearsResource }, { ...DawnstarTearsResource }],
      environments: [{ ...DarknessEnvironment }]
    },
    // Phase 3: 風沙趕路 (Tick 3 & Tick 4)
    {
      tickNumber: 3,
      monsters: [createCactusToken('p3_1'), createScorpionToken('p3_2')],
      resources: [{ ...SandCrystalResource }],
      environments: [{ ...SandstormEnvironment }]
    },
    {
      tickNumber: 4,
      monsters: [createScorpionToken('p4_1'), createSandWormToken('p4_2')],
      resources: [{ ...SandCrystalResource }, { ...StoneResource }],
      environments: [{ ...SandstormEnvironment }]
    },
    // Phase 4: 救援戰鬥 (Tick 5) - 核心決戰解救商隊
    {
      tickNumber: 5,
      monsters: [createScorpionToken('boss_1'), createSandWormToken('guard_1'), createSandWormToken('guard_2')],
      resources: [{ ...SandCrystalResource }, { ...SandCrystalResource }],
      environments: [{ ...SandstormEnvironment }]
    },
    // Phase 5: 抵達綠洲 (Tick 6 & Tick 7)
    {
      tickNumber: 6,
      monsters: [],
      resources: [{ ...SandCrystalResource }, { ...DawnstarTearsResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    {
      tickNumber: 7,
      monsters: [],
      resources: [{ ...DawnstarTearsResource }],
      environments: [{ ...BreezeEnvironment }]
    }
  ];
}

// =============================================================
// 9. 主線專屬委託【饒不了你！偷偷摸摸大作戰】6 階段 10 時間帶 Spawn 矩陣
// =============================================================

export function getForestTrackingSpawnMatrix(): MissionSpawnTick[] {
  return [
    // Phase 1: 前往森林 (Tick 1) - 移動
    {
      tickNumber: 1,
      monsters: [createWolfToken('track_1_1'), createHareToken('track_1_2')],
      resources: [{ ...HardwoodResource }, { ...StoneResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    // Phase 2: 林海突圍 (Tick 2 & Tick 3) - 任務 (戰鬥)
    {
      tickNumber: 2,
      monsters: [createWolfToken('track_2_1'), createWolfToken('track_2_2'), createVineToken('track_2_3')],
      resources: [{ ...DawnstarTearsResource }, { ...HardwoodResource }],
      environments: [{ ...FogEnvironment }]
    },
    {
      tickNumber: 3,
      monsters: [createSpiderToken('track_3_1'), createSpiderToken('track_3_2'), createVineToken('track_3_3')],
      resources: [{ ...HardwoodResource }],
      environments: [{ ...FogEnvironment }]
    },
    // Phase 3: 調查足跡 (Tick 4) - 任務 (搜索)
    {
      tickNumber: 4,
      monsters: [createSpiderToken('track_4_1')],
      resources: [{ ...DawnstarTearsResource }, { ...HardwoodResource }],
      environments: [{ ...FogEnvironment }]
    },
    // Phase 4: 鎖定追蹤 (Tick 5) - 移動 (追蹤)
    {
      tickNumber: 5,
      monsters: [createWolfToken('track_5_1')],
      resources: [{ ...HardwoodResource }],
      environments: [{ ...FogEnvironment }]
    },
    // Phase 5: 妖樹決戰 (Tick 6 & Tick 7) - 任務 (BOSS戰)
    {
      tickNumber: 6,
      monsters: [createTreantToken('mob_treant_1'), createTreantToken('mob_treant_2'), createVineToken('guard_vine_1')],
      resources: [{ ...HardwoodResource }, { ...HardwoodResource }],
      environments: [{ ...FogEnvironment }]
    },
    {
      tickNumber: 7,
      monsters: [createAncientTreantToken('boss_ancient_1'), createTreantToken('mob_treant_3'), createVineToken('guard_vine_2')],
      resources: [{ ...HardwoodResource }, { ...DawnstarTearsResource }],
      environments: [{ ...FogEnvironment }]
    },
    // Phase 6: 護送返回 (Tick 8, 9, 10) - 移動 (返回醫護所)
    {
      tickNumber: 8,
      monsters: [createWolfToken('track_8_1'), createHareToken('track_8_2')],
      resources: [{ ...HardwoodResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    {
      tickNumber: 9,
      monsters: [createWolfToken('track_9_1')],
      resources: [{ ...DawnstarTearsResource }],
      environments: [{ ...BreezeEnvironment }]
    },
    {
      tickNumber: 10,
      monsters: [],
      resources: [{ ...DawnstarTearsResource }],
      environments: [{ ...BreezeEnvironment }]
    }
  ];
}

// =============================================================
// 4. 三大區域擴充魔物標記 (RO / Lineage / TOS 經典體系)
// =============================================================

// --- 聖都安迦羅外圍 (平原 / 下水渠) ---

export function createWorkerAntToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 7, AGI: 10, VIT: 12, INT: 2, DEX: 8, LUK: 5, SPR: 4 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30101,
    stringKey: `token_worker_ant_${idSuffix}`,
    name: '工蟻',
    type: 'monster',
    size: 'small',
    race: 'insect',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '蟻酸噴射',
    specialSkillEffect: '腐蝕裝備防禦',
    lootDropKey: 'MT41005'
  };
}

export function createSoldierAntToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 14, AGI: 12, VIT: 14, INT: 3, DEX: 10, LUK: 6, SPR: 5 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30102,
    stringKey: `token_soldier_ant_${idSuffix}`,
    name: '兵蟻',
    type: 'monster',
    size: 'medium',
    race: 'insect',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '巨顎撕咬',
    specialSkillEffect: '開局先攻造成重度物理穿刺',
    lootDropKey: 'MT41003'
  };
}

export function createGoblinToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 11, AGI: 13, VIT: 9, INT: 6, DEX: 12, LUK: 10, SPR: 5 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30104,
    stringKey: `token_goblin_${idSuffix}`,
    name: '地精',
    type: 'monster',
    size: 'small',
    race: 'demi_human',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '投石牽制',
    specialSkillEffect: '遠程投石降低目標行動力',
    lootDropKey: 'MT91002'
  };
}

export function createWildBoarToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 18, AGI: 9, VIT: 16, INT: 2, DEX: 8, LUK: 5, SPR: 6 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30105,
    stringKey: `token_wild_boar_${idSuffix}`,
    name: '狂暴野豬',
    type: 'monster',
    size: 'large',
    race: 'animal',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '重裝衝撞',
    specialSkillEffect: '猛烈衝撞撼動前衛防線',
    lootDropKey: 'MT31004'
  };
}

// --- 希歐司綠洲 (荒漠 / 湖畔) ---

export function createBlackScorpionToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 13, AGI: 14, VIT: 13, INT: 4, DEX: 11, LUK: 7, SPR: 5 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30106,
    stringKey: `token_black_scorpion_${idSuffix}`,
    name: '黑蠍',
    type: 'monster',
    size: 'medium',
    race: 'insect',
    element: 'fire',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '流沙毒刺',
    specialSkillEffect: '毒刺貫穿目標並造成持續灼傷',
    lootDropKey: 'MT41002'
  };
}

export function createDesertSnakeToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 10, AGI: 18, VIT: 9, INT: 5, DEX: 15, LUK: 8, SPR: 5 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30108,
    stringKey: `token_desert_snake_${idSuffix}`,
    name: '毒蛇',
    type: 'monster',
    size: 'medium',
    race: 'reptile',
    element: 'poison',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge + 3,
    specialSkillName: '劇毒絞殺',
    specialSkillEffect: '敏捷纏繞並注入麻痺毒素',
    lootDropKey: 'MT31014'
  };
}

export function createCactusSpriteToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 9, AGI: 6, VIT: 15, INT: 9, DEX: 10, LUK: 9, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30109,
    stringKey: `token_cactus_sprite_${idSuffix}`,
    name: '仙人掌怪',
    type: 'monster',
    size: 'small',
    race: 'plant',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '針刺反震',
    specialSkillEffect: '受到近戰攻擊時反彈反震傷害',
    lootDropKey: 'MT21008'
  };
}

export function createLakeCrabToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 12, AGI: 7, VIT: 17, INT: 2, DEX: 8, LUK: 8, SPR: 5 };
  const derived = calculateDerivedStats({ attributes, level: 2 } as any);
  return {
    id: 30110,
    stringKey: `token_lake_crab_${idSuffix}`,
    name: '青鉗蟹',
    type: 'monster',
    size: 'medium',
    race: 'aquatic',
    element: 'water',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '硬殼防禦',
    specialSkillEffect: '大幅縮減受到的物理衝擊',
    lootDropKey: 'MT31002'
  };
}

// --- 森之城寨祈魯雅 (奔流河谷 / 密林) ---

export function createGhostWolfToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 15, AGI: 17, VIT: 11, INT: 6, DEX: 13, LUK: 8, SPR: 7 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30111,
    stringKey: `token_ghost_wolf_${idSuffix}`,
    name: '幽靈狼',
    type: 'monster',
    size: 'medium',
    race: 'animal',
    element: 'wind',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate + 0.08,
    actionSpeed: derived.actionGauge + 4,
    specialSkillName: '殘影疾奔',
    specialSkillEffect: '高速突進先攻撕咬',
    lootDropKey: 'MT31001'
  };
}

export function createManEaterVineToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 14, AGI: 5, VIT: 19, INT: 7, DEX: 10, LUK: 5, SPR: 9 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30112,
    stringKey: `token_man_eater_vine_${idSuffix}`,
    name: '食人藤',
    type: 'monster',
    size: 'large',
    race: 'plant',
    element: 'earth',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '藤蔓絞殺',
    specialSkillEffect: '束縛並阻礙成員作業行動',
    lootDropKey: 'MT21010'
  };
}

export function createGiantSpiderToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 13, AGI: 15, VIT: 12, INT: 8, DEX: 14, LUK: 7, SPR: 8 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30113,
    stringKey: `token_giant_spider_${idSuffix}`,
    name: '穴居蜘蛛',
    type: 'monster',
    size: 'medium',
    race: 'insect',
    element: 'poison',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '劇毒蛛網',
    specialSkillEffect: '噴吐黏性毒網降低全隊移動速',
    lootDropKey: 'MT41010'
  };
}

export function createParasiticTreeToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 12, AGI: 4, VIT: 22, INT: 10, DEX: 8, LUK: 6, SPR: 12 };
  const derived = calculateDerivedStats({ attributes, level: 4 } as any);
  return {
    id: 30114,
    stringKey: `token_parasitic_tree_${idSuffix}`,
    name: '寄生木',
    type: 'monster',
    size: 'large',
    race: 'plant',
    element: 'earth',
    behavior: 'passive',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: false,
    evasionRate: derived.evasionRate,
    actionSpeed: derived.actionGauge,
    specialSkillName: '腐木再生',
    specialSkillEffect: '每回合自癒恢復生命值',
    lootDropKey: 'MT22002'
  };
}

export function createForestWaspToken(idSuffix: string = '1'): MonsterTokenEntity {
  const attributes = { STR: 9, AGI: 22, VIT: 8, INT: 5, DEX: 16, LUK: 10, SPR: 6 };
  const derived = calculateDerivedStats({ attributes, level: 3 } as any);
  return {
    id: 30115,
    stringKey: `token_forest_wasp_${idSuffix}`,
    name: '赤針蜂',
    type: 'monster',
    size: 'small',
    race: 'insect',
    element: 'wind',
    behavior: 'active',
    attributes,
    derivedStats: derived,
    currentHp: derived.maxHp,
    maxHp: derived.maxHp,
    isPreemptive: true,
    evasionRate: derived.evasionRate + 0.12,
    actionSpeed: derived.actionGauge + 6,
    specialSkillName: '蜂群俯衝',
    specialSkillEffect: '高速多段先攻突刺',
    lootDropKey: 'MT32001'
  };
}

// =============================================================
// 8. 動態 Token 註冊表與解析器 (Dynamic Token Registries & Resolvers)
// =============================================================

export const MONSTER_REGISTRY: Record<string, (idSuffix?: string) => MonsterTokenEntity> = {
  hare: createHareToken,
  raging_hare: createRagingHareToken,
  token_hare: createHareToken,
  token_raging_hare: createRagingHareToken,
  rat: createRatToken,
  thief_rat: createThiefRatToken,
  token_rat: createRatToken,
  token_thief_rat: createThiefRatToken,
  caterpillar: createCaterpillarToken,
  grub: createGrubToken,
  token_caterpillar: createCaterpillarToken,
  token_grub: createGrubToken,
  boar_piglet: createBoarPigletToken,
  token_boar_piglet: createBoarPigletToken,
  sewer_rat: createSewerRatToken,
  token_sewer_rat: createSewerRatToken,
  leech: createLeechToken,
  token_leech: createLeechToken,
  mud_slime: createMudSlimeToken,
  token_mud_slime: createMudSlimeToken,
  poison_bat: createPoisonBatToken,
  token_poison_bat: createPoisonBatToken,
  scorpion: createScorpionToken,
  token_scorpion: createScorpionToken,
  sand_worm: createSandWormToken,
  token_sand_worm: createSandWormToken,
  snake: createSnakeToken,
  token_snake: createSnakeToken,
  cactus: createCactusToken,
  token_cactus: createCactusToken,
  wolf: createWolfToken,
  token_wolf: createWolfToken,
  vine: createVineToken,
  token_vine: createVineToken,
  spider: createSpiderToken,
  token_spider: createSpiderToken,
  treant: createTreantToken,
  token_treant: createTreantToken,
  ancient_treant: createAncientTreantToken,
  token_ancient_treant: createAncientTreantToken,
  worker_ant: createWorkerAntToken,
  token_worker_ant: createWorkerAntToken,
  soldier_ant: createSoldierAntToken,
  token_soldier_ant: createSoldierAntToken,
  goblin: createGoblinToken,
  token_goblin: createGoblinToken,
  wild_boar: createWildBoarToken,
  token_wild_boar: createWildBoarToken,
  black_scorpion: createBlackScorpionToken,
  token_black_scorpion: createBlackScorpionToken,
  desert_snake: createDesertSnakeToken,
  token_desert_snake: createDesertSnakeToken,
  cactus_sprite: createCactusSpriteToken,
  token_cactus_sprite: createCactusSpriteToken,
  lake_crab: createLakeCrabToken,
  token_lake_crab: createLakeCrabToken,
  ghost_wolf: createGhostWolfToken,
  token_ghost_wolf: createGhostWolfToken,
  man_eater_vine: createManEaterVineToken,
  token_man_eater_vine: createManEaterVineToken,
  giant_spider: createGiantSpiderToken,
  token_giant_spider: createGiantSpiderToken,
  parasitic_tree: createParasiticTreeToken,
  token_parasitic_tree: createParasiticTreeToken,
  forest_wasp: createForestWaspToken,
  token_forest_wasp: createForestWaspToken
};

export function resolveMonsterToken(key: string, idSuffix: string = '1'): MonsterTokenEntity | undefined {
  const cleanKey = key.replace(/_\d+$/, '').toLowerCase();
  const direct = MONSTER_REGISTRY[cleanKey] || MONSTER_REGISTRY[key.toLowerCase()];
  if (direct) {
    return direct(idSuffix);
  }
  for (const [k, fn] of Object.entries(MONSTER_REGISTRY)) {
    if (cleanKey.includes(k) || k.includes(cleanKey)) {
      return fn(idSuffix);
    }
  }
  return undefined;
}

export const RESOURCE_REGISTRY: Record<string, ResourceTokenEntity> = {
  res_wood: WoodResource,
  wood: WoodResource,
  item_wood: WoodResource,
  res_stone: StoneResource,
  stone: StoneResource,
  item_stone: StoneResource,
  res_dawnstar_tears: DawnstarTearsResource,
  dawnstar_tears: DawnstarTearsResource,
  item_dawnstar_tears: DawnstarTearsResource,
  res_scrap_iron: ScrapIronResource,
  scrap_iron: ScrapIronResource,
  item_iron_scrap: ScrapIronResource,
  res_hardwood: HardwoodResource,
  hardwood: HardwoodResource,
  item_hardwood: HardwoodResource,
  res_sand_crystal: SandCrystalResource,
  sand_crystal: SandCrystalResource,
  item_sand_crystal: SandCrystalResource
};

export function resolveResourceToken(key: string): ResourceTokenEntity | undefined {
  const cleanKey = key.toLowerCase();
  if (RESOURCE_REGISTRY[cleanKey]) {
    return { ...RESOURCE_REGISTRY[cleanKey] };
  }
  for (const [k, res] of Object.entries(RESOURCE_REGISTRY)) {
    if (cleanKey.includes(k) || k.includes(cleanKey)) {
      return { ...res };
    }
  }
  return undefined;
}

export const ENVIRONMENT_REGISTRY: Record<string, EnvironmentTokenEntity> = {
  env_breeze: BreezeEnvironment,
  breeze: BreezeEnvironment,
  env_muddy_swamp: MuddySwampEnvironment,
  muddy_swamp: MuddySwampEnvironment,
  swamp: MuddySwampEnvironment,
  env_darkness: DarknessEnvironment,
  darkness: DarknessEnvironment,
  env_sandstorm: SandstormEnvironment,
  sandstorm: SandstormEnvironment,
  env_fog: FogEnvironment,
  fog: FogEnvironment
};

export function resolveEnvironmentToken(key: string): EnvironmentTokenEntity | undefined {
  const cleanKey = key.toLowerCase();
  if (ENVIRONMENT_REGISTRY[cleanKey]) {
    return { ...ENVIRONMENT_REGISTRY[cleanKey] };
  }
  for (const [k, env] of Object.entries(ENVIRONMENT_REGISTRY)) {
    if (cleanKey.includes(k) || k.includes(cleanKey)) {
      return { ...env };
    }
  }
  return undefined;
}

export function executeEnvironmentToken(token: EnvironmentTokenEntity, _actorId?: string): {
  success: boolean;
  yieldedMarks: Partial<Record<string, number>>;
  clearedAttachments: string[];
} {
  token.isExecuted = true;
  return {
    success: true,
    yieldedMarks: token.onExecuteYields?.marks || { diligence: 1 },
    clearedAttachments: token.onExecuteYields?.clearedAttachments || []
  };
}

export function evaluateEnvironmentTimeout(token: EnvironmentTokenEntity): {
  hasTimedOut: boolean;
  damage: number;
  injectedAttachments: string[];
} {
  if (token.isExecuted || !token.timeoutTicks || (token.elapsedTicks ?? 0) < token.timeoutTicks) {
    return { hasTimedOut: false, damage: 0, injectedAttachments: [] };
  }
  return {
    hasTimedOut: true,
    damage: token.onTimeoutPenalties?.damage || 0,
    injectedAttachments: token.onTimeoutPenalties?.injectedAttachments || []
  };
}

