import { describe, it, expect } from 'vitest';
import { VNStoryEngine, VNProgressState } from './vnStoryEngine';
import { QuestSuite } from '../../data/suites/types';

describe('Visual Novel Story Engine State Machine (Slice 05)', () => {
  const suite: QuestSuite = {
    id: 'Q00001',
    title: '測試套組',
    category: 'MAIN',
    summary: 'desc',
    scenes: [
      {
        id: 's1',
        lines: [{ speaker: 'A', text: 'Line 0' }, { speaker: 'A', text: 'Line 1' }]
      },
      {
        id: 's2',
        lines: [{ speaker: 'B', text: 'Line 0 in S2' }]
      }
    ]
  };

  it('advances current line index on stepNextLine', () => {
    const s0: VNProgressState = { suiteId: 'Q00001', sceneId: 's1', lineIndex: 0, isCompleted: false };
    expect(VNStoryEngine.getCurrentLine(suite, s0)?.text).toBe('Line 0');

    const s1 = VNStoryEngine.stepNextLine(suite, s0);
    expect(s1.lineIndex).toBe(1);
    expect(VNStoryEngine.getCurrentLine(suite, s1)?.text).toBe('Line 1');
  });

  it('jumps to target scene and resets line index to 0', () => {
    const s1: VNProgressState = { suiteId: 'Q00001', sceneId: 's1', lineIndex: 1, isCompleted: false };
    const s2 = VNStoryEngine.jumpToScene(suite, s1, 's2');
    expect(s2.sceneId).toBe('s2');
    expect(s2.lineIndex).toBe(0);
    expect(VNStoryEngine.getCurrentLine(suite, s2)?.text).toBe('Line 0 in S2');
  });
});
