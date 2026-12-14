export type { AttributeKey } from './types';
export type { Character } from './types';
export type { RaceType, BackgroundType, Gender, Race } from './types';
import type {
  RaceType,
  BackgroundType,
  AttributeKey,
  Attributes,
  RaceProfile,
  BackgroundProfile,
  Character,
  DerivedStats
} from './types';

export const ORDERED_ORIGIN_KEYS: BackgroundType[] = ['noble', 'commoner', 'ronin'];

export const ORIGIN_PROFILES: Record<BackgroundType, BackgroundProfile> = {
  noble: {
    name: '貴族',
    openingNarrative: '你曾是富庶家族的後裔，雖因變故流落至此，但仍保有良好的禮儀與學識。'
  },
  commoner: {
    name: '平民',
    openingNarrative: '你在安迦羅城外的農莊與集市長大，熟悉市井冷暖與日常勞作。'
  },
  ronin: {
    name: '流民',
    openingNarrative: '經歷過邊境動盪與遷徙洗禮的流浪者，具備極強的生存野性與適應力。'
  }
};

export const RACE_PROFILES: Record<RaceType, RaceProfile> = {
  human: {
    name: '純血人類',
    description: '安迦羅大陸最初的開拓者。儘管在魔神浩劫中失去了諸多神聖遺產，但人類憑藉極高的精神韌性與萬用適應力，建立了最後的庇護城邦。你流淌著最初開拓者的血脈，具備均衡的能力與敏銳的外交人脈天賦。',
    baseAttributes: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
    proficiencyBonus: 0.01,
    proficiencyCategory: '全技能熟練度',
    chapter3SkillDirection: '萬用外交與人脈網絡',
    thresholdBonuses: {
      10: { STR: 1, AGI: 1, VIT: 1, INT: 1, DEX: 1, LUK: 1, SPR: 1 },
      20: { SPR: 3 },
      30: { STR: 2, INT: 2 },
      40: { STR: 2, AGI: 2, VIT: 2, INT: 2, DEX: 2, LUK: 2, SPR: 2 },
      50: { SPR: 5, LUK: 3 },
      60: { STR: 3, AGI: 3, VIT: 3, INT: 3, DEX: 3, LUK: 3, SPR: 3 },
      70: { SPR: 6, DEX: 4 },
      80: { STR: 4, AGI: 4, VIT: 4, INT: 4, DEX: 4, LUK: 4, SPR: 4 },
      90: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      99: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 7 }
    }
  },
  highlander: {
    name: '高原人',
    description: '來自北境蒼脊峰巒的勇猛氏族。在稀薄的高山空氣與極寒風雪中淬鍊出如鋼鐵般厚重的身軀與肺活量。高原人性格沉默寡言，但一旦揮舞重兵器便如崩落的雪崩般勢不可擋。',
    baseAttributes: { STR: 10, AGI: 6, VIT: 10, INT: 4, DEX: 7, LUK: 5, SPR: 8 },
    proficiencyBonus: 0.02,
    proficiencyCategory: '重武器/防禦技能',
    chapter3SkillDirection: '高空適應與不屈意志',
    thresholdBonuses: {
      10: { STR: 2, VIT: 1 },
      20: { STR: 3, VIT: 2 },
      30: { VIT: 4, STR: 2 },
      40: { STR: 4, VIT: 3 },
      50: { STR: 5, VIT: 5 },
      60: { STR: 6, VIT: 5 },
      70: { STR: 7, VIT: 6 },
      80: { STR: 8, VIT: 7 },
      90: { STR: 10, VIT: 8 },
      99: { STR: 15, VIT: 12 }
    }
  },
  half_elf: {
    name: '半精靈',
    description: '古精靈王國衰亡後，與人類融合的後裔。雙耳微尖，眼眸中流轉著常人無法窺視的原生魔能微光。你生來對自然元素與古咒詠唱有著非凡的感知力，是行走於理智與魔能邊界的探求者。',
    baseAttributes: { STR: 4, AGI: 7, VIT: 5, INT: 11, DEX: 9, LUK: 6, SPR: 8 },
    proficiencyBonus: 0.02,
    proficiencyCategory: '元素/詠唱技能',
    chapter3SkillDirection: '自然感應與魔力過載',
    thresholdBonuses: {
      10: { INT: 2, DEX: 1 },
      20: { INT: 3, DEX: 2 },
      30: { INT: 4, SPR: 2 },
      40: { INT: 5, DEX: 2 },
      50: { INT: 6, SPR: 4 },
      60: { INT: 7, DEX: 4 },
      70: { INT: 8, SPR: 5 },
      80: { INT: 9, DEX: 6 },
      90: { INT: 11, SPR: 7 },
      99: { INT: 16, SPR: 10 }
    }
  },
  halfling: {
    name: '半身人',
    description: '居於低矮丘陵與綠蔭深處的靈巧種族。雖然身形僅及常人一半，卻擁有驚人的手部靈巧度與與生俱來的非凡幸運。在危機四伏的死局中，半身人往往能憑藉第六感避開致命的一擊。',
    baseAttributes: { STR: 4, AGI: 9, VIT: 5, INT: 6, DEX: 10, LUK: 11, SPR: 5 },
    proficiencyBonus: 0.02,
    proficiencyCategory: '輕武器/潛行技能',
    chapter3SkillDirection: '絕處逢生與幸運庇護',
    thresholdBonuses: {
      10: { AGI: 2, LUK: 1 },
      20: { AGI: 3, LUK: 2 },
      30: { LUK: 4, DEX: 2 },
      40: { AGI: 4, LUK: 3 },
      50: { LUK: 6, AGI: 4 },
      60: { AGI: 6, LUK: 5 },
      70: { LUK: 8, DEX: 5 },
      80: { AGI: 8, LUK: 7 },
      90: { LUK: 10, AGI: 8 },
      99: { LUK: 15, AGI: 12 }
    }
  },
  swamp_kin: {
    name: '沼人',
    description: '繁衍於瘴氣瀰漫的南方腐水澤地。長期與各類劇毒魔植共生，使沼人的皮膚具備天然的抗毒鱗紋，體質極度耐受各類負面減益。他們精通草藥調配與生存陷阱，是陰影中的耐力大師。',
    baseAttributes: { STR: 7, AGI: 4, VIT: 9, INT: 7, DEX: 6, LUK: 5, SPR: 12 },
    proficiencyBonus: 0.02,
    proficiencyCategory: '藥草/生存/減益',
    chapter3SkillDirection: '瘴氣抗性與草藥煉製',
    thresholdBonuses: {
      10: { VIT: 2, SPR: 1 },
      20: { VIT: 3, SPR: 2 },
      30: { SPR: 4, VIT: 2 },
      40: { VIT: 4, SPR: 3 },
      50: { SPR: 6, VIT: 4 },
      60: { VIT: 6, SPR: 5 },
      70: { SPR: 8, VIT: 5 },
      80: { VIT: 8, SPR: 7 },
      90: { SPR: 10, VIT: 8 },
      99: { SPR: 15, VIT: 12 }
    }
  },
  beast_kin: {
    name: '化獸人',
    description: '繼承荒古巨獸狂暴血脈的獸耳戰士。在平靜的外表下潛藏著隨時可能爆發的野獸本能。在近身肉搏中，化獸人能爆發出超越常理的純粹破壞力與高速衝刺反應。',
    baseAttributes: { STR: 13, AGI: 9, VIT: 8, INT: 3, DEX: 5, LUK: 7, SPR: 5 },
    proficiencyBonus: 0.03,
    proficiencyCategory: '物理打擊/近戰',
    chapter3SkillDirection: '野獸直覺與狂化爆發',
    thresholdBonuses: {
      10: { STR: 3 },
      20: { STR: 4, AGI: 1 },
      30: { STR: 5, AGI: 2 },
      40: { STR: 6, AGI: 2 },
      50: { STR: 8, AGI: 3 },
      60: { STR: 9, AGI: 4 },
      70: { STR: 11, AGI: 4 },
      80: { STR: 13, AGI: 5 },
      90: { STR: 15, AGI: 6 },
      99: { STR: 22, AGI: 8 }
    }
  }
};

export const BACKGROUND_PROFILES: Record<BackgroundType, BackgroundProfile> = {
  noble: {
    name: '貴族',
    openingNarrative: '曾經擁有赫赫有名的頭銜，然而在魔神浩劫後的廢墟中，已無人在乎貴族的名號。'
  },
  commoner: {
    name: '平民',
    openingNarrative: '習慣了底層生活的辛酸，擁有極強的適應力與求生常識。'
  },
  ronin: {
    name: '浪人',
    openingNarrative: '在荒野各處流浪的無主武士，習慣以刀劍與本能面對各種突發危險。'
  }
};

/**
 * Calculates attribute upgrade cost incorporating relative attribute tension.
 * Tension pairs: (STR vs DEX), (VIT vs AGI), (INT vs LUK).
 */
export function calculateAttributeUpgradeCost(
  currentStatValue: number,
  targetKey: AttributeKey = 'STR',
  attributes?: Attributes
): number {
  const baseCost = 100;
  const factor = 1.15;
  let tension = 0;

  if (attributes) {
    if (targetKey === 'DEX') tension = Math.max(0, attributes.STR - attributes.DEX) * 0.03;
    if (targetKey === 'STR') tension = Math.max(0, attributes.DEX - attributes.STR) * 0.03;
    if (targetKey === 'AGI') tension = Math.max(0, attributes.VIT - attributes.AGI) * 0.03;
    if (targetKey === 'VIT') tension = Math.max(0, attributes.AGI - attributes.VIT) * 0.03;
    if (targetKey === 'LUK') tension = Math.max(0, attributes.INT - attributes.LUK) * 0.03;
    if (targetKey === 'INT') tension = Math.max(0, attributes.LUK - attributes.INT) * 0.03;
  }

  const rawCost = baseCost * Math.pow(factor, Math.max(0, currentStatValue - 5));
  return Math.floor(rawCost * (1 + tension));
}

/**
 * 技能槽位開放上限：基礎4格，後續依解放天賦加成擴展
 */
export function getMaxSkillSlots(_level?: number, extraSkillSlots: number = 0): number {
  return 4 + (extraSkillSlots > 0 ? extraSkillSlots : 0);
}

/**
 * Creates an uninitialized character (Name: "未知", all attributes: 5)
 */
let lastTimestamp = 0n;
let snowflakeSequence = 0n;

export function generateSnowflakeCharacterId(nodeId: number = 1): string {
  const epoch = 1704067200000n; // 2024-01-01T00:00:00Z
  let now = BigInt(Date.now());
  if (now === lastTimestamp) {
    snowflakeSequence = (snowflakeSequence + 1n) & 4095n;
    if (snowflakeSequence === 0n) {
      while (now <= lastTimestamp) {
        now = BigInt(Date.now());
      }
    }
  } else {
    snowflakeSequence = 0n;
  }
  lastTimestamp = now;

  const timeOffset = (now - epoch) << 22n;
  const node = BigInt(nodeId % 1024) << 12n;
  const snowflake = timeOffset | node | snowflakeSequence;
  return `CH${snowflake.toString().padStart(18, '0')}`;
}

export function generateCharacterId(seq?: number | string): string {
  if (typeof seq === 'string' && /^CH(\d{5}|\d{18,19})$/.test(seq)) return seq;
  if (typeof seq === 'number' && seq >= 100000000000000000) return `CH${seq}`;
  if (typeof seq === 'number') return `CH${String(seq).padStart(5, '0')}`;
  return generateSnowflakeCharacterId();
}

export function createUninitializedCharacter(id?: string): Character {
  return {
    id: id || generateCharacterId(),
    name: '未知',
    race: null,
    background: null,
    level: 1,
    exp: 0,
    silver: 500,
    reputation: 0,
    ancientGold: 0,
    flags: {},
    attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
    createdAt: new Date().toISOString()
  };
}

/**
 * Initializes character with chosen name, race, and background. Overwrites panel to race base attributes.
 */
export function initializeCharacter(char: Character, name: string, race: RaceType, background: BackgroundType): Character {
  const raceProfile = RACE_PROFILES[race];
  return {
    ...char,
    name,
    race,
    background,
    origin: background,
    attributes: { ...raceProfile.baseAttributes }
  } as any;
}

/**
 * Creates an initialized character instance given name, race, and background.
 */
export function createCharacter(name: string, race: RaceType, background: BackgroundType): Character {
  const uninit = createUninitializedCharacter();
  return initializeCharacter(uninit, name, race, background);
}

/**
 * Calculates effective attributes including level-threshold racial bonuses.
 */
export function calculateEffectiveAttributes(char: Character): Attributes {
  const effective = { ...char.attributes };

  if (char.race && RACE_PROFILES[char.race]?.thresholdBonuses) {
    const bonuses = RACE_PROFILES[char.race].thresholdBonuses!;
    Object.entries(bonuses).forEach(([lvlStr, statBonus]) => {
      const thresholdLvl = parseInt(lvlStr, 10);
      if (char.level >= thresholdLvl) {
        Object.entries(statBonus).forEach(([statKey, bonusVal]) => {
          const key = statKey as AttributeKey;
          effective[key] = (effective[key] || 0) + (bonusVal || 0);
        });
      }
    });
  }

  return effective;
}

/**
 * Upgrades a specific attribute by 1 point, consuming EXP and incrementing character level.
 */
export function upgradeAttribute(char: Character, statKey: AttributeKey): Character {
  const currentVal = char.attributes[statKey];
  const cost = calculateAttributeUpgradeCost(currentVal, statKey, char.attributes);

  if (char.exp < cost) {
    throw new Error(`Insufficient EXP: Requires ${cost} EXP, but character only has ${char.exp}.`);
  }

  const updatedAttributes = {
    ...char.attributes,
    [statKey]: currentVal + 1
  };

  return {
    ...char,
    exp: char.exp - cost,
    level: char.level + 1,
    attributes: updatedAttributes
  };
}

/**
 * Calculates 14 derived stats incorporating actionGauge and AGI overspeed penalties for Hit/Crit.
 */
export function calculateDerivedStats(char: Character): DerivedStats {
  const { STR, AGI, VIT, INT, DEX, LUK, SPR } = char.attributes;

  const agiOverspeed = Math.max(0, AGI - 15);
  const buildAtkRange = (rawMin: number, rawMax: number, bonusPercent: number) => {
    const max = Math.floor(rawMax);
    return { min: Math.min(Math.floor(rawMin), max), max, bonusPercent };
  };

  return {
    maxHp: Math.floor(100 + VIT * 16 + SPR * 6),
    maxMp: Math.floor(50 + INT * 14 + SPR * 8),
    meleeAtk: buildAtkRange(DEX * 1.8, STR * 3.0, Math.floor(LUK / 5) * 0.01),
    rangedAtk: buildAtkRange(AGI * 1.8, DEX * 3.0, Math.floor(INT / 5) * 0.01),
    magicAtk: buildAtkRange(STR * 1.2, INT * 3.2, Math.floor(LUK / 5) * 0.01),
    physicalDef: Math.floor(VIT * 2.0 + STR * 0.6),
    magicDef: Math.floor(SPR * 2.0 + INT * 0.6),
    hitRate: Math.floor(DEX * 2.2 + LUK * 0.8 - agiOverspeed * 0.3),
    evasionRate: Math.floor(AGI * 2.0),
    perfectEvasion: Math.floor(LUK * 0.6 + DEX * 0.2),
    critRate: Math.floor(LUK * 0.7 + DEX * 0.3 - agiOverspeed * 0.2),
    critDamageBonus: Math.floor(LUK * 0.5 + DEX * 0.3),
    castSpeedBonus: Math.floor(DEX * 1.4 + INT * 0.8),
    weightCapacity: Math.floor(500 + STR * 50 + VIT * 20),
    actionGauge: Math.floor(100 + AGI * 2.0 + VIT * 1.5 + (char.level || 1) * 1.0)
  };
}
