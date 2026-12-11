import type { Character } from '../character/types';

export type QuestStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'expired';

export interface SideQuestDefinition {
  id: string;
  title: string;
  actWindow: number; // The Act during which this quest is available
  mutuallyExclusiveWith?: string[]; // IDs of quests that expire if this is completed
  rewardPassiveSkillId?: string;
  rewardSilver?: number;
  rewardReputation?: number;
  requiredLocation: string;
}

export interface CharacterStoryState {
  characterId: string;
  currentAct: number;
  currentLocationId: string;
  factionAlignment: 'angaro_adventurer' | 'stir_resistance';
  stirToken?: string;
  questStatuses: Record<string, QuestStatus>;
  unlockedPassiveSkills: string[];
}

export const REGIONAL_LOCATIONS = [
  { id: 'angaro_tavern', name: '冒險者酒館', region: '聖都安迦羅', minAct: 0 },
  { id: 'angaro_east_market', name: '東門市集', region: '聖都安迦羅', minAct: 1 },
  { id: 'angaro_dark_alley', name: '東門暗巷', region: '聖都安迦羅', minAct: 2 },
  { id: 'frost_mountain_camp', name: '寒霜山嶺營地', region: '邊境高原', minAct: 3 }
];

export const SIDE_QUESTS: Record<string, SideQuestDefinition> = {
  sq_smuggler_deal: {
    id: 'sq_smuggler_deal',
    title: '走私商人的秘密交易',
    actWindow: 2,
    mutuallyExclusiveWith: ['sq_paladin_patrol'],
    rewardPassiveSkillId: 'ps_shadow_step', // 被動：暗影步
    rewardSilver: 800,
    requiredLocation: 'angaro_dark_alley'
  },
  sq_paladin_patrol: {
    id: 'sq_paladin_patrol',
    title: '聖騎士團淨化巡邏',
    actWindow: 2,
    mutuallyExclusiveWith: ['sq_smuggler_deal'],
    rewardPassiveSkillId: 'ps_holy_guard', // 被動：聖光守護
    rewardReputation: 50,
    requiredLocation: 'angaro_east_market'
  }
};

export class StoryBranchEngine {
  public static initializeCharacterState(char: Character): CharacterStoryState {
    return {
      characterId: char.id,
      currentAct: 0,
      currentLocationId: 'angaro_tavern',
      factionAlignment: 'angaro_adventurer',
      questStatuses: {
        sq_smuggler_deal: 'locked',
        sq_paladin_patrol: 'locked'
      },
      unlockedPassiveSkills: []
    };
  }

  /**
   * Advances the main story Act.
   * Irreversibly expires all uncompleted side quests whose actWindow is less than the new Act.
   */
  public static advanceAct(state: CharacterStoryState, newAct: number): CharacterStoryState {
    const nextState: CharacterStoryState = {
      ...state,
      currentAct: newAct,
      questStatuses: { ...state.questStatuses }
    };

    for (const [questId, def] of Object.entries(SIDE_QUESTS)) {
      const currentStatus = nextState.questStatuses[questId];
      if (def.actWindow < newAct && currentStatus !== 'completed') {
        nextState.questStatuses[questId] = 'expired';
      } else if (def.actWindow === newAct && currentStatus === 'locked') {
        nextState.questStatuses[questId] = 'available';
      }
    }

    return nextState;
  }

  /**
   * Completes a side quest, grants rewards, and irreversibly expires mutually exclusive quests.
   */
  public static completeSideQuest(state: CharacterStoryState, questId: string): CharacterStoryState {
    const def = SIDE_QUESTS[questId];
    if (!def) throw new Error(`Unknown quest: ${questId}`);

    const status = state.questStatuses[questId];
    if (status === 'expired' || status === 'completed') {
      throw new Error(`Cannot complete quest in status: ${status}`);
    }

    const nextState: CharacterStoryState = {
      ...state,
      questStatuses: {
        ...state.questStatuses,
        [questId]: 'completed'
      },
      unlockedPassiveSkills: [...state.unlockedPassiveSkills]
    };

    if (def.rewardPassiveSkillId && !nextState.unlockedPassiveSkills.includes(def.rewardPassiveSkillId)) {
      nextState.unlockedPassiveSkills.push(def.rewardPassiveSkillId);
    }

    // Expire mutually exclusive quests
    if (def.mutuallyExclusiveWith) {
      for (const excId of def.mutuallyExclusiveWith) {
        if (nextState.questStatuses[excId] !== 'completed') {
          nextState.questStatuses[excId] = 'expired';
        }
      }
    }

    return nextState;
  }

  /**
   * Resolves Chapter 2 Awakening faction choice.
   */
  public static resolveAwakeningChoice(
    state: CharacterStoryState,
    choice: 'respond_stir' | 'surrender_letter'
  ): CharacterStoryState {
    if (choice === 'respond_stir') {
      return {
        ...state,
        factionAlignment: 'stir_resistance',
        stirToken: `stir_auth_${state.characterId}_${Date.now()}`
      };
    } else {
      return {
        ...state,
        factionAlignment: 'angaro_adventurer'
      };
    }
  }

  /**
   * Gets list of available locations for the character based on current Act.
   */
  public static getAvailableLocations(state: CharacterStoryState) {
    return REGIONAL_LOCATIONS.filter((loc) => loc.minAct <= state.currentAct);
  }
}
