import { describe, it, expect } from 'vitest';
import { SkillPipeline, SkillCandidate, SkillPipelineCtx } from './skillPipeline';

describe('SkillPipeline (Slice 07 - 6-Step Activation Engine)', () => {
  const baseSkill: SkillCandidate = {
    id: 'S00001',
    category: 'combat',
    costMp: 10,
    gaugeCost: 25
  };

  const validCtx: SkillPipelineCtx = {
    hasStatusRestriction: false,
    actionCategory: 'combat',
    thresholdPassed: true,
    actionGauge: 40,
    maxActionGauge: 150,
    currentMp: 30,
    hasValidTarget: true
  };

  it('activates successfully and increments actionGauge when all 6 steps pass', () => {
    const res = SkillPipeline.evaluate(baseSkill, validCtx);
    expect(res.canActivate).toBe(true);
    expect(res.newActionGauge).toBe(65);
    expect(res.addedFatigueStacks).toBe(0);
  });

  it('fails at step 1 if restricted by status condition', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, hasStatusRestriction: true });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(1);
  });

  it('fails at step 2 if action category mismatches', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, actionCategory: 'search' });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(2);
  });

  it('fails at step 3 if threshold not met', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, thresholdPassed: false });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(3);
  });

  it('fails at step 4 if action gauge saturated (>= maxActionGauge)', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, actionGauge: 150, maxActionGauge: 150 });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(4);
  });

  it('attaches 1 fatigue stack on overflow when new gauge exceeds maxActionGauge', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, actionGauge: 140, maxActionGauge: 150 });
    expect(res.canActivate).toBe(true);
    expect(res.newActionGauge).toBe(165);
    expect(res.addedFatigueStacks).toBe(1);
  });

  it('fails at step 5 if insufficient MP', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, currentMp: 5 });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(5);
  });

  it('fails at step 6 if no valid target exists', () => {
    const res = SkillPipeline.evaluate(baseSkill, { ...validCtx, hasValidTarget: false });
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(6);
  });

  it('fails at step 2 if micro-step is disabled (Slice 3)', () => {
    const res = SkillPipeline.evaluate(
      { id: 'S00002', category: 'support', costMp: 5, gaugeCost: 10 },
      { ...validCtx, actionCategory: 'support', microStepEnabled: false }
    );
    expect(res.canActivate).toBe(false);
    expect(res.failedStep).toBe(2);
  });
});
