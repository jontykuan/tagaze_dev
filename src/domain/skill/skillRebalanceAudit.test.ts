import { describe, it, expect } from 'vitest';
import { SEEDED_SKILLS, findMasterSkill } from '../../data/skills';

describe('Skill Rebalance & Creature Skill Isolation (Ticket 03)', () => {
  it('SK40105 [拆解] is tuned to single-focus mechanism handling without offset_interference', () => {
    const skill = findMasterSkill('SK40105');
    expect(skill).toBeDefined();
    expect(skill?.costs?.baseAgCost).toBe(16);
    expect(skill?.allowedActions).toEqual(['work']);
    const effectTypes = skill?.effects?.map(e => e.type);
    expect(effectTypes).not.toContain('offset_interference');
    expect(effectTypes).toContain('handle_environment');
    expect(effectTypes).toContain('dispose_token');
  });

  it('SK30103 [整理] is tuned to logistics gathering without strip_preemptive', () => {
    const skill = findMasterSkill('SK30103');
    expect(skill).toBeDefined();
    expect(skill?.costs?.baseAgCost).toBe(16);
    expect(skill?.allowedActions).toEqual(['work']);
    const effectTypes = skill?.effects?.map(e => e.type);
    expect(effectTypes).not.toContain('strip_preemptive');
    expect(effectTypes).toContain('gather_resource');
    expect(effectTypes).toContain('dispose_token');
  });

  it('SK50108 [防禦工事] is tuned to construction task without free shield', () => {
    const skill = findMasterSkill('SK50108');
    expect(skill).toBeDefined();
    expect(skill?.costs?.baseAgCost).toBe(18);
    expect(skill?.allowedActions).toEqual(['work']);
    const effectTypes = skill?.effects?.map(e => e.type);
    expect(effectTypes).not.toContain('shield');
    expect(effectTypes).toContain('execute_work_task');
    expect(effectTypes).toContain('dispose_token');
  });

  it('SK10203 [壓制] has appropriate AG/MP costs and knuckle profile', () => {
    const skill = findMasterSkill('SK10203');
    expect(skill).toBeDefined();
    expect(skill?.costs?.baseAgCost).toBe(18);
    expect(skill?.costs?.mpCost).toBe(8);
    expect(skill?.allowedActions).toEqual(['counter']);
    expect(skill?.equipmentProfiles?.[0]?.weaponTypes).toContain('knuckle');
  });

  it('SK20102 [反擊] requires a shield', () => {
    const skill = findMasterSkill('SK20102');
    expect(skill).toBeDefined();
    expect(skill?.equipmentProfiles?.[0]?.requireShield).toBe(true);
  });

  it('isolates native creature skills to trainerNpcId: creature_only', () => {
    const creatureSkillIds = ['SK80105', 'SK80106', 'SK80108', 'SK80109', 'SK80117', 'SK70102', 'SK70202'];
    for (const id of creatureSkillIds) {
      const skill = findMasterSkill(id);
      expect(skill).toBeDefined();
      expect(skill?.trainerNpcId).toBe('creature_only');
    }
  });
});
