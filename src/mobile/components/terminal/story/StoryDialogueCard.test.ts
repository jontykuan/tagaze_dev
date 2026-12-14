import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_QUEST_ACTS } from '../../../../server/db/gameData';

describe('StoryDialogueCard Advancement & Act Transition Test', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.setCurrentStoryActId('act_10000_00');
    terminalStore.setStoryNodeIndex(0);
  });

  it('advances through Act 00 nodes and seamlessly transitions to Act 01 upon completion', () => {
    const act0 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_00')!;
    expect(act0.nodes).toHaveLength(5);

    // Node 0: Hiruru
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
    terminalStore.setStoryNodeIndex(1);

    // Node 1: Hiruru
    expect(terminalStore.currentStoryNodeIndex).toBe(1);
    terminalStore.setStoryNodeIndex(2);

    // Node 2: Input Name & Gender
    expect(terminalStore.currentStoryNodeIndex).toBe(2);
    expect(act0.nodes[2].nodeType).toBe('input_name_gender');
    terminalStore.setNameAndGender('艾爾文隊長', 'male');
    terminalStore.setStoryNodeIndex(3);

    // Node 3: Select Race & Origin
    expect(terminalStore.currentStoryNodeIndex).toBe(3);
    expect(act0.nodes[3].nodeType).toBe('select_race_origin');
    terminalStore.setRaceAndOrigin('human', 'noble');
    terminalStore.setStoryNodeIndex(4);

    // Node 4: Beja final dialogue (Last node of Act 00)
    expect(terminalStore.currentStoryNodeIndex).toBe(4);
    expect(terminalStore.character.name).toBe('艾爾文隊長');
    expect(terminalStore.character.gender).toBe('male');
    expect(terminalStore.character.race).toBe('human');
    expect(terminalStore.character.background).toBe('noble');

    terminalStore.completeAct('act_10000_00');

    expect(terminalStore.completedActs).toContain('act_10000_00');
    expect(terminalStore.currentStoryActId).toBe('act_10000_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // Verify Act 01 starts properly with Barney
    const act1 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_01')!;
    expect(act1.nodes[0].speaker).toBe('巴尼');
  });

  it('interacts with Totoro in Tavern during Act 01, unlocks EventLock, and transitions to Act 02', () => {
    // Player is in Act 01, node 4 (EventLock node requiring visiting Totoro)
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4);

    const act1 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_01')!;
    const lockNode = act1.nodes[4];
    expect(lockNode.eventLock).toBeDefined();

    // Before visiting Totoro, event lock is active
    let ctx = terminalStore.getBlackboardContext();
    expect(ctx.visitedNpcs['totoro']).toBeFalsy();

    // Player switches to action tab, enters tavern and talks to Totoro
    const talkResult = terminalStore.interactWithFacilityNpc('tavern', 'totoro');

    expect(talkResult.isStory).toBe(true);
    expect(talkResult.dialogue).toContain('多多羅');

    // Verify Totoro is marked visited in blackboard context
    ctx = terminalStore.getBlackboardContext();
    expect(ctx.visitedNpcs['totoro']).toBe(true);
    expect(ctx.visitedNpcs['NP05004']).toBe(true);
    expect(ctx.visitedNpcs['NP50040']).toBe(true);

    // Verify event lock unlocked and automatically smoothly transitioned to next act (act_02)
    expect(terminalStore.completedActs).toContain('act_10000_01');
    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    const act2 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_02')!;
    expect(act2.nodes[0].speaker).toBe('劇情旁白');
    expect(act2.nodes[1].speaker).toBe('多多羅');
    expect(act2.nodes[2].speaker).toBe('多多羅');
    expect(act2.nodes[3].speaker).toBe('多多羅');
  });

  it('enforces dialogue card formatting standard across story acts', () => {
    SEEDED_QUEST_ACTS.forEach(act => {
      act.nodes.forEach((node, nodeIdx) => {
        const isNarrative = !node.speaker || node.speaker === '劇情旁白' || node.speaker === '旁白';

        if (isNarrative) {
          // Narrative descriptions: pure text without outer quotes or outer 【】
          expect(node.text.startsWith('「') && node.text.endsWith('」')).toBe(false);
          expect(node.text.startsWith('【') && node.text.endsWith('】')).toBe(false);
        } else {
          // Character dialogue nodes: content must NOT have enclosing outer quotes
          expect(node.text.startsWith('「') && node.text.endsWith('」')).toBe(false);

          // References to in-game elements/locations must use [...] instead of 【...】
          expect(node.text).not.toContain('【破損水囊】');
          expect(node.text).not.toContain('【故障羅盤】');
          expect(node.text).not.toContain('【公會酒館】');
          expect(node.text).not.toContain('【鍛造鋪】');
          expect(node.text).not.toContain('【菌菇】');
          expect(node.text).not.toContain('【野戰肩帶】');
        }
      });
    });
  });
});
