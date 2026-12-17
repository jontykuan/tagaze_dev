import type { Character, DerivedStats, Attributes } from '../character/types';
import type { SkillSlotConfig } from '../gambit/types';

export type MissionType = 'gather' | 'guard' | 'hunt' | 'explore' | 'raid';

export type TacticalPosition = 'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | 'midfielder' | 'support' | 'scout' | 'work' | 'center' | string;
export type PartyPosition = TacticalPosition;
export type JobRole = TacticalPosition;

export type AccessScope = 'public' | 'invite' | 'password' | 'clan' | 'apply';
export type RecruitmentMode = AccessScope;
export type DepartureMode = 'captain_manual' | 'manual_captain' | 'vote_ready';
export type PositionAssignmentMode = 'self_select' | 'captain_assigned';
export type LootContract = 'equal_split' | 'sorted_contribution' | 'leader_assign';

export interface SettlementMarks {
  might: number;     // 擊破/戰鬥
  mercy: number;     // 治療/淨化/解魔
  endurance: number; // 承受先攻打擊
  diligence: number; // 採集與戰利品轉化
  vigilance: number; // 搜索解鎖/除陷阱/除先攻
  greed: number;     // 稀有掉落
  harvest: number;   // 豐收大成功
}

export const SETTLEMENT_MARK_DISPLAY: Record<keyof SettlementMarks, string> = {
  might: '強勢',
  mercy: '慈愛',
  endurance: '忍耐',
  diligence: '勤勞',
  vigilance: '警醒',
  greed: '貪婪',
  harvest: '豐收'
};

export type TokenKind = 
  | 'blank'
  | 'monster'
  | 'resource'
  | 'hazard_terrain'
  | 'hazard_magic'
  | 'loot_ready';

export interface BattlefieldToken {
  id: string;
  kind: TokenKind;
  revealedKind?: 'monster' | 'resource' | 'hazard_terrain' | 'hazard_magic';
  hasInitiative?: boolean;
  ttlTicks: number;
  monsterHp?: number;
  monsterMaxHp?: number;
  monsterStats?: DerivedStats;
  valueRank?: 'common' | 'rare';
}

export interface TargetDemand {
  target: string;
  demand: number;
}

export interface CommissionSessionMemberStatus {
  name: string;
  hpPercent: number;
  mpPercent: number;
  role: string;
  attachments?: string[];
  activeAttachments?: Array<{ id: string; name?: string; durationTicks: number; stacks: number }>;
}

export interface CommissionSessionState {
  questId: string;
  questTitle: string;
  canAccelerate?: boolean;
  isMultiplayer?: boolean;
  currentTick: number;
  totalTicks: number;
  tokenPool: {
    environmentTokens: number;
    entityTokens: number;
    settlementMarks: Record<string, number>;
  };
  tickLogs: string[];
  members: CommissionSessionMemberStatus[];
}


export type PartyRole = 'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | 'midfielder' | 'support' | 'scout' | 'dps';

export interface RecruitmentRule {
  type: 'open' | 'approval_required' | 'invite_only' | 'password';
  departureRule?: 'immediate_when_full' | 'timed_departure' | 'manual_by_leader';
  maxMembers?: number;
  minLevel?: number;
  password?: string;
  allowedCharacterIds?: string[];
  requiredRoles?: Record<string, number>;
  lootContract?: LootContract;
}

export interface PartyMember {
  characterId: string;
  name: string;
  role?: PartyRole;
  isLeader?: boolean;
  level?: number;
  race?: string;
  joinedAt?: string;
  [key: string]: any;
}

export interface PartyInvite {
  partyId: string;
  inviterId: string;
  inviteeId: string;
  position?: PartyRole;
  createdAt: string;
}

export interface Party {
  id: string;
  leaderId: string;
  destination: string;
  commissionId?: string;
  status: 'recruiting' | 'in_mission' | 'disbanded';
  rule: RecruitmentRule;
  members: PartyMember[];
  pendingInvites?: PartyInvite[];
  pendingApplicants?: Array<{
    characterId: string;
    name: string;
    role: PartyRole;
    level: number;
    appliedAt: string;
  }>;
  createdAt: string;
}

export type PartyRoom = any;
export type CharacterSnapshot = any;
export type ApplicantCard = any;
