import { describe, it, expect } from 'vitest';
import {
  evaluateIncidentTrigger,
  filterApplicableIncidents,
  calculateIncidentWeight,
  createIncidentVotingEvent,
  resolveIncidentChoice,
  applyIncidentBranch
} from './incidentEngine';
import {
  MasterIncident,
  IncidentEvaluationContext,
  VotingEvent
} from './types';

const MOCK_INCIDENT_VEIN: MasterIncident = {
  id: 'inc_mock_vein',
  title: '[伴生礦脈]',
  archetype: 'DISCOVERY',
  description: '在岩壁裂隙中發現了一處伴生礦脈。',
  applicableRegions: ['region_outskirts'],
  applicableCommissionTypes: ['gathering', 'exploration'],
  weightBias: {
    marks: { diligence: 1.5, greed: 2.0 },
  },
  choices: [
    {
      id: 'choice_mine',
      title: '[進行開採]',
      description: '挖掘伴生礦脈。',
      replacementPhases: [
        {
          phaseType: 'mission',
          ticks: 2,
          tokens: {
            resources: [{ itemKey: 'item_iron_ore', name: '鐵礦石', sellPrice: 20 }]
          }
        },
        {
          phaseType: 'move',
          ticks: 1,
          tokens: {}
        }
      ],
      newPrimaryGoal: {
        description: '開採伴生礦石',
        demandKey: 'item_iron_ore',
        requiredCount: 2,
        rewardSilver: 200,
        rewardExp: 100
      }
    },
    {
      id: 'choice_bypass',
      title: '[忽略前行]',
      description: '略過礦脈繼續按原路前進。',
      replacementPhases: [
        {
          phaseType: 'move',
          ticks: 1,
          tokens: {}
        }
      ]
    }
  ]
};

const MOCK_INCIDENT_BEAST: MasterIncident = {
  id: 'inc_mock_beast',
  title: '[野獸截道]',
  archetype: 'AMBUSH',
  description: '一群受驚的野豬擋住了前路。',
  applicableRegions: ['region_outskirts'],
  applicableCommissionTypes: ['subjugation', 'gathering'],
  weightBias: {
    marks: { endurance: 2.0, might: 1.5 },
    attachments: { bleed: 2.0, poison: 1.5 }
  },
  choices: [
    {
      id: 'choice_fight',
      title: '[迎擊]',
      description: '拔出武器擊退野獸。',
      replacementPhases: [
        {
          phaseType: 'battle',
          ticks: 2,
          tokens: {
            monsters: [{ monsterId: 'boar', name: '野豬', currentHp: 50, isPreemptive: true }]
          }
        }
      ],
      newPrimaryGoal: {
        description: '擊退野獸群',
        demandKey: 'boar',
        requiredCount: 2,
        rewardSilver: 300,
        rewardExp: 150
      }
    },
    {
      id: 'choice_flee',
      title: '[繞道]',
      description: '謹慎後撤繞過獸群。',
      replacementPhases: [
        {
          phaseType: 'move',
          ticks: 2,
          tokens: {}
        }
      ]
    }
  ]
};

describe('Incident Engine TDD Suite', () => {
  const baseContext: IncidentEvaluationContext = {
    regionId: 'region_outskirts',
    commissionType: 'gathering',
    currentTick: 1,
    totalTicks: 3,
    currentMarks: {},
    activeAttachments: {},
    currentGoalProgress: {
      demandKey: 'MT21001',
      currentCount: 4,
      targetCount: 8
    },
    hasIncidentTriggered: false,
    passiveModifiers: {
      incidentChanceDelta: 0
    },
    partyLevelAvg: 5,
    commissionRecommendedLevel: 5
  };

  describe('1. Incident Filtering and Weight Biasing', () => {
    it('should filter incidents applicable to region and commission type', () => {
      const candidates = filterApplicableIncidents(
        [MOCK_INCIDENT_VEIN, MOCK_INCIDENT_BEAST],
        'region_outskirts',
        'gathering'
      );
      expect(candidates.length).toBe(2);

      const emptyForOtherRegion = filterApplicableIncidents(
        [MOCK_INCIDENT_VEIN, MOCK_INCIDENT_BEAST],
        'region_desert',
        'gathering'
      );
      expect(emptyForOtherRegion.length).toBe(0);
    });

    it('should intersect commissionTypes array and respect allowRandomIncidents', () => {
      const matched = filterApplicableIncidents(
        [MOCK_INCIDENT_VEIN, MOCK_INCIDENT_BEAST],
        'region_outskirts',
        ['transport', 'subjugation'],
        true
      );
      expect(matched.map(i => i.id)).toEqual(['inc_mock_beast']);

      const blocked = filterApplicableIncidents(
        [MOCK_INCIDENT_VEIN, MOCK_INCIDENT_BEAST],
        'region_outskirts',
        ['gathering'],
        false
      );
      expect(blocked).toEqual([]);
    });

    it('should bias weights toward beast incident when endurance or bleed attachments are high', () => {
      const contextWithInjury: IncidentEvaluationContext = {
        ...baseContext,
        currentMarks: { endurance: 8 },
        activeAttachments: { bleed: 3 }
      };

      const veinWeight = calculateIncidentWeight(MOCK_INCIDENT_VEIN, contextWithInjury);
      const beastWeight = calculateIncidentWeight(MOCK_INCIDENT_BEAST, contextWithInjury);

      expect(beastWeight).toBeGreaterThan(veinWeight);
    });
  });

  describe('2. Progression Evaluator and Trigger Rate', () => {
    it('should not trigger if incident has already occurred in current commission', () => {
      const triggeredContext: IncidentEvaluationContext = {
        ...baseContext,
        hasIncidentTriggered: true
      };

      const result = evaluateIncidentTrigger(triggeredContext, [MOCK_INCIDENT_VEIN]);
      expect(result.shouldTrigger).toBe(false);
      expect(result.reason).toBe('none');
    });

    it('should grant catch-up trigger bonus when goal progress is severely behind remaining ticks', () => {
      const laggingContext: IncidentEvaluationContext = {
        ...baseContext,
        currentTick: 2,
        totalTicks: 3,
        currentGoalProgress: {
          demandKey: 'MT21001',
          currentCount: 1,
          targetCount: 8
        }
      };

      const result = evaluateIncidentTrigger(laggingContext, [MOCK_INCIDENT_VEIN], 0.01);
      expect(result.triggerRate).toBeGreaterThan(0.2);
    });

    it('should grant overconfidence trigger bonus when party level far exceeds recommended level', () => {
      const overleveledContext: IncidentEvaluationContext = {
        ...baseContext,
        partyLevelAvg: 15,
        commissionRecommendedLevel: 5
      };

      const result = evaluateIncidentTrigger(overleveledContext, [MOCK_INCIDENT_VEIN], 0.01);
      expect(result.triggerRate).toBeGreaterThan(0.2);
    });
  });

  describe('3. Voting Creation, Lifecycle and Resolution', () => {
    it('should create a 15-minute voting event from incident choices', () => {
      const votingEvent = createIncidentVotingEvent(MOCK_INCIDENT_VEIN);
      expect(votingEvent.options.length).toBe(2);
      expect(votingEvent.options[0].id).toBe('choice_mine');
      expect(votingEvent.options[1].id).toBe('choice_bypass');
      expect(votingEvent.status).toBe('voting');

      const diffMs = new Date(votingEvent.expiresAt).getTime() - new Date(votingEvent.createdAt).getTime();
      expect(diffMs).toBe(15 * 60 * 1000);
    });

    it('should resolve captain dictate immediately without waiting for other members', () => {
      const votingEvent = createIncidentVotingEvent(MOCK_INCIDENT_VEIN);
      const res = resolveIncidentChoice(
        votingEvent,
        MOCK_INCIDENT_VEIN,
        'captain_dictate',
        'choice_mine',
        'captain_id',
        {}
      );
      expect(res.selectedChoiceId).toBe('choice_mine');
      expect(res.isEarlyResolved).toBe(true);
    });

    it('should resolve by majority vote when options reach over 50% majority in party_vote', () => {
      let votingEvent = createIncidentVotingEvent(MOCK_INCIDENT_VEIN);
      votingEvent.options[0].voteCount = 2; // 2 out of 3 votes
      votingEvent.votedCharacterIds = ['p1', 'p2'];

      const res = resolveIncidentChoice(
        votingEvent,
        MOCK_INCIDENT_VEIN,
        'party_vote',
        null,
        'p1',
        {},
        3
      );
      expect(res.selectedChoiceId).toBe('choice_mine');
      expect(res.isEarlyResolved).toBe(true);
    });

    it('should randomly pick one of the available choices on timeout when no votes or tie occurs', () => {
      const expiredEvent: VotingEvent = {
        ...createIncidentVotingEvent(MOCK_INCIDENT_VEIN),
        expiresAt: new Date(Date.now() - 1000).toISOString()
      };

      const res = resolveIncidentChoice(
        expiredEvent,
        MOCK_INCIDENT_VEIN,
        'party_vote',
        null,
        null,
        {}
      );
      expect(['choice_mine', 'choice_bypass']).toContain(res.selectedChoiceId);
    });
  });

  describe('4. Branch Replacement and Goal Switching', () => {
    it('should replace phase sequence and promote incident goal as primary', () => {
      const choice = MOCK_INCIDENT_VEIN.choices[0];
      const applied = applyIncidentBranch(choice);

      expect(applied.replacementPhases.length).toBe(2);
      expect(applied.newPrimaryGoal?.demandKey).toBe('item_iron_ore');
      expect(applied.newPrimaryGoal?.requiredCount).toBe(2);
    });
  });
});
