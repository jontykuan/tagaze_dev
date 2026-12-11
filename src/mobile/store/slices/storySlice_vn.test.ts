import { describe, it, expect, vi } from 'vitest';
import { StorySlice } from './storySlice';
import { QuestSuite } from '../../../data/suites/types';

describe('StorySlice VN Progress State Migration (Slice 11)', () => {
  const suite: QuestSuite = {
    id: 'Q00001',
    title: '序章',
    category: 'MAIN',
    summary: '甦醒',
    scenes: [
      {
        id: 'infirmary_wake',
        lines: [{ speaker: 'A', text: 'Line 0' }, { speaker: 'A', text: 'Line 1' }]
      },
      {
        id: 'scene_2',
        lines: [{ speaker: 'B', text: 'Scene 2 Line 0' }]
      }
    ]
  };

  it('initializes with currentSuiteId Q00001 and advances line reactively via stepStoryLine', () => {
    const notifySpy = vi.fn();
    const slice = new StorySlice(notifySpy, vi.fn());

    expect(slice.currentSuiteId).toBe('Q00001');
    expect(slice.currentSceneId).toBe('infirmary_wake');
    expect(slice.currentLineIndex).toBe(0);

    slice.stepStoryLine(suite);
    expect(slice.currentLineIndex).toBe(1);
    expect(notifySpy).toHaveBeenCalled();
  });

  it('jumps scene and resets line index to 0 via jumpStoryScene', () => {
    const notifySpy = vi.fn();
    const slice = new StorySlice(notifySpy, vi.fn());
    slice.currentLineIndex = 2;

    slice.jumpStoryScene('scene_2');
    expect(slice.currentSceneId).toBe('scene_2');
    expect(slice.currentLineIndex).toBe(0);
    expect(notifySpy).toHaveBeenCalled();
  });
});
