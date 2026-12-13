import type { CanonicalAttachmentId } from '../../data/attachments';

export interface VotingOption {
  id: string;
  text: string;
  isDefaultFallback: boolean;
  voteCount: number;
  successTagRequirement?: string;
}

export interface VotingEvent {
  id: string;
  title: string;
  description: string;
  options: VotingOption[];
  status: 'voting' | 'resolved';
  createdAt: string;
  expiresAt: string;
  votedCharacterIds: string[];
}

export interface VotingResolutionResult {
  eventId: string;
  selectedOptionId: string;
  winningOptionText: string;
  totalVotesCount: number;
}

export interface QTEPrompt {
  id: string;
  skillId: string;
  skillName: string;
  baseProficiency: number;
  triggeredAt: string;
}

export interface QTEResult {
  qteId: string;
  skillId: string;
  accuracy: number;
  proficiencyBonusPercent: number;
}

export type IncidentArchetype =
  | 'AMBUSH'
  | 'DISCOVERY'
  | 'RESCUE'
  | 'rescue'
  | 'HAZARD'
  | 'monster'
  | 'resource'
  | 'environment';

export type IncidentDangerTier = 'insect' | 'beast' | 'dragon';
export type IncidentVoteStance = 'AGGRESSIVE' | 'CAUTIOUS' | 'FOLLOW';
export type CaptainDominantBias = 'AGGRESSIVE' | 'CAUTIOUS';

export type PartyGovernanceMode = 'captain_dictate' | 'party_vote';
export type MemberFallbackStance = 'follow_captain' | 'abstain';

/**
 * 獨立友方保護對象實體 (置於 protectedTokens 標記池中)
 */
export interface ProtectedTokenEntity {
  id: string;                      // 如 'prot_npc_apprentice'
  name: string;                    // 如 '商會學徒'
  currentHp: number;
  maxHp: number;
  actionIntervalTicks?: number;
  actionType?: string;
  actionSpeedAg?: number;          // 獨立 AG 時序速度
  behaviorType?: 'panicked' | 'defensive' | 'supportive' | string;
  failureRewardPenalty?: {
    silverPenalty: number;
    reputationPenalty: number;
  };
}

export interface IncidentHelperToken {
  id: string;
  name: string;
  assistanceType: 'scout_reveal' | 'support_heal' | 'work_speed';
  bonusValue: number;
  durationTicks: number;
}

export interface IncidentCompetitorToken {
  id: string;
  name: string;
  interferenceType: 'resource_steal' | 'work_block' | 'preempt' | 'aggro_draw' | string;
  currentHp: number;
}

export interface IncidentInjectedTokens {
  monsters?: Array<{
    monsterId?: string;
    monsterCanonicalId?: string;
    name: string;
    currentHp: number;
    isPreemptive: boolean;
    isPursuing?: boolean;
  }>;
  resources?: Array<{
    itemKey?: string;
    itemCanonicalId?: string;
    name: string;
    sellPrice: number;
  }>;
  environments?: Array<{
    id?: string;
    stringKey?: string;
    name: string;
    effectType?: 'damage' | 'attachment' | 'interference';
    effectValue?: number;
    injectedAttachments?: CanonicalAttachmentId[];
    timeoutDamage?: number;
    persistAcrossPhases?: boolean;
  }>;
  protectedEntity?: ProtectedTokenEntity;
  helperTokens?: IncidentHelperToken[];
  competitorTokens?: IncidentCompetitorToken[];
  injectedAttachments?: CanonicalAttachmentId[];
  blanksCount?: number;
}

export interface IncidentChoice {
  id: string;
  mutationMode?: string;
  title: string;
  description: string;
  stance?: 'AGGRESSIVE' | 'CAUTIOUS';
  pouchRequirement?: {
    itemCanonicalId: string;
    requiredCount: number;
    fallbackPenalty: {
      damageHpPercent?: number;
      injectedAttachments?: CanonicalAttachmentId[];
      description: string;
    };
  };
  replacementPhases: Array<{
    phaseName?: string;
    phaseType: 'move' | 'mission' | 'battle' | 'execution';
    ticks?: number;
    durationTicks?: number;
    tokens?: IncidentInjectedTokens;
    injectedTokens?: IncidentInjectedTokens;
  }>;
  bonusReward?: {
    silver: number;
    exp: number;
    reputation: number;
    blueprintCanonicalId?: string;
    itemCanonicalId?: string;
  };
  newPrimaryGoal?: {
    description: string;
    demandKey: string;
    requiredCount: number;
    rewardSilver: number;
    rewardExp: number;
  };
}

export type CanonicalContributionMark =
  | 'might'   // 強勢
  | 'endur'   // 忍耐
  | 'mercy'   // 慈愛
  | 'aware'   // 警醒
  | 'labor'   // 勞動
  | 'foison'; // 豐饒

export type LegacyContributionMark =
  | 'endurance'
  | 'diligence'
  | 'vigilance'
  | 'harvest'
  | 'greed'
  | 'temperance';

export interface IncidentWeightBias {
  marks?: Partial<Record<CanonicalContributionMark | LegacyContributionMark, number>>;
  attachments?: Partial<Record<CanonicalAttachmentId | string, number>>;
  environmentKeys?: Record<string, number>;
}

export interface MasterIncident {
  id: string;
  canonicalId?: string;             // Canonical ID: IN00001 ~ IN99999
  title: string;
  archetype: IncidentArchetype;
  displayTier?: IncidentDangerTier;
  trueTier?: IncidentDangerTier;
  isDeceptiveTrap?: boolean;
  clueLogText?: string;
  description: string;
  applicableRegions: string[];
  applicableCommissionRanks?: ('F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S')[];
  applicableCommissionTypes: string[];
  weightBias?: IncidentWeightBias;
  choices: [IncidentChoice, IncidentChoice];
}

export type CommissionType = 'exploration' | 'gathering' | 'subjugation' | 'transport' | 'rescue';

export interface IncidentEvaluationContext {
  regionId: string;
  commissionType: string;
  commissionTypes?: string[];
  allowRandomIncidents?: boolean;
  currentTick: number;
  totalTicks: number;
  currentMarks: Record<string, number>;
  activeAttachments: Record<string, number>;
  currentGoalProgress: {
    demandKey: string;
    currentCount: number;
    targetCount: number;
  };
  hasIncidentTriggered: boolean;
  triggeredIncidentCount?: number;
  isCompletedGoal?: boolean;
  isIncidentPhase?: boolean;
  activePoolCounts?: {
    hostiles: number;
    resources: number;
  };
  passiveModifiers: {
    incidentChanceDelta: number;
  };
  partyLevelAvg: number;
  commissionRecommendedLevel: number;
}

export interface IncidentEvaluationResult {
  shouldTrigger: boolean;
  selectedIncident: MasterIncident | null;
  triggerRate: number;
  reason: 'none' | 'catch_up' | 'overconfidence' | 'standard_escalation' | 'incident_phase_immune' | 'pool_clear_bonus' | 'resonance_triggered';
}
