import { describe, it, expect } from 'vitest';
import { validateQuestSuiteSchema, QuestSuite } from './types';

describe('Visual Novel Quest Suite Schema & Validator (Slice 02)', () => {
  it('validates a correct QuestSuite structure with scene jump targets', () => {
    const validSuite: QuestSuite = {
      id: 'Q00001',
      title: '序章：微光中的甦醒',
      category: 'MAIN',
      summary: '測試序章套組',
      scenes: [
        {
          id: 'scene_wake',
          title: '甦醒之刻',
          lines: [
            { speaker: '希魯魯', text: '你醒了？' },
            { speaker: '玩家', text: '我該去哪？', choices: [{ label: '前往酒館', jumpToScene: 'scene_tavern' }] }
          ]
        },
        {
          id: 'scene_tavern',
          title: '公會酒館',
          lines: [{ speaker: '多多羅', text: '歡迎來到公會。' }]
        }
      ]
    };
    expect(validateQuestSuiteSchema(validSuite)).toBe(true);
  });

  it('rejects a QuestSuite with duplicate scene ids or dangling jump references', () => {
    const duplicateSceneSuite: any = {
      id: 'Q00002',
      scenes: [{ id: 's1', lines: [] }, { id: 's1', lines: [] }]
    };
    expect(validateQuestSuiteSchema(duplicateSceneSuite)).toBe(false);

    const danglingJumpSuite: any = {
      id: 'Q00003',
      scenes: [{ id: 's1', lines: [{ choices: [{ label: 'Go', jumpToScene: 'non_existent' }] }] }]
    };
    expect(validateQuestSuiteSchema(danglingJumpSuite)).toBe(false);
  });
});
