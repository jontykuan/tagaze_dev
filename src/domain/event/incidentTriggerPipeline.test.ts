import { describe, it, expect } from 'vitest';
import { evaluateIncidentTrigger } from './incidentEngine';
import { MasterIncident, IncidentEvaluationContext } from './types';

describe('Incident Trigger Pipeline Specification Tests (Tickets 03 & 04)', () => {
  const mockIncident: MasterIncident = {
    id: 'IN00001',
    canonicalId: 'IN00001',
    title: '[暗渠水蛭]',
    archetype: 'AMBUSH',
    description: '污水倒灌，水蛭翻湧。',
    applicableRegions: ['TW1005'],
    applicableCommissionTypes: ['exploration'],
    weightBias: {
      attachments: { bleed: 1.8 }
    },
    choices: [
      { id: 'c1', title: '[積極: 突圍]', description: '正面突圍', stance: 'AGGRESSIVE', replacementPhases: [] as any },
      { id: 'c2', title: '[保守: 繞行]', description: '迂迴繞行', stance: 'CAUTIOUS', replacementPhases: [] as any }
    ]
  };

  const createBaseContext = (overrides: Partial<IncidentEvaluationContext> = {}): IncidentEvaluationContext => ({
    regionId: 'TW1005',
    commissionType: 'exploration',
    currentTick: 1,
    totalTicks: 5,
    currentMarks: {},
    activeAttachments: {},
    currentGoalProgress: {
      demandKey: 'relic',
      currentCount: 0,
      targetCount: 1
    },
    hasIncidentTriggered: false,
    passiveModifiers: { incidentChanceDelta: 0 },
    partyLevelAvg: 5,
    commissionRecommendedLevel: 5,
    ...overrides
  });

  describe('1. Incident-Origin Immunity Invariant', () => {
    it('strictly skips incident evaluation when isIncidentPhase is true', () => {
      const context = createBaseContext({
        isIncidentPhase: true
      });

      const result = evaluateIncidentTrigger(context, [mockIncident], 0.0);
      expect(result.shouldTrigger).toBe(false);
      expect(result.reason).toBe('incident_phase_immune');
      expect(result.triggerRate).toBe(0);
    });
  });

  describe('2. Geometric Decay Without Hard Quota', () => {
    it('decays final trigger probability by 50% for each previously triggered incident', () => {
      const context0 = createBaseContext({ triggeredIncidentCount: 0 });
      const context1 = createBaseContext({ triggeredIncidentCount: 1 });
      const context2 = createBaseContext({ triggeredIncidentCount: 2 });

      const res0 = evaluateIncidentTrigger(context0, [mockIncident], 0.0);
      const res1 = evaluateIncidentTrigger(context1, [mockIncident], 0.0);
      const res2 = evaluateIncidentTrigger(context2, [mockIncident], 0.0);

      expect(res1.triggerRate).toBeCloseTo(res0.triggerRate * 0.5, 4);
      expect(res2.triggerRate).toBeCloseTo(res0.triggerRate * 0.25, 4);
    });
  });

  describe('3. Tick Escalation Removal', () => {
    it('does not scale trigger rate based solely on currentTick progression', () => {
      const tick1Context = createBaseContext({ currentTick: 1 });
      const tick4Context = createBaseContext({
        currentTick: 4,
        currentGoalProgress: { demandKey: 'relic', currentCount: 1, targetCount: 1 }
      });

      const res1 = evaluateIncidentTrigger(tick1Context, [mockIncident], 0.0);
      const res4 = evaluateIncidentTrigger(tick4Context, [mockIncident], 0.0);

      expect(res1.triggerRate).toBeCloseTo(res4.triggerRate, 4);
    });
  });

  describe('4. Goal Completion and Empty Pool Boost', () => {
    it('applies +0.15 boost when goal is completed early and pools are completely cleared', () => {
      const normalContext = createBaseContext({
        currentTick: 2,
        totalTicks: 5,
        isCompletedGoal: false,
        activePoolCounts: { hostiles: 0, resources: 0 }
      });

      const clearBoostContext = createBaseContext({
        currentTick: 2,
        totalTicks: 5,
        isCompletedGoal: true,
        activePoolCounts: { hostiles: 0, resources: 0 }
      });

      const resNormal = evaluateIncidentTrigger(normalContext, [mockIncident], 0.0);
      const resBoost = evaluateIncidentTrigger(clearBoostContext, [mockIncident], 0.0);

      expect(resBoost.triggerRate).toBeCloseTo(resNormal.triggerRate + 0.15, 4);
      expect(resBoost.reason).toBe('pool_clear_bonus');
    });
  });

  describe('5. State Resonance Delta', () => {
    it('increases trigger rate when member attachments resonate with candidate incident bias', () => {
      const cleanContext = createBaseContext();
      const bleedingContext = createBaseContext({
        activeAttachments: { bleed: 2 }
      });

      const resClean = evaluateIncidentTrigger(cleanContext, [mockIncident], 0.0);
      const resBleed = evaluateIncidentTrigger(bleedingContext, [mockIncident], 0.0);

      expect(resBleed.triggerRate).toBeGreaterThan(resClean.triggerRate);
      expect(resBleed.reason).toBe('resonance_triggered');
    });
  });
});
