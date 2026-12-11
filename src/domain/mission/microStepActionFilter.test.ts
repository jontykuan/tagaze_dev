import { describe, it, expect } from 'vitest';
import { filterSkillsByMicroStepAndPosition } from './microStepActionFilter';
import { MasterSkill } from '../../data/skills';

describe('Micro-Step Tactical Action Filter (Ticket 04 & Ticket 01)', () => {
  const dummySkills: MasterSkill[] = [
    {
      id: 'sk_bandage', name: '包紮', category: 'support', trainer: 'test', priceSilver: 0, description: '',
      allowedActions: ['support', 'work'],
      allowedPositions: ['vanguard', 'aider']
    },
    {
      id: 'sk_mine', name: '挖掘', category: 'gather', trainer: 'test', priceSilver: 0, description: '',
      allowedActions: ['work'],
      allowedPositions: ['guerrilla', 'rearguard']
    },
    {
      id: 'sk_slash', name: '斬擊', category: 'attack', trainer: 'test', priceSilver: 0, description: '',
      allowedActions: ['counter'],
      allowedPositions: ['vanguard']
    },
    {
      id: 'sk_universal_thrust', name: '貫陣突擊', category: 'attack', trainer: 'test', priceSilver: 0, description: '',
      allowedActions: ['counter']
      // allowedPositions omitted: binds only to action and weapon, never position
    }
  ];

  it('filters skills matching tactical action and position', () => {
    // position: vanguard, action: support -> sk_bandage should match
    const resultSupport = filterSkillsByMicroStepAndPosition(dummySkills, 'support', 'vanguard');
    expect(resultSupport.map(s => s.id)).toEqual(['sk_bandage']);

    // position: vanguard, action: work -> sk_bandage allows work & vanguard, sk_mine does not allow vanguard
    const resultWork = filterSkillsByMicroStepAndPosition(dummySkills, 'work', 'vanguard');
    expect(resultWork.map(s => s.id)).toEqual(['sk_bandage']);

    // position: guerrilla, action: work -> sk_mine matches
    const resultWorkGuerrilla = filterSkillsByMicroStepAndPosition(dummySkills, 'work', 'guerrilla');
    expect(resultWorkGuerrilla.map(s => s.id)).toEqual(['sk_mine']);
  });

  it('allows skill without allowedPositions to execute in any position as long as action matches', () => {
    const vg = filterSkillsByMicroStepAndPosition(dummySkills, 'counter', 'vanguard');
    expect(vg.map(s => s.id)).toContain('sk_universal_thrust');

    const gr = filterSkillsByMicroStepAndPosition(dummySkills, 'counter', 'guerrilla');
    expect(gr.map(s => s.id)).toContain('sk_universal_thrust');

    const aid = filterSkillsByMicroStepAndPosition(dummySkills, 'counter', 'aider');
    expect(aid.map(s => s.id)).toContain('sk_universal_thrust');

    const rear = filterSkillsByMicroStepAndPosition(dummySkills, 'counter', 'rearguard');
    expect(rear.map(s => s.id)).toContain('sk_universal_thrust');
  });
});
