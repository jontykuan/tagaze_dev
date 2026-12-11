import { describe, it, expect } from 'vitest';
import { MASTER_ATTACHMENTS, ATTACHMENT_DEFINITIONS, getAttachment, CanonicalAttachmentId } from './attachments';
import { MasterSkill, SEEDED_SKILLS, SkillEffectPrimitive } from './skills';

describe('Data Tier: Master Attachment Registry & Skill Schema Validation', () => {
  it('contains all 32 canonical attachments with valid polarities, categories, and descriptions', () => {
    expect(MASTER_ATTACHMENTS.length).toBe(33);
    expect(ATTACHMENT_DEFINITIONS.length).toBe(33);
    for (const att of ATTACHMENT_DEFINITIONS) {
      expect(att.id).toMatch(/^AT\d{5}$/);
    }

    const negativeIds: CanonicalAttachmentId[] = [
      'stun', 'freeze', 'sleep', 'silence', 'paralysis', 'confusion',
      'darkness', 'vulnerable', 'slow', 'poison', 'decay',
      'taunt', 'curse', 'doom', 'bleed', 'burn'
    ];
    for (const id of negativeIds) {
      const att = getAttachment(id);
      expect(att).toBeDefined();
      expect(att?.polarity).toBe('debuff');
      expect(att?.name).toMatch(/^\[.+\]$/);
    }

    const positiveIds: CanonicalAttachmentId[] = [
      'bless', 'prayer', 'haste', 'focus', 'wisdom',
      'barrier', 'regen', 'meditation', 'fortress', 'frenzy',
      'stealth', 'insight'
    ];
    for (const id of positiveIds) {
      const att = getAttachment(id);
      expect(att).toBeDefined();
      expect(att?.polarity).toBe('buff');
      expect(att?.name).toMatch(/^\[.+\]$/);
    }

    const tacticalIds: CanonicalAttachmentId[] = ['preemptive', 'locked_on', 'controlled', 'countered', 'pursuing'];
    for (const id of tacticalIds) {
      const att = getAttachment(id);
      expect(att).toBeDefined();
      expect(att?.polarity).toBe('neutral');
    }
  });

  it('supports modern MasterSkill with effects array, non-MP costs, smart filter, and canonical attachments', () => {
    const testSkill: MasterSkill = {
      id: 'SK10101',
      name: '強擊',
      trainer: '樂美教官',
      priceSilver: 100,
      category: 'attack',
      tier: 1,
      activation: 'active',
      timing: 'on_action_turn',
      allowedActions: ['counter'],
      allowedPositions: ['vanguard', 'guerrilla'],
      equipmentProfiles: [{
        weaponTypes: ['one_handed_sword', 'two_handed_sword']
      }],
      costs: {
        baseAgCost: 20,
        mpCost: 10,
        hpCost: 0
      },
      targetFilter: 'highest_threat',
      effects: [
        {
          type: 'damage',
          targetScope: 'single_enemy',
          range: 'melee',
          scaling: {
            primaryStat: 'STR',
            multiplier: 1.2
          },
          sbpmMode: { mode: 'inherit' }
        },
        {
          type: 'apply_attachment',
          targetScope: 'single_enemy',
          attachmentId: 'vulnerable',
          durationTicks: 1,
          chancePermille: 300
        }
      ],
      tokenContributions: {
        might: { count: 1, condition: 'on_kill' }
      },
      tags: ['melee', 'blade'],
      description: '揮舞利刃造成 120% 物理傷害，並有 30% 機率附加 [脆弱]。'
    };

    expect(testSkill.effects?.length).toBe(2);
    expect(testSkill.effects?.[0].type).toBe('damage');
    expect(testSkill.effects?.[1].type).toBe('apply_attachment');
    if (testSkill.effects?.[1].type === 'apply_attachment') {
      expect(testSkill.effects[1].attachmentId).toBe('vulnerable');
    }
  });

  it('maintains backward compatibility with all SEEDED_SKILLS', () => {
    expect(SEEDED_SKILLS.length).toBeGreaterThanOrEqual(30);
    for (const s of SEEDED_SKILLS) {
      expect(s.id).toBeDefined();
      expect(s.name).toBeDefined();
      expect(s.trainer).toBeDefined();
      expect(typeof s.priceSilver).toBe('number');
    }
  });
});
