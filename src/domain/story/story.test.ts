import { describe, it, expect } from 'vitest';
import {
  createStoryEngine,
  advanceStory,
  filterLogStreamMessages,
  LocalJsonStoryAdapter,
  StoryScriptRepository
} from './engine';
import prologueData from '../../assets/data/story_prologue.json';

describe('Story Script Engine & Repository Domain (Issue 10, 11, 12)', () => {
  it('should load JSON story script via LocalJsonStoryAdapter and initialize StoryEngine', async () => {
    const adapter = new LocalJsonStoryAdapter({ prologue: prologueData });
    const repo = new StoryScriptRepository(adapter);

    const script = await repo.getActScript('prologue');
    expect(script.actId).toBe('prologue');
    expect(script.nodes).toHaveLength(16);

    const engine = createStoryEngine(script);
    expect(engine.currentIndex).toBe(0);
    expect(engine.currentNode.speaker).toBe('希魯魯');
  });

  it('should advance story step by step and evaluate trigger actions', async () => {
    const adapter = new LocalJsonStoryAdapter({ prologue: prologueData });
    const repo = new StoryScriptRepository(adapter);
    const script = await repo.getActScript('prologue');
    let engine = createStoryEngine(script);

    // Step 0 -> Step 1 (action: name_input)
    engine = advanceStory(engine);
    expect(engine.currentIndex).toBe(1);
    expect(engine.currentNode.action).toBe('name_input');
  });

  it('should filter spoken character dialogue into R3 Task Log stream while ignoring narrative descriptions', async () => {
    const adapter = new LocalJsonStoryAdapter({ prologue: prologueData });
    const repo = new StoryScriptRepository(adapter);
    const script = await repo.getActScript('prologue');

    const logMessages = filterLogStreamMessages(script.nodes);

    // Nodes 0 (希魯魯 spoken), 2 (貝加 spoken), 3 (巴尼 spoken), etc. are included
    // Nodes 1 (旁白 narrative description), 7 (基礎教學描述) are filtered out!
    expect(logMessages.some((m) => m.includes('希魯魯'))).toBe(true);
    expect(logMessages.some((m) => m.includes('劇情旁白'))).toBe(false);
    expect(logMessages.some((m) => m.includes('基礎教學任務 1'))).toBe(false);
  });
});
