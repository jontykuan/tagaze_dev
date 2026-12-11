import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_ITEMS } from '../../server/db/gameData';

describe('Story Multi-Task & Interruption Resilience (Deep Module) Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. preserves node progress independently when switching between mainline and sidequests', () => {
    // 1. Advance mainline act_00 to node 2
    terminalStore.setStoryNodeIndex(2);
    expect(terminalStore.currentStoryActId).toBe('act_10000_00');
    expect(terminalStore.currentStoryNodeIndex).toBe(2);
    expect(terminalStore.mainlineNodeIndex).toBe(2);

    // 2. Switch to Couple sidequest (act_side_couple_01) and advance to node 1
    terminalStore.switchStoryAct('act_10103_01');
    expect(terminalStore.currentStoryActId).toBe('act_10103_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    terminalStore.setStoryNodeIndex(1);
    expect(terminalStore.currentStoryNodeIndex).toBe(1);
    expect(terminalStore.questNodeProgress['act_10103_01']).toBe(1);

    // 3. Switch to Foca sidequest (act_side_foca_01)
    terminalStore.switchStoryAct('act_10104_01');
    expect(terminalStore.currentStoryActId).toBe('act_10104_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // 4. Switch back to Couple sidequest -> node index 1 is restored!
    terminalStore.switchStoryAct('act_10103_01');
    expect(terminalStore.currentStoryActId).toBe('act_10103_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(1);

    // 5. Resume Mainline story -> mainline act_00 at node 2 is restored!
    terminalStore.resumeMainlineStory();
    expect(terminalStore.currentStoryActId).toBe('act_10000_00');
    expect(terminalStore.currentStoryNodeIndex).toBe(2);
  });

  it('2. tracks active sidequests correctly across multi-stage progressions', () => {
    // Start couple quest
    terminalStore.switchStoryAct('act_10103_01');
    expect(terminalStore.activeSidequestActIds).toContain('act_10103_01');
    expect(terminalStore.getActiveSidequestAct('act_side_couple')).toBe('act_10103_01');

    // Switch to Foca quest
    terminalStore.switchStoryAct('act_10104_01');
    expect(terminalStore.activeSidequestActIds).toContain('act_10104_01');
    expect(terminalStore.getActiveSidequestAct('act_side_foca')).toBe('act_10104_01');

    // Both quests are simultaneously registered as active sidequests
    expect(terminalStore.activeSidequestActIds.length).toBeGreaterThanOrEqual(2);

    // Complete Foca stage 1 -> advances to stage 2
    terminalStore.grantNarrativeItems(['MT11001'], SEEDED_ITEMS, 50);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 50);
    terminalStore.handleStoryChoice('deliver_foca_ore_materials');

    expect(terminalStore.completedActs).toContain('act_10104_01');
    expect(terminalStore.currentStoryActId).toBe('act_10104_02');
    expect(terminalStore.activeSidequestActIds).not.toContain('act_10104_01');
    expect(terminalStore.activeSidequestActIds).toContain('act_10104_02');
    expect(terminalStore.getActiveSidequestAct('act_side_foca')).toBe('act_10104_02');

    // Couple quest is still active at stage 1
    expect(terminalStore.getActiveSidequestAct('act_side_couple')).toBe('act_10103_01');
  });

  it('3. cleans up finished sidequest chains and restores mainline focus safely', () => {
    // Set mainline to act_02
    terminalStore.switchStoryAct('act_10000_02');
    terminalStore.setStoryNodeIndex(1);

    // Switch to Kaidra sidequest (act_side_kaidra_01)
    terminalStore.switchStoryAct('act_10105_01');
    expect(terminalStore.currentStoryActId).toBe('act_10105_01');

    // Progress through Kaidra acts
    terminalStore.handleStoryChoice('kaidra_quest_start');
    expect(terminalStore.currentStoryActId).toBe('act_10105_02');

    terminalStore.handleStoryChoice('kaidra_report_desert');
    expect(terminalStore.currentStoryActId).toBe('act_10105_03');

    terminalStore.handleStoryChoice('kaidra_choice_pee');
    expect(terminalStore.currentStoryActId).toBe('act_10105_04');

    // Complete final act
    terminalStore.completeAct('act_10105_04');
    expect(terminalStore.completedActs).toContain('act_10105_04');

    // Automatically returned to mainline act_02 at node 1!
    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(1);
    expect(terminalStore.getActiveSidequestAct('act_side_kaidra')).toBeNull();
  });
});
