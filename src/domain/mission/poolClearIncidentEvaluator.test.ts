import { describe, it, expect } from 'vitest';
import { PoolClearIncidentEvaluator, PoolState } from './poolClearIncidentEvaluator';

describe('PoolClearIncidentEvaluator (Slice 12 - Incident Trigger on Pool Clear)', () => {
  it('triggers incident when active hostiles and resources are both zero in remaining ticks AND goal is completed', () => {
    const clearedState: PoolState = {
      activeHostileCount: 0,
      activeResourceCount: 0,
      remainingTicksInPhase: 2,
      isGoalCompleted: true
    };

    expect(PoolClearIncidentEvaluator.shouldTriggerIncident(clearedState)).toBe(true);
  });

  it('does not trigger incident when goal is not completed even if pools are cleared', () => {
    const clearedStateNotCompleted: PoolState = {
      activeHostileCount: 0,
      activeResourceCount: 0,
      remainingTicksInPhase: 2,
      isGoalCompleted: false
    };

    expect(PoolClearIncidentEvaluator.shouldTriggerIncident(clearedStateNotCompleted)).toBe(false);
  });

  it('does not trigger incident when hostiles or resources remain or on last tick', () => {
    const withHostiles: PoolState = {
      activeHostileCount: 1,
      activeResourceCount: 0,
      remainingTicksInPhase: 2,
      isGoalCompleted: true
    };
    expect(PoolClearIncidentEvaluator.shouldTriggerIncident(withHostiles)).toBe(false);

    const onLastTick: PoolState = {
      activeHostileCount: 0,
      activeResourceCount: 0,
      remainingTicksInPhase: 0,
      isGoalCompleted: true
    };
    expect(PoolClearIncidentEvaluator.shouldTriggerIncident(onLastTick)).toBe(false);
  });
});
