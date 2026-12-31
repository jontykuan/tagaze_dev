import type { CommissionType } from '../domain/event/types';

/**
 * Commissions Master Seed Data
 */
export interface CommissionPhaseDef {
  phaseIndex: number;
  phaseName: '去程移動' | '任務目標' | '返程移動' | string;
  ticksCount: number;
  spawnMatrix: {
    blankTokens?: Array<{ revealedKind: 'monster' | 'resource' | 'environment'; count: number }>;
    revealedMonsters?: string[];
    revealedResources?: string[];
    environmentHazards?: string[];
  };
  possibleIncidents?: string[];
}

export interface MasterCommission {
  id: string;
  title: string;
  description: string;
  regionId?: string;
  rank?: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | string;
  recommendedMembers?: number;
  minMembers?: number;
  rewardSilver?: number;
  rewardReputation?: number;
  rewardExp?: number;
  client?: string;
  category?: string;
  location?: string;
  type?: string;
  types?: CommissionType[];
  allowRandomIncidents?: boolean;
  rewards?: any;
  baseTicks?: number;
  environmentToken?: string;
  maxFatigue?: number;
  requiredRoles?: any;
  minLevel?: number;
  maxLevel?: number;
  difficultyLevel?: number;
  isOneTimeStory?: boolean;
  /** 若設定，須先完成此章節始可於 affordances 檢視與派遣（魔物獵人式階梯解鎖） */
  requiredAct?: string;
  levelRequirement?: number;
  phases?: CommissionPhaseDef[];
  lootTable?: Array<{ itemId: string; minQty: number; maxQty: number; weight: number }>;
  storyInjection?: {
    requiredNpcIds?: string[];
    lockedDepartureMode?: string;
    lockedLootContract?: string;
    lockedPositionsQuota?: Record<string, number>;
    coachingPolicyId?: string;
  };
}

export const SEEDED_COMMISSIONS: MasterCommission[] = [
  {
    id: 'CM40001',
    types: ['rescue'],
    allowRandomIncidents: false,
    title: '緊急緊急！希魯魯大救援！',
    regionId: 'ankala_plains',
    rank: 'E',
    isOneTimeStory: true,
    recommendedMembers: 2,
    minMembers: 2,
    rewardSilver: 350,
    rewardReputation: 2,
    rewardExp: 180,
    description: '安迦羅平原深處有負傷冒險者受困，護衛希魯魯前往現場施救並全員安全生還。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_raging_hare_1'],
          revealedResources: ['res_wood', 'res_stone']
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_thief_rat_1'],
          revealedResources: ['res_dawnstar_tears', 'res_dawnstar_tears']
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_grub_1'],
          revealedResources: []
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21004', minQty: 2, maxQty: 2, weight: 100 },
      { itemId: 'MT21001', minQty: 1, maxQty: 1, weight: 100 },
      { itemId: 'MT11002', minQty: 1, maxQty: 1, weight: 100 }
    ],
    storyInjection: {
      requiredNpcIds: ['NP05001'],
      lockedDepartureMode: 'manual_captain',
      lockedLootContract: 'sorted_contribution',
      lockedPositionsQuota: { vanguard: 1, aider: 1, guerrilla: 0, rearguard: 0 },
      coachingPolicyId: 'comm_01'
    }
  },
  {
    id: 'CM40002',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '安迦羅地下渠 (暗溝)：溝鼠與淤泥清理',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 450,
    rewardReputation: 2,
    rewardExp: 320,
    description: '深入地下水渠暗溝，討伐帶有疫病的溝鼠並清除障礙。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'monster', count: 2 }, { revealedKind: 'resource', count: 1 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 4,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'monster', count: 4 }, { revealedKind: 'resource', count: 3 }],
          environmentHazards: ['env_muddy_swamp']
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'monster', count: 2 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21001', minQty: 1, maxQty: 3, weight: 80 },
      { itemId: 'MT11002', minQty: 1, maxQty: 3, weight: 80 }
    ]
  },
  {
    id: 'CM40003',
    types: ['gathering'],
    allowRandomIncidents: false,
    title: '薄霧森林：魔力結晶採集',
    regionId: 'mist_forest',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 480,
    rewardReputation: 3,
    rewardExp: 350,
    description: '前往薄霧森林護送採集隊挖掘魔力結晶。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 4,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'monster', count: 3 }, { revealedKind: 'resource', count: 5 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          blankTokens: [{ revealedKind: 'monster', count: 2 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21004', minQty: 1, maxQty: 2, weight: 60 },
      { itemId: 'MT21001', minQty: 2, maxQty: 4, weight: 100 }
    ]
  },
  {
    id: 'CM40004',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '提美亞拉沙漠：風蝕蠍群討伐',
    regionId: 'timeyara_desert',
    rank: 'C',
    recommendedMembers: 4,
    minMembers: 2,
    rewardSilver: 850,
    rewardReputation: 5,
    rewardExp: 650,
    description: '進駐沙漠邊境，清除威脅商隊的毒尾黑蠍。'
  },
  // Chapter 1 Main CommissionSession Commissions
  {
    id: 'CM40006',
    types: ['exploration'],
    allowRandomIncidents: false,
    title: '失蹤商隊調查',
    regionId: 'timeyara_desert',
    rank: 'E',
    recommendedMembers: 2,
    minMembers: 2,
    rewardSilver: 310,
    rewardReputation: 2,
    rewardExp: 235,
    description: '穿越熱浪與沙暴，調查沙漠邊境狂暴沙蟲動向，並尋找失蹤商隊的下落。'
  },
  {
    id: 'CM40007',
    types: ['exploration'],
    allowRandomIncidents: false,
    title: '異常魔力之源',
    regionId: 'mist_forest',
    rank: 'E',
    recommendedMembers: 2,
    minMembers: 2,
    rewardSilver: 320,
    rewardReputation: 2,
    rewardExp: 240,
    description: '深入北方森林調查異常魔力波動與躁動魔物，確保通往森之城寨的道路安全。'
  },
  {
    id: 'CM40101',
    types: ['rescue'],
    allowRandomIncidents: false,
    title: '飛沙走石！沙漠大搜救',
    regionId: 'timeyara_desert',
    rank: 'D',
    isOneTimeStory: true,
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 800,
    rewardReputation: 3,
    rewardExp: 580,
    description: '護衛後衛藥劑師泰納深入風沙荒漠，突破黑蠍與沙蟲重圍，解救哈奇商隊並開通希歐司綠洲。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_hare_1', 'token_rat_1'],
          revealedResources: ['res_stone', 'res_wood'],
          environmentHazards: ['env_breeze']
        }
      },
      {
        phaseIndex: 2,
        phaseName: '搜尋下落',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_snake_1', 'token_snake_2'],
          revealedResources: ['res_dawnstar_tears', 'res_dawnstar_tears'],
          environmentHazards: ['env_darkness']
        }
      },
      {
        phaseIndex: 3,
        phaseName: '風沙趕路',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_cactus_1', 'token_scorpion_1', 'token_sand_worm_1'],
          revealedResources: ['res_sand_crystal', 'res_stone'],
          environmentHazards: ['env_sandstorm']
        }
      },
      {
        phaseIndex: 4,
        phaseName: '救援戰鬥',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_scorpion_boss', 'token_sand_worm_1', 'token_sand_worm_2'],
          revealedResources: ['res_sand_crystal', 'res_sand_crystal'],
          environmentHazards: ['env_sandstorm']
        }
      },
      {
        phaseIndex: 5,
        phaseName: '抵達綠洲',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: [],
          revealedResources: ['res_sand_crystal', 'res_dawnstar_tears'],
          environmentHazards: ['env_breeze']
        }
      }
    ],
    lootTable: [
      { itemId: 'MT11003', minQty: 2, maxQty: 4, weight: 100 },
      { itemId: 'MT21004', minQty: 1, maxQty: 2, weight: 80 }
    ],
    storyInjection: {
      requiredNpcIds: ['NP05007'],
      lockedDepartureMode: 'manual_captain',
      lockedLootContract: 'sorted_contribution',
      lockedPositionsQuota: { rearguard: 1, vanguard: 0, guerrilla: 0, aider: 0 },
      coachingPolicyId: 'comm_oasis_rescue'
    }
  },
  {
    id: 'CM40102',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '饒不了你！偷偷摸摸大作戰',
    regionId: 'mist_forest',
    rank: 'D',
    isOneTimeStory: true,
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 850,
    rewardReputation: 3,
    rewardExp: 620,
    description: '跟隨暴怒的佐咪與支援軍醫希魯魯深入密林，追查加加萊蹤跡，討伐古樹妖群並解救半精靈信使庫爾特。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '前往森林',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_wolf_1', 'token_hare_1'],
          revealedResources: ['res_hardwood', 'res_stone'],
          environmentHazards: ['env_breeze']
        }
      },
      {
        phaseIndex: 2,
        phaseName: '林海突圍',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_wolf_1', 'token_wolf_2', 'token_vine_1'],
          revealedResources: ['res_dawnstar_tears', 'res_hardwood'],
          environmentHazards: ['env_fog']
        }
      },
      {
        phaseIndex: 3,
        phaseName: '調查足跡',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_spider_1'],
          revealedResources: ['res_dawnstar_tears', 'res_hardwood'],
          environmentHazards: ['env_fog']
        }
      },
      {
        phaseIndex: 4,
        phaseName: '鎖定追蹤',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_wolf_1'],
          revealedResources: ['res_hardwood'],
          environmentHazards: ['env_fog']
        }
      },
      {
        phaseIndex: 5,
        phaseName: '妖樹決戰',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_ancient_treant_1', 'token_treant_1', 'token_vine_1'],
          revealedResources: ['res_hardwood', 'res_dawnstar_tears'],
          environmentHazards: ['env_fog']
        }
      },
      {
        phaseIndex: 6,
        phaseName: '護送返回',
        ticksCount: 3,
        spawnMatrix: {
          revealedMonsters: ['token_wolf_1', 'token_hare_1'],
          revealedResources: ['res_hardwood', 'res_dawnstar_tears'],
          environmentHazards: ['env_breeze']
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21007', minQty: 2, maxQty: 5, weight: 100 },
      { itemId: 'MT21004', minQty: 1, maxQty: 3, weight: 80 }
    ],
    storyInjection: {
      requiredNpcIds: ['NP05009', 'NP05001'],
      lockedDepartureMode: 'manual_captain',
      lockedLootContract: 'sorted_contribution',
      lockedPositionsQuota: { vanguard: 1, aider: 1, guerrilla: 0, rearguard: 0 },
      coachingPolicyId: 'comm_forest_tracking'
    }
  },

  // =============================================================
  // 區域一：聖都安迦羅外圍 (平原 / 地下水渠) - 8 大常規委託
  // =============================================================
  {
    id: 'CM40201',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '平原初階甘草與碎石採集',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 2,
    minMembers: 2,
    rewardSilver: 220,
    rewardReputation: 1,
    rewardExp: 160,
    description: '在聖都外圍草野採集甘草與碎石，補充醫護所調藥與工匠修繕物資。',
    phases: [
      { phaseIndex: 1, phaseName: '出發搜尋', ticksCount: 1, spawnMatrix: { revealedResources: ['res_stone', 'res_wood'] } },
      { phaseIndex: 2, phaseName: '採集作業', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_hare_1'], revealedResources: ['res_dawnstar_tears', 'res_stone'] } },
      { phaseIndex: 3, phaseName: '清點返程', ticksCount: 1, spawnMatrix: { revealedResources: ['res_wood'] } }
    ],
    lootTable: [{ itemId: 'MT21014', minQty: 2, maxQty: 5, weight: 100 }, { itemId: 'MT11002', minQty: 1, maxQty: 3, weight: 80 }, { itemId: 'MT21011', minQty: 2, maxQty: 4, weight: 85 }]
  },
  {
    id: 'CM40202',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '城外防務原木應急伐採',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 260,
    rewardReputation: 1,
    rewardExp: 195,
    description: '為加固聖都外環防禦拒馬，前往平原林帶伐採原木，注意防範野豬崽突襲。',
    phases: [
      { phaseIndex: 1, phaseName: '入林搜尋', ticksCount: 1, spawnMatrix: { revealedResources: ['res_wood'] } },
      { phaseIndex: 2, phaseName: '伐採原木', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_boar_piglet_1', 'token_hare_1'], revealedResources: ['res_wood', 'res_wood'] } },
      { phaseIndex: 3, phaseName: '運載返城', ticksCount: 1, spawnMatrix: { revealedResources: ['res_wood'] } }
    ],
    lootTable: [{ itemId: 'MT21001', minQty: 3, maxQty: 6, weight: 100 }, { itemId: 'MT31004', minQty: 1, maxQty: 2, weight: 60 }, { itemId: 'MT31005', minQty: 1, maxQty: 3, weight: 80 }]
  },
  {
    id: 'CM40203',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '暗渠廢棄鐵屑與黏液打撈',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 500,
    rewardReputation: 2,
    rewardExp: 360,
    description: '深入地下水渠暗溝，打撈生鏽鐵屑與黏液怪分泌物，環境極度泥濘。',
    phases: [
      { phaseIndex: 1, phaseName: '涉水探查', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_rat_1'], revealedResources: ['res_stone'], environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '暗溝打撈', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_poison_bat_1'], revealedResources: ['res_wood', 'res_stone'], environmentHazards: ['env_muddy_swamp'] } },
      { phaseIndex: 3, phaseName: '攀梯返程', ticksCount: 1, spawnMatrix: { revealedResources: [] } }
    ],
    lootTable: [{ itemId: 'MT11004', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT11005', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT41012', minQty: 2, maxQty: 4, weight: 90 }]
  },
  {
    id: 'CM40204',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '農莊外圍野豬群清剿',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 250,
    rewardReputation: 1,
    rewardExp: 185,
    description: '平原近郊農莊麥田屢遭暴躁野豬群破壞，迅速清剿領頭野豬並奪回糧食。',
    phases: [
      { phaseIndex: 1, phaseName: '循跡追蹤', ticksCount: 1, spawnMatrix: { revealedMonsters: ['token_hare_1'] } },
      { phaseIndex: 2, phaseName: '野豬決戰', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_wild_boar_1', 'token_boar_piglet_1'] } },
      { phaseIndex: 3, phaseName: '護送農產', ticksCount: 1, spawnMatrix: { revealedResources: ['res_wood'] } }
    ],
    lootTable: [{ itemId: 'MT31004', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT31005', minQty: 2, maxQty: 3, weight: 90 }, { itemId: 'MT31006', minQty: 2, maxQty: 3, weight: 85 }, { itemId: 'MT21001', minQty: 1, maxQty: 2, weight: 80 }]
  },
  {
    id: 'CM40205',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '暗渠工蟻巢穴與巨顎兵蟻肅清',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 540,
    rewardReputation: 2,
    rewardExp: 395,
    description: '地下水渠管壁遭巨蟻群蛀蝕，肅清築巢的工蟻與具備貫穿先攻的巨顎兵蟻。',
    phases: [
      { phaseIndex: 1, phaseName: '蟻穴前哨', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_worker_ant_1', 'token_worker_ant_2'], environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '主巢剿滅', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_soldier_ant_1', 'token_worker_ant_1', 'token_poison_bat_1'], environmentHazards: ['env_muddy_swamp'] } },
      { phaseIndex: 3, phaseName: '爆破封閉', ticksCount: 1, spawnMatrix: { revealedMonsters: ['token_worker_ant_1'] } }
    ],
    lootTable: [{ itemId: 'MT41003', minQty: 1, maxQty: 3, weight: 90 }, { itemId: 'MT41005', minQty: 2, maxQty: 4, weight: 100 }]
  },
  {
    id: 'CM40206',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '下水渠深處毒蝠與地精掃蕩',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 520,
    rewardReputation: 2,
    rewardExp: 380,
    description: '掃除盤踞在排水閥門的地精投石小隊，防範音波高速先攻毒蝠的連環突襲。',
    phases: [
      { phaseIndex: 1, phaseName: '突入暗道', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_poison_bat_1', 'token_rat_1'], environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '閥門殲敵', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_goblin_1', 'token_goblin_2', 'token_poison_bat_1'] } },
      { phaseIndex: 3, phaseName: '重啟水閥', ticksCount: 1, spawnMatrix: { revealedResources: ['res_stone'] } }
    ],
    lootTable: [{ itemId: 'MT31003', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT11004', minQty: 2, maxQty: 3, weight: 85 }, { itemId: 'MT91002', minQty: 2, maxQty: 3, weight: 80 }]
  },
  {
    id: 'CM40207',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '醫護所見習採藥隊伍護衛',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 270,
    rewardReputation: 2,
    rewardExp: 205,
    description: '護衛聖都醫護所見習修女前往平原草甸採集甘草與晨星淚，確保全員無傷。',
    phases: [
      { phaseIndex: 1, phaseName: '護送啟程', ticksCount: 1, spawnMatrix: { revealedMonsters: ['token_hare_1'], revealedResources: ['res_wood'] } },
      { phaseIndex: 2, phaseName: '藥田警戒', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_boar_piglet_1', 'token_caterpillar_1'], revealedResources: ['res_dawnstar_tears', 'res_stone'] } },
      { phaseIndex: 3, phaseName: '平安返城', ticksCount: 1, spawnMatrix: { revealedResources: ['res_wood'] } }
    ],
    lootTable: [{ itemId: 'MT21014', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT21004', minQty: 1, maxQty: 2, weight: 80 }]
  },
  {
    id: 'CM40208',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '鍛造鋪礦石運輸車隊護衛',
    regionId: 'ankala_plains',
    rank: 'D',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 600,
    rewardReputation: 3,
    rewardExp: 440,
    description: '佛卡鍛造鋪自近郊採石場運載重型黑鐵礦石，沿途抵抗野豬群與地精搶劫。',
    phases: [
      { phaseIndex: 1, phaseName: '礦場會合', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_hare_1', 'token_goblin_1'], revealedResources: ['res_stone'] } },
      { phaseIndex: 2, phaseName: '突破重圍', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_wild_boar_1', 'token_goblin_1', 'token_boar_piglet_1'], revealedResources: ['res_stone'] } },
      { phaseIndex: 3, phaseName: '押運進城', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_hare_1'], revealedResources: ['res_stone'] } }
    ],
    lootTable: [{ itemId: 'MT11001', minQty: 2, maxQty: 4, weight: 95 }, { itemId: 'MT11004', minQty: 2, maxQty: 4, weight: 90 }, { itemId: 'MT11002', minQty: 3, maxQty: 6, weight: 100 }]
  },

  // =============================================================
  // 區域二：希歐司綠洲 (荒漠腹地 / 喀喀里希湖畔) - 8 大常規委託
  // =============================================================
  {
    id: 'CM40209',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '喀喀里希湖畔水草採集',
    regionId: 'sios_oasis',
    rank: 'E',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 280,
    rewardReputation: 1,
    rewardExp: 210,
    description: '在喀喀里希湖畔淺灘採集滋補水草，小心潛伏於蘆葦叢中的青鉗蟹。',
    phases: [
      { phaseIndex: 1, phaseName: '湖畔漫步', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } },
      { phaseIndex: 2, phaseName: '水草割取', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_lake_crab_1'], revealedResources: ['res_dawnstar_tears', 'res_sand_crystal'] } },
      { phaseIndex: 3, phaseName: '返回集會', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21003', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT31002', minQty: 1, maxQty: 2, weight: 70 }]
  },
  {
    id: 'CM40210',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '綠洲萎縮泉眼純淨水源汲取',
    regionId: 'sios_oasis',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 540,
    rewardReputation: 2,
    rewardExp: 395,
    description: '因綠洲水位持續萎縮、水危機加劇，需深入殘存泉眼取水並留意哈奇商行近期的保護費帳本動向，同時防範空中干擾。',
    phases: [
      { phaseIndex: 1, phaseName: '前往泉眼', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_cactus_sprite_1'], revealedResources: ['res_sand_crystal'] } },
      { phaseIndex: 2, phaseName: '汲取淨水', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_desert_snake_1', 'token_lake_crab_1'], revealedResources: ['res_dawnstar_tears'] } },
      { phaseIndex: 3, phaseName: '滿載歸營', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21009', minQty: 2, maxQty: 5, weight: 100 }, { itemId: 'MT21003', minQty: 1, maxQty: 3, weight: 80 }]
  },
  {
    id: 'CM40211',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '乾旱沙丘仙人掌肉蒐集',
    regionId: 'timeyara_desert',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 580,
    rewardReputation: 2,
    rewardExp: 425,
    description: '頂著炎熱沙暴前往沙漠沙丘割取多汁仙人掌肉，抵抗針刺怪物的反震反擊。',
    phases: [
      { phaseIndex: 1, phaseName: '頂風跋涉', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_desert_snake_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 2, phaseName: '沙丘割取', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_cactus_sprite_1', 'token_cactus_sprite_2'], revealedResources: ['res_sand_crystal', 'res_stone'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 3, phaseName: '撤回營地', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21008', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT11003', minQty: 2, maxQty: 3, weight: 80 }]
  },
  {
    id: 'CM40212',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '湖畔青鉗蟹與水鳥討伐',
    regionId: 'sios_oasis',
    rank: 'E',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 290,
    rewardReputation: 1,
    rewardExp: 215,
    description: '喀喀里希湖畔青鉗蟹甲殼堅硬且夾傷多名漁工，前衛持盾破防並清除威脅。',
    phases: [
      { phaseIndex: 1, phaseName: '灘涂搜索', ticksCount: 1, spawnMatrix: { revealedMonsters: ['token_lake_crab_1'] } },
      { phaseIndex: 2, phaseName: '青鉗蟹討伐', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_lake_crab_1', 'token_lake_crab_2'] } },
      { phaseIndex: 3, phaseName: '清點漁灘', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT31002', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT11003', minQty: 1, maxQty: 2, weight: 80 }]
  },
  {
    id: 'CM40213',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '流沙黑蠍群與劇毒毒蛇清剿',
    regionId: 'timeyara_desert',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 610,
    rewardReputation: 3,
    rewardExp: 450,
    description: '沙漠流沙地帶黑蠍與毒蛇繁衍過盛，先發制人消滅毒針威脅。',
    phases: [
      { phaseIndex: 1, phaseName: '深入流沙', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_desert_snake_1', 'token_black_scorpion_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 2, phaseName: '蠍巢殲滅', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_black_scorpion_1', 'token_black_scorpion_2', 'token_desert_snake_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 3, phaseName: '排毒返程', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT41002', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT31014', minQty: 2, maxQty: 3, weight: 90 }]
  },
  {
    id: 'CM40214',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '狂沙深處巨型沙蟲獵殺',
    regionId: 'timeyara_desert',
    rank: 'C',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 1020,
    rewardReputation: 5,
    rewardExp: 780,
    description: '沙漠腹地出現鑽地巨型沙蟲，極高單體爆發吞噬路過商隊，號召高階前衛合力獵殺。',
    phases: [
      { phaseIndex: 1, phaseName: '沙海追蹤', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_black_scorpion_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 2, phaseName: '沙蟲決戰', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_worm_1', 'token_sand_worm_2', 'token_black_scorpion_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 3, phaseName: '剝甲撤退', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT41001', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT11003', minQty: 3, maxQty: 6, weight: 90 }]
  },
  {
    id: 'CM40215',
    types: ['transport'],
    allowRandomIncidents: false,
    title: '綠洲捕魚工夜間作業護衛',
    regionId: 'sios_oasis',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 300,
    rewardReputation: 2,
    rewardExp: 225,
    description: '護衛綠洲漁工至深水區捕獲珍稀湖魚，防範夜行性沙漠毒蛇偷襲。',
    phases: [
      { phaseIndex: 1, phaseName: '登船出發', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } },
      { phaseIndex: 2, phaseName: '夜間撒網', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_desert_snake_1', 'token_lake_crab_1'], revealedResources: ['res_dawnstar_tears'] } },
      { phaseIndex: 3, phaseName: '歸港卸貨', ticksCount: 1, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT31002', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT21009', minQty: 1, maxQty: 3, weight: 80 }]
  },
  {
    id: 'CM40216',
    types: ['transport'],
    allowRandomIncidents: false,
    title: '哈奇商行沙行駱駝商隊護衛',
    regionId: 'timeyara_desert',
    rank: 'D',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 640,
    rewardReputation: 3,
    rewardExp: 470,
    description: '護衛哈奇商隊的大型駱駝車隊穿越強沙暴地段，擊退黑蠍與沙蟲截擊。',
    phases: [
      { phaseIndex: 1, phaseName: '整隊出發', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_desert_snake_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 2, phaseName: '突破沙暴', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_black_scorpion_1', 'token_sand_worm_1'], environmentHazards: ['env_sandstorm'] } },
      { phaseIndex: 3, phaseName: '安全抵港', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_cactus_sprite_1'], revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT11003', minQty: 3, maxQty: 6, weight: 100 }, { itemId: 'MT41002', minQty: 1, maxQty: 2, weight: 80 }]
  },

  // =============================================================
  // 區域三：森之城寨祈魯雅 (奔流河谷 / 古木密林) - 8 大常規委託
  // =============================================================
  {
    id: 'CM40217',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '巨木林蔭硬木與菌菇採集',
    regionId: 'mist_forest',
    rank: 'E',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 290,
    rewardReputation: 1,
    rewardExp: 215,
    description: '在大密林林蔭下層採集優質硬木與發光菌菇，驅趕干擾作業的小型樹精。',
    phases: [
      { phaseIndex: 1, phaseName: '步入密林', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } },
      { phaseIndex: 2, phaseName: '伐採採菇', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'], revealedResources: ['res_hardwood', 'res_dawnstar_tears'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '返回哨所', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT21007', minQty: 3, maxQty: 5, weight: 100 }, { itemId: 'MT21006', minQty: 8, maxQty: 10, weight: 90 }]
  },
  {
    id: 'CM40218',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '發光樹皮與古木魔晶採集',
    regionId: 'mist_forest',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 580,
    rewardReputation: 2,
    rewardExp: 425,
    description: '採集寄生木上生長的發光樹皮與魔力結晶，供精靈木工鍛造所精煉。',
    phases: [
      { phaseIndex: 1, phaseName: '搜尋古木', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 2, phaseName: '剝取樹皮', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_parasitic_tree_1', 'token_man_eater_vine_1'], revealedResources: ['res_hardwood', 'res_dawnstar_tears'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '穿霧返程', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT22002', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT21007', minQty: 2, maxQty: 4, weight: 80 }]
  },
  {
    id: 'CM40219',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '密林深處解毒草與藤蔓採掘',
    regionId: 'mist_forest',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 560,
    rewardReputation: 2,
    rewardExp: 410,
    description: '在濃霧瀰漫的藤蔓谷地採集高純度解毒草本與韌性活體藤蔓。',
    phases: [
      { phaseIndex: 1, phaseName: '深入谷地', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 2, phaseName: '割取草藥', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_giant_spider_1', 'token_man_eater_vine_1'], revealedResources: ['res_dawnstar_tears', 'res_hardwood'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '原路折返', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'CS11004', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT21010', minQty: 2, maxQty: 3, weight: 90 }]
  },
  {
    id: 'CM40220',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '林冠赤針蜂窩剿滅',
    regionId: 'mist_forest',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 300,
    rewardReputation: 1,
    rewardExp: 225,
    description: '巨木棧道上方築有多座赤針蜂窩，高速多段先攻威脅巡林隊，必須徹底摘除。',
    phases: [
      { phaseIndex: 1, phaseName: '攀爬樹冠', ticksCount: 1, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'] } },
      { phaseIndex: 2, phaseName: '蜂群決戰', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1', 'token_forest_wasp_2'] } },
      { phaseIndex: 3, phaseName: '摘取蜂巢', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT32001', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT21007', minQty: 1, maxQty: 2, weight: 70 }]
  },
  {
    id: 'CM40221',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '食人藤蔓與穴居蜘蛛巢穴拔除',
    regionId: 'mist_forest',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 610,
    rewardReputation: 3,
    rewardExp: 450,
    description: '密林隘口被食人藤與劇毒蜘蛛網封鎖，前鋒持刃斬斷絞殺藤蔓並消滅毒蛛。',
    phases: [
      { phaseIndex: 1, phaseName: '突破隘口', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_man_eater_vine_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 2, phaseName: '巢穴掃蕩', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_giant_spider_1', 'token_man_eater_vine_1', 'token_giant_spider_2'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '燒毀餘藤', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT41010', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT21010', minQty: 2, maxQty: 3, weight: 90 }]
  },
  {
    id: 'CM40222',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '密林幽靈狼群與暴熊討伐',
    regionId: 'mist_forest',
    rank: 'C',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 1100,
    rewardReputation: 5,
    rewardExp: 850,
    description: '大密林深處出現幽靈狼群與暴熊，具備極高閃避與重型撕裂物理傷害。',
    phases: [
      { phaseIndex: 1, phaseName: '密林循聲', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_ghost_wolf_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 2, phaseName: '狼群決戰', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_ghost_wolf_1', 'token_ghost_wolf_2', 'token_giant_spider_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '收取戰利', ticksCount: 2, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT31001', minQty: 2, maxQty: 4, weight: 100 }, { itemId: 'MT21007', minQty: 3, maxQty: 5, weight: 90 }]
  },
  {
    id: 'CM40223',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '巡林草藥師深林勘查護衛',
    regionId: 'mist_forest',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 310,
    rewardReputation: 2,
    rewardExp: 230,
    description: '護衛祈魯雅精靈草藥師深入巨木林海辨識藥源，防範空中赤針蜂俯衝。',
    phases: [
      { phaseIndex: 1, phaseName: '哨所集合', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } },
      { phaseIndex: 2, phaseName: '林海勘查', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1', 'token_man_eater_vine_1'], revealedResources: ['res_dawnstar_tears'] } },
      { phaseIndex: 3, phaseName: '安全折返', ticksCount: 1, spawnMatrix: { revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'CS11004', minQty: 2, maxQty: 3, weight: 100 }, { itemId: 'MT32001', minQty: 1, maxQty: 2, weight: 70 }]
  },
  {
    id: 'CM40224',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '巨木鍛造所原木運載隊護衛',
    regionId: 'mist_forest',
    rank: 'D',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 650,
    rewardReputation: 3,
    rewardExp: 480,
    description: '護衛滿載千年古木的精靈挽車穿越幽靈狼盤踞區域，安全運抵巨木鍛造所。',
    phases: [
      { phaseIndex: 1, phaseName: '起運護衛', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 2, phaseName: '狼群阻截', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_ghost_wolf_1', 'token_man_eater_vine_1'], environmentHazards: ['env_fog'] } },
      { phaseIndex: 3, phaseName: '送達工房', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_forest_wasp_1'], revealedResources: ['res_hardwood'] } }
    ],
    lootTable: [{ itemId: 'MT21007', minQty: 3, maxQty: 6, weight: 100 }, { itemId: 'MT31001', minQty: 1, maxQty: 3, weight: 80 }]
  },

  // Kaidra Sidequest Special Commission (Private Party / Friends Only)
  {
    id: 'CM40301',
    types: ['transport'],
    allowRandomIncidents: false,
    title: '護衛被誤解的藥草師至沙漠遺跡入口',
    regionId: 'timeyara_desert',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 560,
    rewardReputation: 3,
    rewardExp: 410,
    description: '凱德拉私下委託的秘密任務。護送被鎮民誤會為女巫的善良藥草師安全離開聖都，護送至沙漠遺跡入口座標。嚴禁聖都居民同行，僅限信任之好友。',
    phases: [
      { phaseIndex: 1, phaseName: '夜間避開巡邏', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_night_patrol'] } },
      { phaseIndex: 2, phaseName: '穿越沙漠邊緣', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1'], environmentHazards: ['env_heat'] } },
      { phaseIndex: 3, phaseName: '抵達沙漠枯木交界處', ticksCount: 2, spawnMatrix: { revealedResources: ['res_cactus_flesh'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 1, maxQty: 2, weight: 100 }]
  },

  // =============================================================
  // 6. ANKALA REGIONAL REPEATABLE 3x3 COMMISSIONS (Rank F, E, D)
  // =============================================================
  // Tier 1: Rank F (2 Members | 4 Ticks: 1 -> 2 -> 1 | Rep: 0)
  {
    id: 'CM40401',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '菜園大危機！拔胡蘿蔔還是拔田鼠？',
    regionId: 'ankala_plains',
    rank: 'F',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 140,
    rewardReputation: 0,
    rewardExp: 105,
    description: '【委託人：菜園老奶奶】菜園裡的胡蘿蔔全被貪吃的田鼠啃壞了！雖然只是些小傢伙，但老人家腿腳不便，懇請冒險者幫忙清理田地。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_rat_1'],
          revealedResources: ['res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 1 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_rat_1', 'token_rat_2', 'token_grub_1'],
          revealedResources: ['res_wood', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedMonsters: ['token_grub_1'],
          revealedResources: ['res_wood']
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21001', minQty: 1, maxQty: 3, weight: 100 },
      { itemId: 'MT11002', minQty: 1, maxQty: 2, weight: 80 }
    ]
  },
  {
    id: 'CM40402',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '火候不夠！替鐵匠鋪收集木炭原料',
    regionId: 'ankala_plains',
    rank: 'F',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 120,
    rewardReputation: 0,
    rewardExp: 90,
    description: '【委託人：木工學徒加爾】鐵匠鋪的爐火快熄滅了，急需大量優質乾燥木材作為木炭原料。平原邊緣有些風乾的枝幹，請新人冒險者順路採集回來。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 1,
        spawnMatrix: {
          environmentHazards: ['env_breeze'],
          revealedResources: ['res_wood', 'res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_grub_1'],
          revealedResources: ['res_wood', 'res_wood', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedResources: ['res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 1 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21001', minQty: 2, maxQty: 4, weight: 100 },
      { itemId: 'MT11002', minQty: 1, maxQty: 2, weight: 80 }
    ]
  },
  {
    id: 'CM40403',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '路面平整！護衛市政修理工',
    regionId: 'ankala_plains',
    rank: 'F',
    recommendedMembers: 1,
    minMembers: 1,
    rewardSilver: 160,
    rewardReputation: 0,
    rewardExp: 120,
    description: '【委託人：市政路政巡檢工】平原幹道有幾處路面因雨水沖刷受損，工匠需要前往修補，路上偶有狂躁野兔滋擾，需要冒險者隨行照料護送。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedResources: ['res_stone'],
          blankTokens: [{ revealedKind: 'monster', count: 1 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_hare_1', 'token_rat_1'],
          revealedResources: ['res_stone', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 1,
        spawnMatrix: {
          revealedResources: ['res_stone']
        }
      }
    ],
    lootTable: [
      { itemId: 'MT11002', minQty: 2, maxQty: 4, weight: 100 },
      { itemId: 'MT21001', minQty: 1, maxQty: 2, weight: 80 }
    ]
  },

  // Tier 2: Rank E (3 Members | 6 Ticks: 2 -> 2 -> 2 | Rep: 1)
  {
    id: 'CM40404',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '驅逐不速之客！幼野豬討伐',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 240,
    rewardReputation: 1,
    rewardExp: 175,
    description: '【委託人：城郊農戶老漢】最近成群的幼野豬從灌木叢竄出踐踏農作物！野豬崽皮糙肉厚且具攻擊性，需要有實戰經驗的冒險者小隊予以驅逐討伐。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_boar_piglet_1', 'token_rat_1', 'token_rat_2', 'token_grub_1'],
          revealedResources: ['res_wood', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 3 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_boar_piglet_1', 'token_boar_piglet_2', 'token_rat_1', 'token_rat_2', 'token_rat_3', 'token_grub_1'],
          revealedResources: ['res_wood', 'res_stone', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_rat_1', 'token_rat_2', 'token_grub_1'],
          revealedResources: ['res_wood', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 3 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT31004', minQty: 1, maxQty: 2, weight: 90 },
      { itemId: 'MT21001', minQty: 1, maxQty: 3, weight: 100 },
      { itemId: 'MT11002', minQty: 1, maxQty: 2, weight: 80 }
    ]
  },
  {
    id: 'CM40405',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '花海中的麻煩小蟲！',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 230,
    rewardReputation: 1,
    rewardExp: 165,
    description: '【委託人：藥劑師艾琳】平原花海中出現了過量繁殖的毛蟲與害蟲，正在啃食稀有的晨星之淚草藥！請小隊前往驅逐害蟲並採收完整的晨星之淚。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_grub_1'],
          revealedResources: ['res_wood', 'res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_grub_1', 'token_grub_2', 'token_grub_3'],
          revealedResources: ['res_dawnstar_tears', 'res_dawnstar_tears'],
          blankTokens: [{ revealedKind: 'resource', count: 3 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_rat_1'],
          revealedResources: ['res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21004', minQty: 1, maxQty: 3, weight: 90 },
      { itemId: 'MT21001', minQty: 2, maxQty: 4, weight: 100 }
    ]
  },
  {
    id: 'CM40406',
    types: ['transport'],
    allowRandomIncidents: true,
    title: '顛簸麥浪！護送滿載小麥的搖晃牛車',
    regionId: 'ankala_plains',
    rank: 'E',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 250,
    rewardReputation: 1,
    rewardExp: 185,
    description: '【委託人：酒館採購員】從城郊農莊滿載小麥的牛車正要進城，但近期郊道顛簸且有野豬竄動，需要可靠的小隊沿途護衛，保證小麥完好送達。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_rat_1', 'token_rat_2'],
          revealedResources: ['res_wood'],
          blankTokens: [{ revealedKind: 'monster', count: 1 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_muddy_swamp'],
          revealedMonsters: ['token_boar_piglet_1', 'token_boar_piglet_2', 'token_hare_1'],
          revealedResources: ['res_wood', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_boar_piglet_1'],
          revealedResources: ['res_wood'],
          blankTokens: [{ revealedKind: 'resource', count: 1 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT21001', minQty: 2, maxQty: 3, weight: 100 },
      { itemId: 'MT31004', minQty: 1, maxQty: 1, weight: 60 },
      { itemId: 'MT11002', minQty: 1, maxQty: 2, weight: 80 }
    ]
  },

  // Tier 3: Rank D (3~4 Members | 6 Ticks: 2 -> 2 -> 2 | Rep: 2)
  {
    id: 'CM40407',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '黏糊糊派對！這裡好臭我聽不見',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 470,
    rewardReputation: 2,
    rewardExp: 340,
    description: '【委託人：地下管道巡查員】下水道暗渠深處傳來奇怪的吵鬧聲與撲騰水聲，淤泥史萊姆與巨水蛭群聚成災！請深入骯髒潮濕的下水道進行清剿。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_poison_bat_1', 'token_mud_slime_1'],
          revealedResources: ['res_scrap_iron', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_muddy_swamp'],
          revealedMonsters: ['token_leech_1', 'token_leech_2', 'token_mud_slime_1', 'token_poison_bat_1'],
          revealedResources: ['res_scrap_iron'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_mud_slime_1'],
          revealedResources: ['res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT31003', minQty: 1, maxQty: 3, weight: 90 },
      { itemId: 'MT91002', minQty: 1, maxQty: 2, weight: 80 },
      { itemId: 'MT11002', minQty: 1, maxQty: 3, weight: 100 }
    ]
  },
  {
    id: 'CM40408',
    types: ['gathering'],
    allowRandomIncidents: true,
    title: '漆黑中的閃光！小心陰暗潮濕爬行者',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 460,
    rewardReputation: 2,
    rewardExp: 330,
    description: '【委託人：鍊金學徒】地下暗渠深處有天然沉積的稀有金屬鐵屑與礦物碎片，但該區域終年昏暗且有毒蝠出沒，需要兼具戰鬥與採集能力的隊伍前往探索。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_darkness'],
          revealedMonsters: ['token_poison_bat_1'],
          revealedResources: ['res_scrap_iron'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_darkness'],
          revealedMonsters: ['token_poison_bat_1', 'token_mud_slime_1'],
          revealedResources: ['res_scrap_iron', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 3 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_mud_slime_1'],
          revealedResources: ['res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT11002', minQty: 2, maxQty: 4, weight: 100 },
      { itemId: 'MT31003', minQty: 1, maxQty: 2, weight: 70 }
    ]
  },
  {
    id: 'CM40409',
    types: ['exploration'],
    allowRandomIncidents: true,
    title: '人口調查！地下世界的居民',
    regionId: 'ankala_sewers',
    rank: 'D',
    recommendedMembers: 4,
    minMembers: 4,
    rewardSilver: 490,
    rewardReputation: 2,
    rewardExp: 360,
    description: '【委託人：市政戶籍登記官】市政廳派遣戶籍官深入暗溝深處登記散居底層的流民與工蟻穴分佈，暗溝環境險惡且有地精與溝鼠出沒，必須由精銳隊伍貼身護送。',
    phases: [
      {
        phaseIndex: 1,
        phaseName: '去程移動',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_darkness'],
          revealedMonsters: ['token_sewer_rat_1', 'token_poison_bat_1'],
          revealedResources: ['res_stone'],
          blankTokens: [{ revealedKind: 'monster', count: 1 }]
        }
      },
      {
        phaseIndex: 2,
        phaseName: '任務目標',
        ticksCount: 2,
        spawnMatrix: {
          environmentHazards: ['env_muddy_swamp'],
          revealedMonsters: ['token_goblin_1', 'token_worker_ant_1', 'token_mud_slime_1', 'token_sewer_rat_1'],
          revealedResources: ['res_scrap_iron', 'res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 2 }]
        }
      },
      {
        phaseIndex: 3,
        phaseName: '返程移動',
        ticksCount: 2,
        spawnMatrix: {
          revealedMonsters: ['token_goblin_1', 'token_sewer_rat_1'],
          revealedResources: ['res_stone'],
          blankTokens: [{ revealedKind: 'resource', count: 1 }]
        }
      }
    ],
    lootTable: [
      { itemId: 'MT91002', minQty: 1, maxQty: 3, weight: 100 },
      { itemId: 'MT41005', minQty: 1, maxQty: 2, weight: 80 },
      { itemId: 'MT31003', minQty: 1, maxQty: 2, weight: 70 }
    ]  },
  {
    id: 'CM40302',
    types: ['transport'],
    allowRandomIncidents: false,
    title: '安迦羅平原衛兵護衛',
    regionId: 'ankala_plains',
    rank: 'D',
    isOneTimeStory: true,
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 700,
    rewardReputation: 3,
    rewardExp: 520,
    description: '護衛滿載加固裝備的軍械車隊穿越安迦羅平原，運抵城外衛兵哨所。',
    phases: [
      { phaseIndex: 1, phaseName: '去程巡邏', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_hare_1', 'token_rat_1'] } },
      { phaseIndex: 2, phaseName: '突破截道', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_wild_boar_1', 'token_goblin_1'], revealedResources: ['res_stone'] } },
      { phaseIndex: 3, phaseName: '運抵哨所', ticksCount: 2, spawnMatrix: { revealedMonsters: ['token_hare_1'] } }
    ],
    lootTable: [{ itemId: 'MT11002', minQty: 2, maxQty: 4, weight: 100 }]
  },
  {
    id: 'CM40303',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '黑吃黑吃黑',
    regionId: 'timeyara_desert',
    rank: 'C',
    isOneTimeStory: true,
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 1180,
    rewardReputation: 4,
    rewardExp: 840,
    description: '隨同昆比前往沙漠截擊黑吃黑的竊賊，奪回失竊項鍊線索。',
    phases: [
      { phaseIndex: 1, phaseName: '前往沙漠', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_heat'] } },
      { phaseIndex: 2, phaseName: '擊敗魔物', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_snake_1'] } },
      { phaseIndex: 3, phaseName: '擊敗盜賊', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_goblin_1', 'token_rat_1'] } },
      { phaseIndex: 4, phaseName: '返回皮皮幫據點', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    storyInjection: {
      requiredNpcIds: ['NP05015'],
      lockedPositionsQuota: { guerrilla: 1 }
    }
  },
  {
    id: 'CM40304',
    types: ['subjugation'],
    allowRandomIncidents: false,
    title: '訓練場決鬥',
    regionId: 'ankala_city',
    rank: 'C',
    isOneTimeStory: true,
    recommendedMembers: 1,
    minMembers: 1,
    requiredRoles: {},
    rewardSilver: 1000,
    rewardReputation: 5,
    rewardExp: 720,
    description: '應傑米恩要求在訓練場進行一對一單挑決鬥，檢驗彼此實力。',
    phases: [
      { phaseIndex: 1, phaseName: '前往訓練場', ticksCount: 1, spawnMatrix: {} },
      { phaseIndex: 2, phaseName: '與傑米恩戰鬥', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_goblin_1'] } },
      { phaseIndex: 3, phaseName: '回到皮皮幫據點', ticksCount: 1, spawnMatrix: {} }
    ],
    storyInjection: {
      lockedDepartureMode: 'solo_captain'
    }
  },
  {
    id: 'CM40305',
    types: ['transport'],
    allowRandomIncidents: false,
    title: '暗渠穿行護衛',
    regionId: 'ankala_sewers',
    rank: 'C',
    isOneTimeStory: true,
    recommendedMembers: 3,
    minMembers: 3,
    rewardSilver: 1300,
    rewardReputation: 5,
    rewardExp: 920,
    description: '護送沙奈與傑米恩穿過地下暗渠水道，避開險阻抵達目的地。',
    phases: [
      { phaseIndex: 1, phaseName: '前往地下渠', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '穿過險要水道', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_poison_bat_1', 'token_rat_1'] } },
      { phaseIndex: 3, phaseName: '擊退攔路魔物', ticksCount: 3, spawnMatrix: { revealedMonsters: ['token_goblin_1', 'token_rat_1'] } },
      { phaseIndex: 4, phaseName: '抵達目的地', ticksCount: 1, spawnMatrix: {} }
    ],
    storyInjection: {
      requiredNpcIds: ['NP05014', 'NP05010'],
      lockedPositionsQuota: { vanguard: 1, rearguard: 1 }
    }
  },

  // =============================================================
  // 7. STAGE 2 HIGH-TIER COMMISSIONS (Rank B & A — 魔物獵人式階梯解鎖)
  // =============================================================
  {
    id: 'CM40501',
    types: ['subjugation', 'exploration'],
    allowRandomIncidents: true,
    title: '[B 級] 暗渠深處秘錄奪回',
    regionId: 'ankala_sewers',
    rank: 'B',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 3,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1 },
    rewardSilver: 2600,
    rewardReputation: 12,
    rewardExp: 1400,
    description: '第二章收束後安迦羅解鎖之高階暗渠委託：深入暗渠深處清剿盤踞魔物並奪回散落之驗藥紀錄。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_poison_bat_1', 'token_goblin_1', 'token_rat_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_iron_ore'] } }
    ],
    lootTable: [{ itemId: 'MT11002', minQty: 2, maxQty: 4, weight: 100 }]
  },
  {
    id: 'CM40502',
    types: ['exploration', 'subjugation'],
    allowRandomIncidents: true,
    title: '[B 級] 沙漠遺跡外圍探索與人偶警戒',
    regionId: 'timeyara_desert',
    rank: 'B',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 3,
    requiredRoles: { vanguard: 1, guerrilla: 1, rearguard: 1 },
    rewardSilver: 2800,
    rewardReputation: 14,
    rewardExp: 1550,
    description: '提美亞拉沙漠進階委託：偵查沙漠深處遺跡外圍並應對古代自動人偶與沙蠍群。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_heat'] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_sand_scorpion_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'environment', count: 1 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 2, maxQty: 3, weight: 100 }]
  },
  {
    id: 'CM40503',
    types: ['subjugation', 'rescue'],
    allowRandomIncidents: true,
    title: '[B 級] 沼人暗河入口水位異常清剿',
    regionId: 'swamp_settlement',
    rank: 'B',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 3,
    requiredRoles: { vanguard: 1, aider: 1, rearguard: 1 },
    rewardSilver: 3000,
    rewardReputation: 15,
    rewardExp: 1650,
    description: '沼人聚落高階層起始委託：處理暗河入口水位異常並清剿隨濁水上湧之原始種魔物。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_darkness'] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_poison_bat_1', 'token_snake_1', 'token_goblin_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_dawnstar_tears'] } }
    ],
    lootTable: [{ itemId: 'MT21004', minQty: 2, maxQty: 4, weight: 100 }]
  },
  {
    id: 'CM40504',
    types: ['subjugation', 'transport'],
    allowRandomIncidents: true,
    title: '[B 級] 獸化人聚落外圍降靈壓制實證',
    regionId: 'beastkin_settlement',
    rank: 'B',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 3,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1 },
    rewardSilver: 3100,
    rewardReputation: 15,
    rewardExp: 1700,
    description: '獸化人聚落高階層起始委託：護送商隊並協助壓制受汙染影響而狂暴化之外圍魔物。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { blankTokens: [{ revealedKind: 'monster', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_goblin_1', 'token_sand_scorpion_1', 'token_snake_1'] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_wood'] } }
    ],
    lootTable: [{ itemId: 'MT11002', minQty: 3, maxQty: 5, weight: 100 }]
  },
  {
    id: 'CM40601',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '[A 級] 地下暗河深處突變種討伐',
    regionId: 'swamp_settlement',
    rank: 'A',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 4500,
    rewardReputation: 22,
    rewardExp: 2400,
    description: '高難度 A 級四人滿編委託：深入地下暗河最深處，討伐受裂縫汙染異變之突變種魔物群。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_darkness'], blankTokens: [{ revealedKind: 'monster', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_poison_bat_1', 'token_goblin_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21004', minQty: 3, maxQty: 6, weight: 100 }]
  },
  {
    id: 'CM40602',
    types: ['subjugation', 'exploration'],
    allowRandomIncidents: true,
    title: '[A 級] 北境雪原裂縫汙染魔物掃蕩',
    regionId: 'northern_highlands',
    rank: 'A',
    requiredAct: 'act_20000_05',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 4800,
    rewardReputation: 24,
    rewardExp: 2600,
    description: '北境城鎮高難度 A 級委託：於裂縫吹襲雪原之際，全崗位協同清剿狂暴汙染魔物並回收觀測樣本。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_heat'], blankTokens: [{ revealedKind: 'environment', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_goblin_1', 'token_poison_bat_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_iron_ore'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 3, maxQty: 5, weight: 100 }]
  },
  {
    id: 'CM40505',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '[B 級] 北境雪原魔物清剿',
    regionId: 'northern_highlands',
    rank: 'B',
    requiredAct: 'act_40000_01',
    recommendedMembers: 4,
    minMembers: 3,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1 },
    rewardSilver: 3300,
    rewardReputation: 16,
    rewardExp: 1850,
    description: '北境城鎮起始高難度 B 級委託：清剿沿北境雪原外圍逼近哨卡的狂暴雪原魔物群。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { blankTokens: [{ revealedKind: 'monster', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_goblin_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_iron_ore'] } }
    ],
    lootTable: [{ itemId: 'MT11002', minQty: 3, maxQty: 5, weight: 100 }]
  },
  {
    id: 'CM40603',
    types: ['transport', 'subjugation'],
    allowRandomIncidents: true,
    title: '[A 級] 北境商道護衛與襲擊者追蹤',
    regionId: 'northern_highlands',
    rank: 'A',
    requiredAct: 'act_40000_02',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 5200,
    rewardReputation: 26,
    rewardExp: 2800,
    description: '北境假襲擊高峰期之 A 級滿編委託：護衛商隊穿越雪原商道並追蹤嫁禍雙方的神秘襲擊者。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { blankTokens: [{ revealedKind: 'environment', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_goblin_1', 'token_poison_bat_1', 'token_sand_scorpion_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 4, maxQty: 6, weight: 100 }]
  },

  // =============================================================
  // 8. STAGE 3 ENDGAME S-RANK COMMISSIONS (S 級逐步解鎖，不綁單一節點)
  // =============================================================
  {
    id: 'CM40701',
    types: ['subjugation'],
    allowRandomIncidents: true,
    title: '[S 級] 王都地下殘黨據點討伐',
    regionId: 'ankala_sewers',
    rank: 'S',
    requiredAct: 'act_50000_02',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 7200,
    rewardReputation: 35,
    rewardExp: 3800,
    description: '高難度 S 級滿編委託：清剿藏匿於王都地底暗渠之奪捨二王子殘黨主力據點。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_darkness'], blankTokens: [{ revealedKind: 'monster', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_goblin_1', 'token_poison_bat_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 3 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_iron_ore'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 4, maxQty: 7, weight: 100 }]
  },
  {
    id: 'CM40702',
    types: ['subjugation', 'rescue'],
    allowRandomIncidents: true,
    title: '[S 級] 祈魯雅森林古祭壇汙染壓制',
    regionId: 'mist_forest',
    rank: 'S',
    requiredAct: 'act_60000_01',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 7800,
    rewardReputation: 38,
    rewardExp: 4200,
    description: '高難度 S 級滿編委託：結合降靈術與契約之法壓制祈魯雅古祭壇外溢之狂暴汙染魔物群。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { blankTokens: [{ revealedKind: 'environment', count: 1 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_poison_bat_1', 'token_goblin_1', 'token_sand_scorpion_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 3 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_dawnstar_tears'] } }
    ],
    lootTable: [{ itemId: 'MT21004', minQty: 5, maxQty: 8, weight: 100 }]
  },
  {
    id: 'CM40703',
    types: ['subjugation', 'exploration'],
    allowRandomIncidents: true,
    title: '[S 級] 北境次元裂縫汙染具現討伐',
    regionId: 'northern_highlands',
    rank: 'S',
    requiredAct: 'act_60000_03',
    recommendedMembers: 4,
    minMembers: 4,
    requiredRoles: { vanguard: 1, guerrilla: 1, aider: 1, rearguard: 1 },
    rewardSilver: 8800,
    rewardReputation: 45,
    rewardExp: 4800,
    description: '終局常駐 S 級委託：於北境裂縫周邊討伐汙染具現魔物（非首領戰），作為轉生前後累積實力之試煉。',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 2, spawnMatrix: { environmentHazards: ['env_heat'], blankTokens: [{ revealedKind: 'monster', count: 2 }] } },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 4, spawnMatrix: { revealedMonsters: ['token_sand_scorpion_1', 'token_goblin_1', 'token_poison_bat_1', 'token_snake_1'], blankTokens: [{ revealedKind: 'monster', count: 3 }] } },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 2, spawnMatrix: { revealedResources: ['res_sand_crystal'] } }
    ],
    lootTable: [{ itemId: 'MT21012', minQty: 5, maxQty: 8, weight: 100 }]
  }
];

// -------------------------------------------------------------
// 5. MASTER ITEMS CATALOGUE (Tier 0 ~ Tier 2)
// -------------------------------------------------------------

export type { CommissionSessionState, CommissionSessionMemberStatus } from '../domain/mission/types';
