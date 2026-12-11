import { describe, it, expect } from 'vitest';
import { findMasterSkill } from '../../data/skills';

describe('Race/Element Slayer & Weapon Archetype Skills (Ticket 05)', () => {
  const slayerIds = [
    'SK70208', // 鎮魂曲
    'SK50209', // 破殼重擊
    'SK10210', // 刈草斬
    'SK10209', // 穿鱗刺
    'SK10208', // 伏獸勁
    'SK10213', // 除穢炎擊
    'SK10211', // 貫陣突擊
    'SK10212', // 遊身掌
    'SK10214', // 背刺
    'SK50210', // 破壞性工程
    'SK70209'  // 懲戒之光
  ];

  it('seeds 11 slayer & archetype skills without position bindings', () => {
    for (const id of slayerIds) {
      const skill = findMasterSkill(id);
      expect(skill, `Skill ${id} should exist`).toBeDefined();
      expect(skill?.allowedPositions).toBeUndefined();
      expect(skill?.costs?.baseAgCost).toBeGreaterThan(0);
      expect(skill?.equipmentProfiles).toBeDefined();
      expect(skill?.equipmentProfiles?.length).toBeGreaterThan(0);
    }
  });

  it('SK10211 [貫陣突擊] binds to counter and lance/spear with single decisive thrust impact', () => {
    const skill = findMasterSkill('SK10211');
    expect(skill?.name).toBe('貫陣突擊');
    expect(skill?.allowedActions).toEqual(['counter']);
    expect(skill?.equipmentProfiles?.[0]?.weaponTypes).toEqual(['lance', 'spear']);
    expect(skill?.allowedPositions).toBeUndefined();
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.conditionalMultiplier?.condition).toBe('target_preemptive');
    expect(dmg?.conditionalMultiplier?.factor).toBe(1.5);
    expect(dmg?.targetScope).toBe('single_enemy');
    expect(dmg?.hits).toBeUndefined();
  });

  it('SK10212 [遊身掌] binds to knuckle and counter with 3-hit combo', () => {
    const skill = findMasterSkill('SK10212');
    expect(skill?.name).toBe('遊身掌');
    expect(skill?.allowedActions).toEqual(['counter']);
    expect(skill?.equipmentProfiles?.[0]?.weaponTypes).toEqual(['knuckle']);
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.hits).toBe(3);
  });

  it('SK10214 [背刺] executes single decisive lethal thrust from blind spot with human/demihuman bonus', () => {
    const skill = findMasterSkill('SK10214');
    expect(skill?.name).toBe('背刺');
    expect(skill?.allowedActions).toEqual(['counter', 'scout']);
    expect(skill?.equipmentProfiles?.[0]?.weaponTypes).toEqual(['dagger', 'bow']);
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.hits).toBeUndefined();
    expect(dmg?.targetScope).toBe('single_enemy');
    expect(dmg?.conditionalMultiplier?.targetRaces).toEqual(['亞人', '人形']);
  });

  it('SK50210 [破壞性工程] deals single heavy demolition blow with inorganic race bonus', () => {
    const skill = findMasterSkill('SK50210');
    expect(skill?.name).toBe('破壞性工程');
    expect(skill?.allowedActions).toEqual(['counter', 'work']);
    expect(skill?.equipmentProfiles?.[0]?.weaponTypes).toEqual(['hammer', 'two_handed_hammer', 'spear', 'lance']);
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.hits).toBeUndefined();
    expect(dmg?.targetScope).toBe('single_enemy');
    expect(dmg?.conditionalMultiplier?.condition).toBe('target_race');
    expect(dmg?.conditionalMultiplier?.targetRaces).toEqual(['無機物']);
  });

  it('SK70209 [懲戒之光] deals all_enemies divine magic with dark element bonus', () => {
    const skill = findMasterSkill('SK70209');
    expect(skill?.name).toBe('懲戒之光');
    expect(skill?.allowedActions).toEqual(['counter']);
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.targetScope).toBe('all_enemies');
    expect(dmg?.conditionalMultiplier?.condition).toBe('target_element');
    expect(dmg?.conditionalMultiplier?.targetElements).toEqual(['dark']);
  });

  it('multi-hit and multi-target skills (SK10209, SK10210, SK50207) configure hits and scopes properly', () => {
    const pierce = findMasterSkill('SK10209');
    expect(pierce?.name).toBe('穿鱗刺');
    const pierceDmg = pierce?.effects?.find(e => e.type === 'damage') as any;
    expect(pierceDmg?.hits).toBe(3);

    const reap = findMasterSkill('SK10210');
    expect(reap?.name).toBe('刈草斬');
    const reapDmg = reap?.effects?.find(e => e.type === 'damage') as any;
    expect(reapDmg?.targetScope).toBe('all_enemies');

    const quake = findMasterSkill('SK50207');
    expect(quake?.name).toBe('震地碎擊');
    const quakeDmg = quake?.effects?.find(e => e.type === 'damage') as any;
    expect(quakeDmg?.targetScope).toBe('all_enemies');
  });

  it('SK70208 [鎮魂曲] deals bonus damage to human/demihuman with staff and cleanses debuff', () => {
    const skill = findMasterSkill('SK70208');
    expect(skill?.name).toBe('鎮魂曲');
    expect(skill?.allowedActions).toEqual(['counter', 'support']);
    const dmg = skill?.effects?.find(e => e.type === 'damage') as any;
    expect(dmg?.conditionalMultiplier?.condition).toBe('target_race');
    expect(dmg?.conditionalMultiplier?.targetRaces).toEqual(['人形', '亞人']);
    const cleanse = skill?.effects?.find(e => e.type === 'cleanse_attachment');
    expect(cleanse).toBeDefined();
  });
});
