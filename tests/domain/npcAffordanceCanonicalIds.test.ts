import { describe, it, expect } from 'vitest';
import { NpcAffordanceEngine } from '../../src/domain/world/npcAffordanceEngine';

describe('Ticket 03: Canonical Facility & NPC Affordance Matching', () => {
  const contextAfterPrologue = {
    character: { reputation: 10, flags: { foca_forge_armor_unlocked: true } },
    completedActs: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05', 'act_10000_06'],
    isPartyResting: false,
    activeSidequestActs: {}
  };

  it('matches canonical Forge FC00103 and Foca NP05005', () => {
    const actions = NpcAffordanceEngine.getAvailableActions(
      { id: 'FC00103', name: '鍛造鋪' } as any,
      { id: 'NP05005', name: '佛卡' } as any,
      contextAfterPrologue
    );

    const actionIds = actions.map(a => a.id);
    expect(actionIds).toContain('catalog_weapon');
    expect(actionIds).toContain('catalog_armor');
    expect(actionIds).toContain('foca_bandolier');
    expect(actionIds).toContain('foca_quest_start');
  });

  it('matches canonical Item Shop FC00105 and Teyna NP05007', () => {
    const actions = NpcAffordanceEngine.getAvailableActions(
      { id: 'FC00105', name: '道具店' } as any,
      { id: 'NP05007', name: '泰納' } as any,
      contextAfterPrologue
    );

    const actionIds = actions.map(a => a.id);
    expect(actionIds).toContain('catalog_items');
    expect(actionIds).toContain('teyna_quest_start');
  });

  it('matches canonical Training Ground FC00104 and Sanctuary FC00108 for skill training', () => {
    const trainingActions = NpcAffordanceEngine.getAvailableActions(
      { id: 'FC00104', name: '訓練場' } as any,
      { id: 'NP05006', name: '樂美' } as any,
      contextAfterPrologue
    );
    expect(trainingActions.map(a => a.id)).toContain('train_skills');

    const sanctuaryActions = NpcAffordanceEngine.getAvailableActions(
      { id: 'FC00108', name: '聖所' } as any,
      { id: 'NP05013', name: '穆姆' } as any,
      contextAfterPrologue
    );
    expect(sanctuaryActions.map(a => a.id)).toContain('train_skills');
  });

  it('matches canonical Tavern FC00102 and Totoro NP05004 for party board and Barbary quest', () => {
    const actions = NpcAffordanceEngine.getAvailableActions(
      { id: 'FC00102', name: '公會酒館' } as any,
      { id: 'NP05004', name: '多多羅' } as any,
      contextAfterPrologue
    );

    const actionIds = actions.map(a => a.id);
    expect(actionIds).toContain('goto_party');
    expect(actionIds).toContain('barbary_quest_start');
  });
});
