import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_COMMISSIONS, SEEDED_SKILLS } from '../../server/db/gameData';

describe('Gazing into the Depths (Kaidra Sidequest) Full Spec Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. S1 (act_side_kaidra_01): Secret commission unlocks and cautions against holy city residents', () => {
    terminalStore.setCurrentStoryActId('act_10105_01');
    expect(terminalStore.currentStoryActId).toBe('act_10105_01');

    // Commission exists in db
    const comm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40301');
    expect(comm).toBeDefined();
    expect(comm?.title).toContain('被誤解的藥草師');
    expect(comm?.description).toContain('嚴禁聖都居民同行');

    // Start expedition from story choice
    terminalStore.handleStoryChoice('kaidra_quest_start');
    expect(terminalStore.completedActs).toContain('act_10105_01');
    expect(terminalStore.currentStoryActId).toBe('act_10105_02');
  });

  it('2. S2 (act_side_kaidra_02): Desert center arrival & herbalist farewell', () => {
    terminalStore.setCurrentStoryActId('act_10105_02');

    terminalStore.handleStoryChoice('kaidra_report_desert');
    expect(terminalStore.completedActs).toContain('act_10105_02');
    expect(terminalStore.currentStoryActId).toBe('act_10105_03');
  });

  it('3. S3 (act_side_kaidra_03): Totoro inquiry with 3 branching choices', () => {
    // Branch A: [護衛對象尿急]
    terminalStore.setCurrentStoryActId('act_10105_03');
    terminalStore.handleStoryChoice('kaidra_choice_pee');
    expect(terminalStore.completedActs).toContain('act_10105_03');
    expect(terminalStore.currentStoryActId).toBe('act_10105_04');

    // Branch B: [護衛對象腹痛]
    terminalStore.completedActs = [];
    terminalStore.setCurrentStoryActId('act_10105_03');
    terminalStore.handleStoryChoice('kaidra_choice_belly');
    expect(terminalStore.completedActs).toContain('act_10105_03');
    expect(terminalStore.currentStoryActId).toBe('act_10105_04');

    // Branch C: [凱德拉說的]
    terminalStore.completedActs = [];
    terminalStore.setCurrentStoryActId('act_10105_03');
    terminalStore.handleStoryChoice('kaidra_choice_blame_kaidra');
    expect(terminalStore.completedActs).toContain('act_10105_03');
    expect(terminalStore.currentStoryActId).toBe('act_10105_04');
  });

  it('4. S4 (act_side_kaidra_04): Return to Kaidra, whisper warning, rewards & Tier 2 magic unlock', () => {
    terminalStore.setCurrentStoryActId('act_10105_04');
    terminalStore.character.silver = 500;
    terminalStore.character.exp = 100;

    terminalStore.setStoryNodeIndex(2);
    terminalStore.completeAct('act_10105_04');

    // Act completed
    expect(terminalStore.completedActs).toContain('act_10105_04');

    // Rewards verified: +1000 silver, +600 EXP
    expect(terminalStore.character.silver).toBe(1500);
    expect(terminalStore.character.exp).toBe(700);

    // Unlocks Kaidra's Tier 2 magic
    expect(terminalStore.character.flags.kaidra_magic_unlocked).toBe(true);

    // Kaidra's 4 Tier 2 elemental skills verified
    const fireball = SEEDED_SKILLS.find(s => s.id === 'SK60101');
    const frostDance = SEEDED_SKILLS.find(s => s.id === 'SK60102');
    const stoneThrow = SEEDED_SKILLS.find(s => s.id === 'SK60103');
    const tornado = SEEDED_SKILLS.find(s => s.id === 'SK60104');

    expect(fireball?.trainer).toBe('凱德拉');
    expect(frostDance?.trainer).toBe('凱德拉');
    expect(stoneThrow?.trainer).toBe('凱德拉');
    expect(tornado?.trainer).toBe('凱德拉');

    // Mumu's haste skill verified
    const haste = SEEDED_SKILLS.find(s => s.id === 'SK30208');
    expect(haste?.trainer).toBe('穆姆修女');
  });
});
