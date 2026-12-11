import { describe, it, expect } from 'vitest';
import {
  executeSkillHeal,
  executeSkillShield,
  executeSkillCleanse
} from './skillSupportExecutor';
import type { SkillHealEffect, SkillShieldEffect, SkillCleanseAttachmentEffect } from '../../data/skills';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';

describe('Skill Effect Heal, Shield and Cleanse Executor (Ticket 07)', () => {
  it('calculates heal and shield values', () => {
    const healEffect: SkillHealEffect = {
      type: 'heal', targetScope: 'single_ally', scaling: { primaryStat: 'SPR', multiplier: 1.2, baseValue: 30 }
    };
    const healVal = executeSkillHeal(healEffect, { SPR: 20, INT: 10 });
    // (20 * 1.2) + 30 = 24 + 30 = 54
    expect(healVal).toBe(54);

    const shieldEffect: SkillShieldEffect = {
      type: 'shield', targetScope: 'self', shieldAmount: { fixedValue: 40, multiplier: 1.0, primaryStat: 'VIT' }
    };
    const shieldVal = executeSkillShield(shieldEffect, { VIT: 15 });
    // 40 + (15 * 1.0) = 55
    expect(shieldVal).toBe(55);
  });

  it('cleanses negative debuffs using random_negative mode up to maxCount', () => {
    const cleanseEffect: SkillCleanseAttachmentEffect = {
      type: 'cleanse_attachment', targetScope: 'single_ally', cleanseMode: 'random_negative', maxCount: 2
    };
    const current: ActiveAttachmentInstance[] = [
      { id: 'poison', durationTicks: 2, stacks: 1 },
      { id: 'bleed', durationTicks: 2, stacks: 1 },
      { id: 'slow', durationTicks: 2, stacks: 1 },
      { id: 'bless', durationTicks: 2, stacks: 1 } // buff, should not be cleansed
    ];
    const cleansed = executeSkillCleanse(cleanseEffect, current);
    expect(cleansed.removed.length).toBe(2);
    expect(cleansed.remaining.find(a => a.id === 'bless')).toBeDefined();
    expect(cleansed.remaining.length).toBe(2);
  });
});
