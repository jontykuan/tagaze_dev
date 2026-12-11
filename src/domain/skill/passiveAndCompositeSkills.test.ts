import { describe, it, expect } from 'vitest';
import { SEEDED_SKILLS, findMasterSkill } from '../../data/skills';

describe('Passive Skills & Quest-Reward Composite Skills (Ticket 04)', () => {
  const passiveIds = ['SK60001', 'SK60002', 'SK60003', 'SK60004', 'SK60005'];

  it('seeds 5 permanent passive skills with activation: passive and no position bindings', () => {
    for (const id of passiveIds) {
      const skill = findMasterSkill(id);
      expect(skill, `Skill ${id} should exist`).toBeDefined();
      expect(skill?.activation).toBe('passive');
      expect(skill?.allowedPositions).toBeUndefined();
      expect(skill?.effects?.[0]?.type).toBe('passive_modifier');
    }

    const dualWield = findMasterSkill('SK60001');
    expect(dualWield?.name).toBe('雙持心得');
    expect((dualWield?.effects?.[0] as any)?.dualWieldUnlock).toBe(true);

    const heavyStep = findMasterSkill('SK60003');
    expect(heavyStep?.name).toBe('重裝步伐');
    expect((heavyStep?.effects?.[0] as any)?.encumbranceThresholdOffset).toBe(15);
  });

  const compositeIds = ['SK40206', 'SK30206', 'SK50206', 'SK50207', 'SK50208', 'SK20208'];

  it('seeds 6 quest-reward composite skills with proper actions, effects and no position bindings', () => {
    for (const id of compositeIds) {
      const skill = findMasterSkill(id);
      expect(skill, `Composite skill ${id} should exist`).toBeDefined();
      expect(skill?.allowedPositions).toBeUndefined();
      expect(skill?.costs?.baseAgCost).toBeGreaterThan(0);
    }

    const escortGuard = findMasterSkill('SK20208');
    expect(escortGuard?.name).toBe('貼身護衛');
    expect(escortGuard?.allowedActions).toEqual(['support', 'counter']);
    expect(escortGuard?.equipmentProfiles?.[0]?.requireShield).toBe(true);
    const escortTypes = escortGuard?.effects?.map(e => e.type);
    expect(escortTypes).toContain('shield');
    expect(escortTypes).toContain('intercept_guard');

    const repairSkill = findMasterSkill('SK50208');
    expect(repairSkill?.name).toBe('應急修補');
    expect(repairSkill?.allowedActions).toEqual(['work']);
    const repairTypes = repairSkill?.effects?.map(e => e.type);
    expect(repairTypes).toContain('dispose_token');
    expect(repairTypes).toContain('execute_work_task');
  });
});
