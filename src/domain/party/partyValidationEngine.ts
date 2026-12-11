import { PartyPosition } from '../mission/types';

/**
 * @deprecated Deprecated as of Slice 44. Use evaluatePartyTactics & validateTacticalAction in src/domain/mission/tacticsValidator.ts instead.
 */

export interface EvaluatedMember {
  id: string;
  name: string;
  position: PartyPosition;
  phaseActions: {
    1?: string[];
    2?: string[];
    3?: string[];
  };
}

export interface PartyEvaluationInput {
  commissionId: string;
  isStoryCommission?: boolean;
  totalRecommendedMembers?: number;
  positionsQuota?: Partial<Record<PartyPosition, number>>;
  requiredNpcIds?: string[];
  members: EvaluatedMember[];
}

export interface PartyEvaluationOutput {
  canDepart: boolean;
  hasQuotaOverflow: boolean;
  invalidActionMembers: string[];
}

export const POSITION_PHASE_ALLOWED_ACTIONS: Record<PartyPosition, Record<1 | 2 | 3, string[]>> = {
  vanguard: {
    1: ['搜索', '戰鬥'],
    2: ['搜索', '戰鬥'],
    3: ['搜索', '戰鬥']
  },
  guerrilla: {
    1: ['支援', '搜索', '戰鬥'],
    2: ['支援', '搜索', '戰鬥', '作業'],
    3: ['支援', '搜索', '戰鬥']
  },
  aider: {
    1: ['支援', '搜索'],
    2: ['支援', '作業'],
    3: ['支援', '搜索']
  },
  rearguard: {
    1: ['支援', '搜索', '作業'],
    2: ['支援', '戰鬥', '作業'],
    3: ['支援', '搜索', '作業']
  }
};

export class PartyValidationEngine {
  public static getAllowedActions(phase: 1 | 2 | 3, position: PartyPosition): string[] {
    return POSITION_PHASE_ALLOWED_ACTIONS[position]?.[phase] || ['支援', '搜索', '戰鬥', '作業'];
  }

  public static evaluate(input: PartyEvaluationInput): PartyEvaluationOutput {
    const invalidActionMembers: string[] = [];

    input.members.forEach(member => {
      let isMemberValid = true;
      ([1, 2, 3] as const).forEach(phase => {
        const allowed = this.getAllowedActions(phase, member.position);
        const chosen = member.phaseActions[phase] || [];
        const hasUnallowed = chosen.some(act => !allowed.includes(act));
        if (hasUnallowed) {
          isMemberValid = false;
        }
      });
      if (!isMemberValid) {
        invalidActionMembers.push(member.id);
      }
    });

    const isStory = input.isStoryCommission !== undefined
      ? input.isStoryCommission
      : (input.totalRecommendedMembers !== undefined && input.positionsQuota !== undefined);

    if (!isStory) {
      // 1. 一般組隊委託：無成團門檻 (1~8 人)，最多 8 人
      const hasQuotaOverflow = input.members.length > 8;
      const canDepart = input.members.length >= 1 && !hasQuotaOverflow && invalidActionMembers.length === 0;

      return {
        canDepart,
        hasQuotaOverflow,
        invalidActionMembers
      };
    }

    // 2. 主/支線任務委託：有指定配置或有支援 NPC
    const targetMembers = input.totalRecommendedMembers ?? 2;
    const totalConfiguredQuota = input.positionsQuota
      ? (Object.values(input.positionsQuota) as number[]).reduce((a, b) => a + (b || 0), 0)
      : targetMembers;

    const hasQuotaOverflow = totalConfiguredQuota > targetMembers || input.members.length > targetMembers;
    const isMemberCountCorrect = input.members.length === targetMembers;

    let hasRequiredNpcs = true;
    if (input.requiredNpcIds && input.requiredNpcIds.length > 0) {
      const presentIds = new Set(input.members.map(m => m.id));
      hasRequiredNpcs = input.requiredNpcIds.every(id => presentIds.has(id));
    }

    const canDepart = !hasQuotaOverflow && isMemberCountCorrect && hasRequiredNpcs && invalidActionMembers.length === 0;

    return {
      canDepart,
      hasQuotaOverflow,
      invalidActionMembers
    };
  }
}