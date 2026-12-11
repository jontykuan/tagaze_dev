import { describe, it, expect, beforeEach } from 'vitest';
import { SuiteRegistry } from './suiteRegistry';
import { QuestSuite } from './types';

describe('Suite Registry & Inverted Indexer (Slice 03)', () => {
  beforeEach(() => {
    SuiteRegistry.clear();
  });

  it('registers suites and resolves scene IDs to suite IDs in O(1)', () => {
    const q1: QuestSuite = {
      id: 'Q00001',
      title: '序章',
      category: 'MAIN',
      summary: 'desc',
      scenes: [{ id: 'scene_wake', lines: [] }, { id: 'scene_tavern', lines: [] }]
    };
    const q2: QuestSuite = {
      id: 'Q00002',
      title: '第一章',
      category: 'MAIN',
      summary: 'desc',
      scenes: [{ id: 'scene_oasis', lines: [] }]
    };

    SuiteRegistry.registerSuite(q1);
    SuiteRegistry.registerSuite(q2);

    expect(SuiteRegistry.getSuite('Q00001')?.id).toBe('Q00001');
    expect(SuiteRegistry.findSuiteBySceneId('scene_wake')).toBe('Q00001');
    expect(SuiteRegistry.findSuiteBySceneId('scene_tavern')).toBe('Q00001');
    expect(SuiteRegistry.findSuiteBySceneId('scene_oasis')).toBe('Q00002');
    expect(SuiteRegistry.findSuiteBySceneId('non_existent')).toBeNull();
  });
});
