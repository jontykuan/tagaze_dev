import { describe, it, expect } from 'vitest';
import { terminalStore } from '../../store/terminalStore';
import { initializeCharacter } from '../../../domain/character/character';
import { SEEDED_QUEST_ACTS } from '../../../server/db/gameData';
import { evaluateEventLock } from '../../../domain/event/eventLock';

describe('Character Creation Flow Test', () => {
  it('should complete character creation flow from act_00 to act_01 without error', () => {
    terminalStore.resetAccountData();
    terminalStore.setCurrentStoryActId('act_00');
    terminalStore.setStoryNodeIndex(0);

    // Node 0: Hiruru wakes you up
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // Advance to Node 1
    terminalStore.setStoryNodeIndex(1);

    // Advance to Node 2 (Name input)
    terminalStore.setStoryNodeIndex(2);
    terminalStore.character.name = '冒險者勇者';

    // Advance to Node 3 (Race & Background setup)
    terminalStore.setStoryNodeIndex(3);
    const updatedChar = initializeCharacter(
      terminalStore.character,
      '冒險者勇者',
      'human',
      'noble'
    );
    updatedChar.gender = 'male';
    terminalStore.setCharacter(updatedChar);

    expect(terminalStore.character.name).toBe('冒險者勇者');
    expect(terminalStore.character.race).toBe('human');
    expect(terminalStore.character.background).toBe('noble');
    expect(terminalStore.character.attributes.STR).toBe(7);

    // Advance to Node 4 (Node 5: Beja confirms stable)
    terminalStore.setStoryNodeIndex(4);
    expect(terminalStore.currentStoryNodeIndex).toBe(4);

    // Tap advance on last node -> completeAct('act_10000_00')
    terminalStore.completeAct('act_10000_00');

    expect(terminalStore.completedActs).toContain('act_10000_00');
    expect(terminalStore.currentStoryActId).toBe('act_10000_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // Verify Blackboard context after creation
    const ctx = terminalStore.getBlackboardContext();
    expect(ctx.character.name).toBe('冒險者勇者');
    expect(ctx.completedActs).toContain('act_10000_00');
  });
});
