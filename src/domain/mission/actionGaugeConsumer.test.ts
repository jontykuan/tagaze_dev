import { describe, it, expect } from 'vitest';
import { consumeActionGauge, type TacticalSkill, type ActionExecutionResult } from './actionGaugeConsumer';

describe('Slice 33: Action Gauge Consumer', () => {
  it('executes skills sequentially until gauge is exhausted', () => {
    const skills: TacticalSkill[] = [
      { id: 's1', cost: 40, actionTags: ['counter'] },
      { id: 's2', cost: 50, actionTags: ['counter'] },
      { id: 's3', cost: 40, actionTags: ['counter'] }
    ];

    const result: ActionExecutionResult = consumeActionGauge(100, 'counter', skills);
    expect(result.executedSkillIds).toEqual(['s1', 's2']);
    expect(result.remainingGauge).toBe(10);
    expect(result.isIdle).toBe(false);
  });

  it('marks idle when no skill matches the assigned action', () => {
    const skills: TacticalSkill[] = [
      { id: 's1', cost: 30, actionTags: ['support'] },
      { id: 's2', cost: 40, actionTags: ['work'] }
    ];

    const result: ActionExecutionResult = consumeActionGauge(100, 'counter', skills);
    expect(result.executedSkillIds).toEqual([]);
    expect(result.remainingGauge).toBe(100);
    expect(result.isIdle).toBe(true);
  });

  it('adjusts skill cost when gaugeModifier is provided', () => {
    const skills: TacticalSkill[] = [
      { id: 's1', cost: 50, actionTags: ['counter'] }
    ];

    // With -0.2 (20% reduction), cost 50 becomes 40 -> remaining 60
    const resFaster = consumeActionGauge(100, 'counter', skills, -0.2);
    expect(resFaster.remainingGauge).toBe(60);

    // With +0.3 (30% increase), cost 50 becomes 65 -> remaining 35
    const resSlower = consumeActionGauge(100, 'counter', skills, 0.3);
    expect(resSlower.remainingGauge).toBe(35);
  });
});
