export type Gender = 'male' | 'female' | 'other';
export type Race = RaceType;
export type RaceType =
  | 'human'
  | 'highlander'
  | 'half_elf'
  | 'halfling'
  | 'swamp_kin'
  | 'beast_kin';

export type BackgroundType = 'noble' | 'commoner' | 'ronin';

export type AttributeKey = 'STR' | 'AGI' | 'VIT' | 'INT' | 'DEX' | 'LUK' | 'SPR';

export interface Attributes {
  STR: number;
  AGI: number;
  VIT: number;
  INT: number;
  DEX: number;
  LUK: number;
  SPR: number;
  [key: string]: number;
}

export interface RaceProfile {
  name: string;
  description: string;
  baseAttributes: Attributes;
  proficiencyBonus: number; // 0.01 to 0.03
  proficiencyCategory: string;
  chapter3SkillDirection: string;
  thresholdBonuses?: Record<number, Partial<Attributes>>; // e.g. { 10: { STR: 1, ... }, 20: ... }
}

export interface BackgroundProfile {
  name: string;
  openingNarrative: string;
}

export interface Character {
  id: string;
  name: string;
  playerName?: string;
  gender?: Gender;
  race: RaceType | null;
  background: BackgroundType | null;
  level: number;
  exp: number;
  silver: number;
  reputation: number;
  ancientGold: number;
  attributes: Attributes;
  stirSecretKey?: boolean;
  flags: Record<string, any>;
  createdAt: string;
  combatStats?: DerivedStats;
  derivedStats?: DerivedStats;
  skills?: Record<string, number>;
  skillThresholds?: Record<string, any>;
  inventory?: any[];
  equippedItems?: any[];
  [key: string]: any;
}

export interface DamageRange {
  min: number;
  max: number;
  bonusPercent: number;
}

export interface DerivedStats {
  hp?: number;
  mp?: number;
  currentHp?: number;
  currentMp?: number;
  maxHp: number;
  maxMp: number;
  atk?: number;
  physicalAtk?: number;
  matk?: number;
  magicalAtk?: number;
  pdef?: number;
  def?: number;
  physicalDef: number;
  magicDef: number;
  speed?: number;
  magicalDef?: number;
  meleeAtk: DamageRange;
  rangedAtk: DamageRange;
  magicAtk: DamageRange;
  hitRate: number;
  evasionRate: number;
  perfectEvasion: number;
  critRate: number;
  critDamageBonus: number;
  castSpeedBonus: number;
  weightCapacity: number;
  actionGauge: number;
}

export type EquipmentSlotKey = string;
