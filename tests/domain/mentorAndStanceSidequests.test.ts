import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';
import { SEEDED_QUEST_ACTS } from '../../src/data/storyActs';

describe('Ticket 07: Sidequests QL20116-QL20118 Stance Split & QL20108-QL20118 Rewards', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.character.inventory = [];
    terminalStore.character.skills = [];
  });

  it('splits act_10116..10118 stance (_03) and reward track (_04) into two sequential acts', () => {
    const act16s = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10116_03')!;
    const act16r = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10116_04')!;
    expect(act16s.nodes[0].choices?.some(c => c.actionValue === 'ql20116_stance_restoration')).toBe(true);
    expect(act16r.nodes[0].choices?.some(c => c.actionValue === 'ql20116_track_a_skill_shadow')).toBe(true);

    const act17s = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10117_03')!;
    const act17r = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10117_04')!;
    expect(act17s.nodes[0].choices?.some(c => c.actionValue === 'ql20117_stance_restoration')).toBe(true);
    expect(act17r.nodes[0].choices?.some(c => c.actionValue === 'ql20117_track_a_skill_smashmech')).toBe(true);

    const act18s = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10118_03')!;
    const act18r = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10118_04')!;
    expect(act18s.nodes[0].choices?.some(c => c.actionValue === 'ql20118_stance_restoration')).toBe(true);
    expect(act18r.nodes[0].choices?.some(c => c.actionValue === 'ql20118_track_a_skill_burst')).toBe(true);
  });

  it('records stance flag when player selects stance in act_10116_03', () => {
    terminalStore.currentStoryActId = 'act_10116_03';
    terminalStore.currentStoryNodeIndex = 0;

    terminalStore.handleStoryChoice('ql20116_stance_restoration');

    expect(terminalStore.character.flags.stance_ql20116).toBe('RESTORATION');
  });

  it('grants skill and deposits questline rewards when selecting skill track', () => {
    terminalStore.currentStoryActId = 'act_10108_03';
    const initSilver = terminalStore.character.silver || 0;
    const initExp = terminalStore.character.exp || 0;
    const initRep = terminalStore.character.reputation || 0;

    terminalStore.handleStoryChoice('ql20108_track_a_skill_disassemble');

    const learned = ((terminalStore.character as any).learnedSkills ?? terminalStore.character.skills ?? []) as string[];
    expect(learned).toContain('SK40206');
    expect(terminalStore.character.silver).toBe(initSilver + 250);
    expect(terminalStore.character.exp).toBe(initExp + 150);
    expect(terminalStore.character.reputation).toBe(initRep + 3);
    expect(terminalStore.completedActs).toContain('act_10108_03');
  });

  it('grants blueprint item and deposits questline rewards when selecting blueprint track', () => {
    terminalStore.currentStoryActId = 'act_10108_03';
    const initSilver = terminalStore.character.silver || 0;
    const initExp = terminalStore.character.exp || 0;
    const initRep = terminalStore.character.reputation || 0;

    terminalStore.handleStoryChoice('ql20108_track_b_blueprint_goggles');

    expect(terminalStore.character.inventory.some((i: any) => i.itemId === 'MT81004' || i.id === 'MT81004')).toBe(true);
    expect(terminalStore.character.silver).toBe(initSilver + 250);
    expect(terminalStore.character.exp).toBe(initExp + 150);
    expect(terminalStore.character.reputation).toBe(initRep + 3);
    expect(terminalStore.completedActs).toContain('act_10108_03');
  });
});
