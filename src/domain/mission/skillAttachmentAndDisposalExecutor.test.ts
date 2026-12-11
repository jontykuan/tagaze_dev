import { describe, it, expect } from 'vitest';
import {
  executeSkillApplyAttachment,
  executeSkillDisposeToken
} from './skillAttachmentAndDisposalExecutor';
import type { SkillApplyAttachmentEffect, SkillDisposeTokenEffect } from '../../data/skills';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';

describe('Skill Effect Attachment and Token Disposal Executor (Ticket 08)', () => {
  it('applies new attachment or increases stacks', () => {
    const effect: SkillApplyAttachmentEffect = {
      type: 'apply_attachment', targetScope: 'single_enemy', attachmentId: 'poison', durationTicks: 3, stacks: 1
    };
    const current: ActiveAttachmentInstance[] = [];
    const res1 = executeSkillApplyAttachment(effect, current);
    expect(res1.length).toBe(1);
    expect(res1[0].id).toBe('poison');
    expect(res1[0].stacks).toBe(1);

    // apply again: stacks increase
    const res2 = executeSkillApplyAttachment(effect, res1);
    expect(res2.length).toBe(1);
    expect(res2[0].stacks).toBe(2);
  });

  it('disposes matching tokens and emits bonus contributions', () => {
    const effect: SkillDisposeTokenEffect = {
      type: 'dispose_token', targetCategories: ['carcass', 'resource'], disposalCount: 2, bonusContributions: { foison: 1 }, dropRateBonusPermille: 150
    };
    const pool = { carcass: 3, resource: 1, environment: 2, mechanism: 0, blank: 0 };
    const res = executeSkillDisposeToken(effect, pool);

    expect(res.disposedTotal).toBe(2);
    expect(res.remainingPool.carcass).toBe(1);
    expect(res.bonusContributions).toEqual({ foison: 1 });
    expect(res.dropRateBonusPermille).toBe(150);
  });
});
