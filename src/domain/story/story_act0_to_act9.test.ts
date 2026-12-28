import { describe, it, expect } from 'vitest';
import { 
  createStoryEngine, 
  advanceStory, 
  CHAPTER_1_ACTS,
  executeStoryAction
} from './engine';
import type { ScriptChoiceOption } from './types';

describe('Chapter 1 Story Script Engine (Act 0 ~ Act 9)', () => {
  it('Act 0: should exist as a reserved blank slot for personality test', () => {
    const act0 = CHAPTER_1_ACTS['act_10000_00'];
    expect(act0).toBeDefined();
    expect(act0.actId).toBe('act_10000_00');
    expect(act0.title).toContain('適性測驗');
  });

  it('Act 1: Medical Bay, Name entry & Cognitive Test for Gender and Race', () => {
    const act1 = CHAPTER_1_ACTS['act_10000_01'];
    expect(act1).toBeDefined();
    let state = createStoryEngine(act1);
    
    // Hiruru greets player
    expect(state.currentNode.speaker).toBe('希魯魯 護理員');
    
    // Advance to Name Entry
    while (state.currentNode.action !== 'name_input' && !state.isCompleted) {
      state = advanceStory(state);
    }
    expect(state.currentNode.action).toBe('name_input');
    
    // Execute name input
    let gameState: any = { playerName: '', gender: '', race: '', statsReset: false };
    gameState = executeStoryAction(state.currentNode.action!, { playerName: '塔珈澤勇者' }, gameState);
    expect(gameState.playerName).toBe('塔珈澤勇者');

    // Advance to Cognitive Test (Gender & Race)
    while (state.currentNode.action !== 'cognitive_test' && !state.isCompleted) {
      state = advanceStory(state);
    }
    expect(state.currentNode.action).toBe('cognitive_test');
    
    // Execute Cognitive test for Gender & Race
    gameState = executeStoryAction('cognitive_test', { gender: '男', race: '高地人' }, gameState);
    expect(gameState.gender).toBe('男');
    expect(gameState.race).toBe('高地人');
  });

  it('Act 2 & 3: Journey to Guild, Power Loss & Guild Leader Choice', () => {
    const act3 = CHAPTER_1_ACTS['act_10000_03'];
    expect(act3).toBeDefined();
    let state = createStoryEngine(act3);

    // Advance to Guild Leader Totoro choices
    while (state.currentNode.action !== 'world_choice' && !state.isCompleted) {
      state = advanceStory(state);
    }
    expect(state.currentNode.action).toBe('world_choice');
    expect(state.currentNode.choices).toBeDefined();
    expect(state.currentNode.choices?.length).toBe(2);
    expect(state.currentNode.choices?.[0].label).toContain('好吧');
    expect(state.currentNode.choices?.[1].label).toContain('那是當然');
  });

  it('Act 4 & 5: Shop NPC Tainer, Smithy Folka, and Instructor Lomei Skill Choice', () => {
    const act5 = CHAPTER_1_ACTS['act_10000_05'];
    expect(act5).toBeDefined();
    let state = createStoryEngine(act5);

    // Advance to Lomei Skill Choice
    while (state.currentNode.action !== 'learn_skill' && !state.isCompleted) {
      state = advanceStory(state);
    }
    expect(state.currentNode.action).toBe('learn_skill');
    expect(state.currentNode.choices).toBeDefined();
    const skills = state.currentNode.choices?.map((c: ScriptChoiceOption) => c.value);
    expect(skills).toContain('強擊');
    expect(skills).toContain('魔彈');
  });

  it('Act 6 to 9: Escort mission, Level up, Black Crystal Shards & Hiruru Mail', () => {
    const act9 = CHAPTER_1_ACTS['act_09'];
    expect(act9).toBeDefined();
    let state = createStoryEngine(act9);

    // Advance to Hiruru Mail action
    while (state.currentNode.action !== 'shiruru_mail' && !state.isCompleted) {
      state = advanceStory(state);
    }
    expect(state.currentNode.action).toBe('shiruru_mail');

    let gameState: any = { silver: 0, mailbox: [] };
    gameState = executeStoryAction('shiruru_mail', {}, gameState);
    expect(gameState.silver).toBe(1000);
    expect(gameState.mailbox.length).toBe(1);
    expect(gameState.mailbox[0].from).toBe('希魯魯');
    expect(gameState.mailbox[0].silver).toBe(1000);
  });
});
