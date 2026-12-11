import { describe, it, expect } from 'vitest';
import { calculateIncidentWeight, evaluateIncidentTrigger } from './incidentEngine';
import type { MasterIncident, IncidentEvaluationContext } from './types';

describe('Slice 07: Net Greed & Hazard Incident Evaluation Formula', () => {
  const ambushIncident: MasterIncident = {
    id: 'E50001',
    title: '掠食者伏擊',
    description: '血腥與素材氣味引來了兇暴掠食者。',
    archetype: 'AMBUSH',
    applicableRegions: ['R01001'],
    applicableCommissionTypes: ['gathering', 'hunting'],
    choices: [
      { id: 'c1', title: '迎戰', description: '迎戰', replacementPhases: [], mutationMode: 'INSERT' },
      { id: 'c2', title: '撤退', description: '撤退', replacementPhases: [], mutationMode: 'REPLACE' }
    ] as any
  };

  function createBaseContext(marks: Record<string, number>): IncidentEvaluationContext {
    return {
      regionId: 'R01001',
      commissionType: 'gathering',
      currentTick: 1,
      totalTicks: 5,
      currentMarks: marks,
      activeAttachments: {},
      currentGoalProgress: { demandKey: 'herb', currentCount: 1, targetCount: 5 },
      hasIncidentTriggered: false,
      passiveModifiers: { incidentChanceDelta: 0 },
      partyLevelAvg: 1,
      commissionRecommendedLevel: 1
    };
  }

  it('should scale up ambush incident weight and trigger rate when net greed > 0', () => {
    const highGreedContext = createBaseContext({ greed: 5, temperance: 1 }); // netGreed = 4
    const zeroGreedContext = createBaseContext({ greed: 0, temperance: 0 }); // netGreed = 0

    const weightHigh = calculateIncidentWeight(ambushIncident, highGreedContext);
    const weightZero = calculateIncidentWeight(ambushIncident, zeroGreedContext);

    expect(weightHigh).toBeGreaterThan(weightZero);

    const evalHigh = evaluateIncidentTrigger(highGreedContext, [ambushIncident], 0.0);
    const evalZero = evaluateIncidentTrigger(zeroGreedContext, [ambushIncident], 0.0);

    expect(evalHigh.triggerRate).toBeGreaterThan(evalZero.triggerRate);
  });

  it('should neutralize greed penalty when temperance matches or exceeds greed', () => {
    const balancedContext = createBaseContext({ greed: 5, temperance: 5 }); // netGreed = 0
    const zeroGreedContext = createBaseContext({ greed: 0, temperance: 0 }); // netGreed = 0

    const weightBalanced = calculateIncidentWeight(ambushIncident, balancedContext);
    const weightZero = calculateIncidentWeight(ambushIncident, zeroGreedContext);

    expect(weightBalanced).toBe(weightZero);

    const evalBalanced = evaluateIncidentTrigger(balancedContext, [ambushIncident], 0.0);
    const evalZero = evaluateIncidentTrigger(zeroGreedContext, [ambushIncident], 0.0);

    expect(evalBalanced.triggerRate).toBe(evalZero.triggerRate);
  });
});
