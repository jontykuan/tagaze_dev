import { TacticalPosition } from '../../shared/types/domain';

export interface TacticalConstraint {
  targetMember: 'player' | 'npc';
  npcName?: string;
  expectedPosition?: TacticalPosition;
  phase?: number;
  expectedAction?: string;
  failureMessage: string;
}

export interface CommissionCoachingPolicy {
  commissionId: string;
  speakerName: string;
  constraints: TacticalConstraint[];
  successMessage: string;
}

export interface PartySetupEvaluationInput {
  commissionId: string;
  playerPos: TacticalPosition;
  playerPhaseActions: Record<number, string[]>;
  npcPosMap: Record<string, TacticalPosition>; // e.g. { '希魯魯': 'support' }
  npcPhaseActionsMap: Record<string, Record<number, string[]>>; // e.g. { '希魯魯': { 1: ['搜索'], 2: ['作業'], 3: ['支援'] } }
}

export interface CoachingEvaluationResult {
  canDepart: boolean;
  speakerName: string;
  message: string;
  unmetRuleIndex: number; // -1 if all met
}

export const COMMISSION_COACHING_POLICIES: Record<string, CommissionCoachingPolicy> = {
  'CM40001': {
    commissionId: 'CM40001',
    speakerName: '希魯魯',
    constraints: [
      {
        targetMember: 'player',
        expectedPosition: 'vanguard',
        failureMessage: '前輩，由你擔任【前衛】開路會更安全喔～請點擊你的崗位標籤切換為前衛！'
      },
      {
        targetMember: 'npc',
        npcName: '希魯魯',
        expectedPosition: 'aider',
        failureMessage: '前輩，請把我指派為【輔助】，這樣我才能在後方好好照護傷患！'
      },
      {
        targetMember: 'player',
        phase: 1,
        expectedAction: '搜索',
        failureMessage: '去程移動時，我們兩個人都負責【搜索】，才能及早防範草叢裡的魔物喔！'
      },
      {
        targetMember: 'npc',
        npcName: '希魯魯',
        phase: 1,
        expectedAction: '搜索',
        failureMessage: '去程移動時，我也要負責【搜索】尋找受困同伴的蹤跡！'
      },
      {
        targetMember: 'player',
        phase: 2,
        expectedAction: '戰鬥',
        failureMessage: '抵達現場後，魔物戰鬥就拜託前輩負責了！請將任務階段設為【戰鬥】～'
      },
      {
        targetMember: 'npc',
        npcName: '希魯魯',
        phase: 2,
        expectedAction: '作業',
        failureMessage: '現場的傷患急救和採集作業交給我來！請把我的任務行動設為【作業】～'
      },
      {
        targetMember: 'player',
        phase: 3,
        expectedAction: '搜索',
        failureMessage: '返程移動時，前輩請持續【搜索】警戒周圍動靜！'
      },
      {
        targetMember: 'npc',
        npcName: '希魯魯',
        phase: 3,
        expectedAction: '支援',
        failureMessage: '返程時我會在後方負責【支援】包紮傷患～請設為支援！'
      }
    ],
    successMessage: '太棒了！這個配置非常完美，我們隨時可以出發了！'
  }
};

export class NpcPartyCoachingEngine {
  public static evaluate(input: PartySetupEvaluationInput): CoachingEvaluationResult {
    const policy = COMMISSION_COACHING_POLICIES[input.commissionId];
    if (!policy) {
      return {
        canDepart: true,
        speakerName: '系統',
        message: '隊伍配置完成，隨時可以出發。',
        unmetRuleIndex: -1
      };
    }

    for (let i = 0; i < policy.constraints.length; i++) {
      const c = policy.constraints[i];

      // Check position requirement
      if (c.expectedPosition) {
        if (c.targetMember === 'player') {
          if (input.playerPos !== c.expectedPosition) {
            return {
              canDepart: false,
              speakerName: policy.speakerName,
              message: c.failureMessage,
              unmetRuleIndex: i
            };
          }
        } else if (c.targetMember === 'npc' && c.npcName) {
          const actualPos = input.npcPosMap[c.npcName];
          if (actualPos !== c.expectedPosition) {
            return {
              canDepart: false,
              speakerName: policy.speakerName,
              message: c.failureMessage,
              unmetRuleIndex: i
            };
          }
        }
      }

      // Check phase action requirement
      if (c.phase && c.expectedAction) {
        if (c.targetMember === 'player') {
          const actions = input.playerPhaseActions[c.phase] || [];
          if (!actions.includes(c.expectedAction)) {
            return {
              canDepart: false,
              speakerName: policy.speakerName,
              message: c.failureMessage,
              unmetRuleIndex: i
            };
          }
        } else if (c.targetMember === 'npc' && c.npcName) {
          const npcActions = input.npcPhaseActionsMap[c.npcName]?.[c.phase] || [];
          if (!npcActions.includes(c.expectedAction)) {
            return {
              canDepart: false,
              speakerName: policy.speakerName,
              message: c.failureMessage,
              unmetRuleIndex: i
            };
          }
        }
      }
    }

    return {
      canDepart: true,
      speakerName: policy.speakerName,
      message: policy.successMessage,
      unmetRuleIndex: -1
    };
  }
}
