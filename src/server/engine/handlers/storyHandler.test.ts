import { describe, it, expect, beforeEach } from 'vitest';
import { handleAdvanceStory } from './storyHandler';
import { createClientCommand } from '../../../domain/protocol/types';
import { db, resetDatabase } from '../../db/inMemoryDb';
import { createCharacter } from '../../../domain/character/character';

describe('Slice 04: Server Story Advance Handler Specification', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('should advance story node when no event lock blocks it', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    db.characters.set(char.id, char as any);

    const state = {
      character: char,
      inventory: [],
      story: { currentActId: 'act_10000_01', currentNodeIndex: 0, completedActs: [] },
      activeCommission: null,
      unreadMailCount: 0
    };

    const cmd = createClientCommand('ADVANCE_STORY', {
      characterId: char.id,
      actId: 'act_10000_01',
      nodeIndex: 0
    });

    const nextState = await handleAdvanceStory(cmd, state);
    expect(nextState.story.currentNodeIndex).toBe(1);
  });

  it('should complete act when reaching the end of dialogue nodes and grant rewards', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    db.characters.set(char.id, char as any);

    const lastNodeIndex = 7;
    const state = {
      character: char,
      inventory: [],
      story: { currentActId: 'act_10000_01', currentNodeIndex: lastNodeIndex, completedActs: [] },
      activeCommission: null,
      unreadMailCount: 0
    };

    const cmd = createClientCommand('ADVANCE_STORY', {
      characterId: char.id,
      actId: 'act_10000_01',
      nodeIndex: lastNodeIndex
    });

    const nextState = await handleAdvanceStory(cmd, state);
    expect(nextState.story.completedActs).toContain('act_10000_01');
    expect(nextState.story.currentActId).toBe('act_10000_02');
    expect(nextState.story.currentNodeIndex).toBe(0);
    expect(nextState.character.exp).toBeGreaterThan(0);
  });
});
