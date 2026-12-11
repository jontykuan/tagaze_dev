import { describe, it, expect } from 'vitest';
import {
  createSkillSlotConfig,
  equipSkill,
  applyPresetGambit,
  addGambitRule,
  evaluateGambitRules,
  PRESET_GAMBITS
} from './gambit';
import type { Skill, GambitContext } from './types';

describe('Gambit & Skill Configuration System (Issue 4)', () => {
  const healSkill: Skill = { id: 'sk_heal', name: '緊急治療', type: 'active', category: 'support' };
  const tauntSkill: Skill = { id: 'sk_taunt', name: '戰術嘲諷', type: 'active', category: 'defense' };
  const slashSkill: Skill = { id: 'sk_slash', name: '連環斬', type: 'active', category: 'attack' };
  const passiveDef: Skill = { id: 'sk_iron_wall', name: '鐵壁防禦', type: 'passive', category: 'defense' };

  it('should initialize empty skill slots (max 4 active, 4 passive) and 0 rules', () => {
    const config = createSkillSlotConfig();
    expect(config.activeSkills).toHaveLength(0);
    expect(config.passiveSkills).toHaveLength(0);
    expect(config.gambitRules).toHaveLength(0);
  });

  it('should equip active and passive skills within 4-slot limits', () => {
    let config = createSkillSlotConfig();
    config = equipSkill(config, healSkill);
    config = equipSkill(config, tauntSkill);
    config = equipSkill(config, passiveDef);

    expect(config.activeSkills).toHaveLength(2);
    expect(config.passiveSkills).toHaveLength(1);
  });

  it('should reject equipping more than 4 active skills', () => {
    let config = createSkillSlotConfig();
    for (let i = 1; i <= 4; i++) {
      config = equipSkill(config, { id: `sk_${i}`, name: `Skill ${i}`, type: 'active', category: 'attack' });
    }

    expect(() => equipSkill(config, healSkill)).toThrowError(/Active skill slots are full/);
  });

  it('should apply the 4 new preset Gambit templates (傷害優先, 防禦優先, 輔助優先, 任務優先)', () => {
    let config = createSkillSlotConfig();
    
    config = applyPresetGambit(config, 'damage_first');
    expect(config.presetId).toBe('damage_first');

    config = applyPresetGambit(config, 'defense_first');
    expect(config.presetId).toBe('defense_first');

    config = applyPresetGambit(config, 'support_first');
    expect(config.presetId).toBe('support_first');

    config = applyPresetGambit(config, 'task_first');
    expect(config.presetId).toBe('task_first');
  });

  it('should evaluate Shortcuts-style IF-THEN rules in priority order and trigger matching rule with justification log text', () => {
    let config = createSkillSlotConfig();
    config = equipSkill(config, healSkill);
    config = equipSkill(config, slashSkill);

    // Rule 1: IF [self_hp < 30%] THEN [cast_skill sk_heal]
    config = addGambitRule(config, {
      subject: 'self_hp',
      operator: 'less_than',
      threshold: 30,
      thenAction: 'cast_skill',
      skillId: 'sk_heal'
    });

    // Rule 2: IF [always] THEN [cast_skill sk_slash]
    config = addGambitRule(config, {
      subject: 'always',
      operator: 'always',
      threshold: 0,
      thenAction: 'cast_skill',
      skillId: 'sk_slash'
    });

    // Case A: HP is 25% (Triggers Rule 1 - Heal)
    const contextLowHp: GambitContext = {
      selfHpPercent: 25,
      selfMpPercent: 100,
      enemyCount: 2,
      teammateMinHpPercent: 80
    };
    const evalA = evaluateGambitRules(config, contextLowHp);

    expect(evalA.actionType).toBe('cast_skill');
    expect(evalA.skillId).toBe('sk_heal');
    expect(evalA.justification).toContain('自身 HP < 30%');

    // Case B: HP is 80% (Bypasses Rule 1, triggers Rule 2 - Slash)
    const contextHighHp: GambitContext = {
      selfHpPercent: 80,
      selfMpPercent: 100,
      enemyCount: 2,
      teammateMinHpPercent: 80
    };
    const evalB = evaluateGambitRules(config, contextHighHp);

    expect(evalB.actionType).toBe('cast_skill');
    expect(evalB.skillId).toBe('sk_slash');
  });
});
