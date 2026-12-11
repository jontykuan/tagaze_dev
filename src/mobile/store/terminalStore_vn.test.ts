import { describe, it, expect } from 'vitest';
import { terminalStore } from './terminalStore';

describe('TerminalStore VN Integration & Gambit Deprecation (Slice 12)', () => {
  it('exposes VN progress state getters from StorySlice', () => {
    expect(terminalStore.currentSuiteId).toBe('Q00001');
    expect(terminalStore.currentSceneId).toBe('infirmary_wake');
    expect(terminalStore.currentLineIndex).toBe(0);

    terminalStore.stepStoryLine();
    expect(terminalStore.currentLineIndex).toBe(1);

    terminalStore.jumpStoryScene('scene_test');
    expect(terminalStore.currentSceneId).toBe('scene_test');
    expect(terminalStore.currentLineIndex).toBe(0);
  });
});
