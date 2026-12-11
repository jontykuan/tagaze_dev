import { describe, it, expect, beforeEach } from 'vitest';
import { QuestEngine } from './questEngine';
import { createCharacter } from '../character/character';
import { QuestDefinition } from './types';

describe('Quest & Flag State Engine Test Suite', () => {
  let engine: QuestEngine;

  const testQuest: QuestDefinition = {
    id: 'quest_pigeon_gang',
    title: '皮皮幫與失落的項鍊',
    summary: '測試支線任務',
    category: 'SIDE',
    stages: [
      {
        stage: 0,
        stageKey: 's0',
        title: '公會偶遇',
        speaker: 'NPC',
        text: '在公會大廳遭遇逃竄的化獸人少年',
        name: '公會偶遇',
        description: '在公會大廳遭遇逃竄的化獸人少年',
        condition: { minAttribute: { stat: 'AGI', value: 11 } }
      },
      {
        stage: 1,
        stageKey: 's1',
        title: '下水道搜查',
        speaker: '希魯魯',
        text: '希魯魯要求調查下水道',
        name: '下水道搜查',
        description: '希魯魯要求調查下水道',
        condition: { requiredItems: ['AR13001'] }
      },
      {
        stage: 2,
        stageKey: 's2',
        title: '貴族回報',
        speaker: '貴族',
        text: '向貴族宅邸回報',
        name: '貴族回報',
        description: '向貴族宅邸回報',
        closedFacilities: ['pigeon_hideout']
      }
    ] as any
  };

  beforeEach(() => {
    engine = new QuestEngine();
    engine.registerQuest(testQuest);
  });

  it('should correctly evaluate attribute threshold conditions', () => {
    const lowAgiChar = createCharacter('低敏測試者', 'human', 'noble');
    lowAgiChar.attributes.AGI = 8;

    const highAgiChar = createCharacter('高敏測試者', 'human', 'noble');
    highAgiChar.attributes.AGI = 14;

    const cond = testQuest.stages[0].condition;

    expect(engine.evaluateCondition(cond, lowAgiChar)).toBe(false);
    expect(engine.evaluateCondition(cond, highAgiChar)).toBe(true);
  });

  it('should evaluate required held items correctly', () => {
    const char = createCharacter('道具測試者', 'human', 'noble');
    const cond = testQuest.stages[1].condition;

    expect(engine.evaluateCondition(cond, char, [])).toBe(false);
    expect(engine.evaluateCondition(cond, char, ['AR13001'])).toBe(true);
  });

  it('should block quest if excluded flag is present', () => {
    const char = createCharacter('互斥測試者', 'human', 'noble');
    const cond = { excludedQuestFlags: ['flag_betrayed_pigeon'] };

    expect(engine.evaluateCondition(cond, char, [], [], [], ['flag_betrayed_pigeon'])).toBe(false);
    expect(engine.evaluateCondition(cond, char, [], [], [], ['other_flag'])).toBe(true);
  });

  it('should advance quest stage and manage facility accessibility', () => {
    let progress: any = {
      characterId: 'char_01',
      questId: 'quest_pigeon_gang',
      currentStage: 0,
      status: 'ACTIVE',
      completedMilestones: [],
      variables: {},
      updatedAt: Date.now()
    };

    progress = engine.advanceStage(progress, 2, undefined, { reported_to_noble: true });
    expect(progress.currentStage).toBe(2);
    expect(progress.status).toBe('COMPLETED');
    expect(progress.variables.reported_to_noble).toBe(true);

    // Facility closure check
    const isAccessible = engine.isFacilityAccessible('pigeon_hideout', [progress]);
    expect(isAccessible).toBe(false);

    const isBlacksmithAccessible = engine.isFacilityAccessible('blacksmith', [progress]);
    expect(isBlacksmithAccessible).toBe(true);
  });
});
