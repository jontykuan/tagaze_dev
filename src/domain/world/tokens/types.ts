import type { Attributes, DerivedStats } from '../../character/types';

export type TokenType = 'monster' | 'resource' | 'environment';
export type MonsterSize = 'small' | 'medium' | 'large';
export type MonsterRace = 'human' | 'plant' | 'animal' | 'insect' | 'undead' | 'spirit' | 'inorganic' | 'demon' | 'demi_human' | 'reptile' | 'aquatic';
export type ElementType = 'neutral' | 'earth' | 'fire' | 'water' | 'wind' | 'light' | 'dark' | 'poison';

export interface MonsterTokenEntity {
  id: number;
  stringKey: string;
  name: string;
  type: 'monster';
  size: MonsterSize;
  race: MonsterRace;
  element: ElementType;
  behavior: 'active' | 'passive';
  attributes: Attributes;
  derivedStats: DerivedStats;
  currentHp: number;
  maxHp: number;
  isPreemptive: boolean;       // 先攻狀態
  evasionRate: number;         // 閃避率
  actionSpeed: number;        // 行動速度
  specialSkillName?: string;
  specialSkillEffect?: string;
  lootDropKey?: string;
}

export interface ResourceTokenEntity {
  id: number;
  stringKey: string;
  name: string;
  type: 'resource';
  sellPrice: number;
  itemKey: string;
  description: string;
}

export interface EnvironmentTokenEntity {
  id: number;
  stringKey: string;
  name: string;
  type: 'environment';
  speedPenaltyPercent?: number; // 行動值減速百分比 (相容舊版)
  failureChancePercent?: number;// 作業失敗率
  accuracyPenaltyPercent?: number; // 判定成功率懲罰
  injectedAttachments?: string[]; // 自動掛載之標準 Attachment Key (如 slow, haste, darkness)
  triggerTiming?: 'tick_start' | 'on_work' | 'tick_end';
  description: string;
  isExecuted?: boolean;
  timeoutTicks?: number;
  elapsedTicks?: number;
  onExecuteYields?: { marks?: Partial<Record<string, number>>; clearedAttachments?: string[] };
  onTimeoutPenalties?: { damage?: number; injectedAttachments?: string[] };
}

export interface MissionSpawnTick {
  tickNumber: number;
  monsters: MonsterTokenEntity[];
  resources: ResourceTokenEntity[];
  environments: EnvironmentTokenEntity[];
}
