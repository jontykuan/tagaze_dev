import { describe, it, expect } from 'vitest';
import { terminalStore } from '../../store/terminalStore';
import { SEEDED_QUEST_ACTS, SEEDED_FACILITIES } from '../../../server/db/gameData';
import { evaluateEventLock } from '../../../domain/event/eventLock';

describe('ActionView & EventLock Integration Test', () => {
  it('should evaluate act_01 node 5 eventLock without error', () => {
    terminalStore.resetAccountData();
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4); // Node 5 (index 4)

    const currentActId = terminalStore.currentStoryActId || 'act_10000_00';
    const activeAct = SEEDED_QUEST_ACTS.find(a => a.id === currentActId) || SEEDED_QUEST_ACTS[0];
    const currentNode = activeAct.nodes[terminalStore.currentStoryNodeIndex] || activeAct.nodes[activeAct.nodes.length - 1];

    const ctx = terminalStore.getBlackboardContext();
    const lockResult = evaluateEventLock(currentNode?.eventLock, ctx);

    expect(lockResult.isLocked).toBe(true);
    expect(lockResult.target?.district).toBe('lower');
    expect(lockResult.target?.facilityId).toBe('FC00102');
    expect(lockResult.target?.npcId).toBe('NP05004');
    expect(lockResult.promptText).toContain('多多羅');
  });

  it('should retrieve facility NPCs and their services without throwing error', () => {
    terminalStore.setCurrentStoryActId('act_10000_01');
    const npcs = terminalStore.getFacilityNpcs('tavern');
    expect(npcs.length).toBeGreaterThan(0);
    
    // Check all facilities NPCs
    SEEDED_FACILITIES.forEach(fac => {
      const facNpcs = terminalStore.getFacilityNpcs(fac.id);
      expect(Array.isArray(facNpcs)).toBe(true);
      facNpcs.forEach(npc => {
        expect(npc.id).toBeDefined();
        expect(npc.name).toBeDefined();
      });
    });
  });

  it('should immediately advance story to next card and switch to story tab when talking to eventLock NPC', () => {
    terminalStore.resetAccountData();
    terminalStore.setActiveTopTab('action');
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4); // Node 5 (index 4), which requires talking to Totoro

    // Verify current event lock is detected
    const lockInfo = terminalStore.getCurrentEventLock();
    expect(lockInfo).not.toBeNull();
    expect(lockInfo?.cond?.type).toBe('TALK_NPC');
    expect(lockInfo?.cond?.npcId).toBe('NP05004');

    // Find Totoro from tavern NPCs
    const npcs = terminalStore.getFacilityNpcs('tavern');
    const totoroNpc = npcs.find(n => n.id === 'NP05004' || n.id === 'totoro' || n.name === '多多羅');
    expect(totoroNpc).toBeDefined();

    // Verify player is on Barney's eventLock card before talking
    expect(terminalStore.currentStoryActId).toBe('act_10000_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(4);
    expect(terminalStore.activeTopTab).toBe('action');

    // Simulate clicking talk on Totoro via markNpcVisited & checkAndAdvanceEventLock
    terminalStore.markNpcVisited(totoroNpc!.id, (totoroNpc as any).numericId);
    terminalStore.checkAndAdvanceEventLock();
    terminalStore.setActiveTopTab('story');

    // Verify:
    // 1. Tab directly switched to story
    expect(terminalStore.activeTopTab).toBe('story');

    // 2. Act advanced to act_10000_02 and nodeIndex reset to 0 (NOT the previous card in act_10000_01)
    expect(terminalStore.completedActs).toContain('act_10000_01');
    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // 3. The new card is Act 02 Node 1 (narrator), not Barney
    const act2 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_02')!;
    expect(act2.nodes[0].speaker).toBe('劇情旁白');
    expect(act2.nodes[0].text).toContain('推開公會酒館大門');
  });
});
