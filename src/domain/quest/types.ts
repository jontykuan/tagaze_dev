import type { Character, AttributeKey } from '../character/types';

export type QuestCategory = 'MAIN' | 'SIDE' | 'FACTION' | 'COMMISSION';
export type QuestStatus = 'LOCKED' | 'AVAILABLE' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'COMPLETED';

export interface QuestCondition {
  minAttribute?: { stat: AttributeKey; value: number };
  requiredItems?: string[];
  requiredCompletedActs?: string[];
  requiredCompletedMissions?: string[];
  excludedQuestFlags?: string[];
  expiresAfterActId?: string; // Expired if main story exceeds this act
  mutuallyExclusiveWith?: string[]; // Conflicts with other quests
  customCheck?: (char: Character, variables: Record<string, any>) => boolean;
}

export interface QuestStageDefinition {
  stage: number;
  name?: string;
  condition?: any;
  [key: string]: any;
  stageKey: string;
  title: string;
  speaker: string;
  text: string;
  targetFacilityId?: string;
  targetNpcName?: string;
  choices?: Array<{ label: string; actionValue?: string; branchKey?: string }>;
  unlockedFacilities?: string[];
  closedFacilities?: string[];
  rewardSilver?: number;
  rewardExp?: number;
  rewardItems?: string[];
}

export interface QuestDefinition {
  id: string;
  title: string;
  category: QuestCategory;
  summary: string;
  availableFromActId?: string;
  expiresAfterActId?: string;
  mutuallyExclusiveWith?: string[];
  stages: QuestStageDefinition[];
  onCompleteReward?: {
    silver?: number;
    exp?: number;
    reputation?: number;
    skillId?: string;
    mailId?: string;
    items?: string[];
  };
}

export interface QuestProgressRecord {
  characterId: string;
  questId: string;
  currentStage: number;
  status: QuestStatus;
  completedMilestones: number[];
  variables: Record<string, any>;
  chosenBranchKey?: string;
  updatedAt: number;
}
