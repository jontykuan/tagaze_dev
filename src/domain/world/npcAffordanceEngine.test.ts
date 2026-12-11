import { describe, it, expect } from 'vitest';
import { NpcAffordanceEngine } from './npcAffordanceEngine';

describe('NpcAffordanceEngine Gauntlet', () => {
  it('always includes talk action for any NPC', () => {
    const actions = NpcAffordanceEngine.getAvailableActions(
      { id: 'tavern', name: '酒館' } as any,
      { id: 'barney', name: '巴尼' } as any,
      { character: null, completedActs: [], isPartyResting: false }
    );
    expect(actions[0].actionType).toBe('talk');
    expect(actions[0].label).toContain('巴尼');
  });

  it('provides weapon and armor catalogs for blacksmith when act_10000_05 is completed', () => {
    const actionsBefore = NpcAffordanceEngine.getAvailableActions(
      { id: 'blacksmith', name: '鍛造鋪' } as any,
      { id: 'foca', name: '佛卡' } as any,
      { character: null, completedActs: [], isPartyResting: false }
    );
    expect(actionsBefore.some(a => a.actionType === 'catalog_weapon')).toBe(false);

    const actionsAfter = NpcAffordanceEngine.getAvailableActions(
      { id: 'blacksmith', name: '鍛造鋪' } as any,
      { id: 'foca', name: '佛卡' } as any,
      { character: null, completedActs: ['act_10000_05'], isPartyResting: false }
    );
    expect(actionsAfter.some(a => a.actionType === 'catalog_weapon')).toBe(true);
    expect(actionsAfter.some(a => a.actionType === 'catalog_armor')).toBe(true);
  });

  it('provides Hilulu nutrient tonic when resting and prologue completed', () => {
    const actionsNormal = NpcAffordanceEngine.getAvailableActions(
      { id: 'infirmary', name: '醫護所' } as any,
      { id: 'hiruru', name: '希魯魯' } as any,
      { character: null, completedActs: ['act_10000_05'], isPartyResting: false }
    );
    expect(actionsNormal.some(a => a.actionType === 'hilulu_tonic')).toBe(false);

    const actionsResting = NpcAffordanceEngine.getAvailableActions(
      { id: 'infirmary', name: '醫護所' } as any,
      { id: 'hiruru', name: '希魯魯' } as any,
      { character: null, completedActs: ['act_10000_05'], isPartyResting: true }
    );
    expect(actionsResting.some(a => a.actionType === 'hilulu_tonic')).toBe(true);
  });
});
