import type { PhaseTokenPool } from '../pool/tokenPool';
import type { SettlementTokenType } from '../pool/types';
import type { MasterSkill } from '../../data/skills';
import type { MasterItem } from '../../data/items';

export type JobRole = 'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | 'support';
export type ActionType = 'support' | 'search' | 'combat' | 'work';

export interface ParticipantPlan {
  characterId: string;
  name: string;
  role: JobRole;
  actions: ActionType[];
  equippedSkillIds?: string[];
  equippedItemIds?: string[];
  drawCapacity: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stats: {
    STR: number;
    AGI: number;
    VIT: number;
    INT: number;
    DEX: number;
    LUK: number;
    SPR: number;
  };
  attackStats?: {
    melee: number;
    ranged: number;
    magic: number;
  };
  pouchItems?: Array<{ itemId: string; quantity: number }>;
}

export interface TickContext {
  tickIndex: number;
  totalTicks: number;
  phaseId: string;
  pool: PhaseTokenPool;
  participants: ParticipantPlan[];
  skillsDb?: readonly MasterSkill[];
  itemsDb?: readonly MasterItem[];
}

export interface PersonalScore {
  characterId: string;
  name: string;
  tokensContributed: Partial<Record<SettlementTokenType, number>>;
  tokensExtracted: Partial<Record<SettlementTokenType, number>>;
  totalScore: number;
  mpSpent: number;
  hpLost: number;
  skillsUsed: string[];
  pouchItemsConsumed?: Array<{ itemId: string; quantity: number }>;
}

export interface TickResult {
  tickIndex: number;
  pool: PhaseTokenPool;
  squadContribution: Record<SettlementTokenType, number>;
  personalScores: Record<string, PersonalScore>;
  logs: string[];
  isPhaseFailed?: boolean;
}
