import type { Character } from '../character/types';
import type {
  QuestCondition,
  QuestDefinition,
  QuestProgressRecord
} from './types';

export class QuestEngine {
  private questRegistry: Map<string, QuestDefinition> = new Map();

  public registerQuest(quest: QuestDefinition): void {
    this.questRegistry.set(quest.id, quest);
  }

  public getQuest(questId: string): QuestDefinition | undefined {
    return this.questRegistry.get(questId);
  }

  public evaluateCondition(
    condition: QuestCondition | undefined,
    char: Character,
    heldItemIds: string[] = [],
    completedActs: string[] = [],
    completedMissions: string[] = [],
    activeFlags: string[] = [],
    currentActId?: string,
    activeQuests: QuestProgressRecord[] = [],
    variables: Record<string, any> = {}
  ): boolean {
    if (!condition) return true;

    // 1. Attribute Check (e.g. AGI > 10)
    if (condition.minAttribute) {
      const charStat = char.attributes[condition.minAttribute.stat] || 0;
      if (charStat < condition.minAttribute.value) {
        return false;
      }
    }

    // 2. Required Items Check
    if (condition.requiredItems && condition.requiredItems.length > 0) {
      const hasAllItems = condition.requiredItems.every(reqItem => heldItemIds.includes(reqItem));
      if (!hasAllItems) return false;
    }

    // 3. Required Completed Acts Check
    if (condition.requiredCompletedActs && condition.requiredCompletedActs.length > 0) {
      const hasAllActs = condition.requiredCompletedActs.every(reqAct => completedActs.includes(reqAct));
      if (!hasAllActs) return false;
    }

    // 4. Main Story Expiration Gate
    if (condition.expiresAfterActId && currentActId) {
      if (completedActs.includes(condition.expiresAfterActId)) {
        return false; // Expired
      }
    }

    // 5. Mutually Exclusive Conflict Check
    if (condition.mutuallyExclusiveWith && condition.mutuallyExclusiveWith.length > 0) {
      const hasConflictingQuest = activeQuests.some(
        q => condition.mutuallyExclusiveWith!.includes(q.questId) && (q.status === 'ACTIVE' || q.status === 'COMPLETED')
      );
      if (hasConflictingQuest) return false;
    }

    // 6. Excluded Flags Check
    if (condition.excludedQuestFlags && condition.excludedQuestFlags.length > 0) {
      const hasExcludedFlag = condition.excludedQuestFlags.some(flag => activeFlags.includes(flag));
      if (hasExcludedFlag) return false;
    }

    // 7. Custom Predicate
    if (condition.customCheck) {
      if (!condition.customCheck(char, variables)) return false;
    }

    return true;
  }

  public advanceStage(
    progress: QuestProgressRecord,
    nextStage: number,
    chosenBranchKey?: string,
    additionalVariables: Record<string, any> = {}
  ): QuestProgressRecord {
    const quest = this.getQuest(progress.questId);
    const maxStage = quest ? quest.stages.length - 1 : nextStage;
    const isCompleted = nextStage >= maxStage;

    return {
      ...progress,
      currentStage: nextStage,
      status: isCompleted ? 'COMPLETED' : 'ACTIVE',
      chosenBranchKey: chosenBranchKey || progress.chosenBranchKey,
      variables: {
        ...progress.variables,
        ...additionalVariables
      },
      updatedAt: Date.now()
    };
  }

  public isFacilityAccessible(
    facilityId: string,
    activeProgresses: QuestProgressRecord[]
  ): boolean {
    for (const prog of activeProgresses) {
      const quest = this.getQuest(prog.questId);
      if (!quest) continue;

      const stageInfo = quest.stages.find(s => s.stage === prog.currentStage);
      if (stageInfo?.closedFacilities?.includes(facilityId)) {
        return false;
      }
    }
    return true;
  }
}

export const questEngine = new QuestEngine();
