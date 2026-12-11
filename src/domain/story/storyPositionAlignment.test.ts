import { describe, it, expect } from 'vitest';
import { CHAPTER_1_ACTS } from './engine';
import prologueData from '../../assets/data/story_prologue.json';

describe('Slice 38: Story Prologue and Commission Position Alignment', () => {
  it('node_06_1 guides player to vanguard and Hilulu to support, with no center', () => {
    const act06 = CHAPTER_1_ACTS['act_06'];
    expect(act06).toBeDefined();
    const node = act06.nodes.find(n => n.id === 'node_06_1');
    expect(node).toBeDefined();
    expect(node?.text).toContain('前鋒位');
    expect(node?.text).toContain('輔助位');
    expect(node?.text).not.toContain('中鋒位');
  });

  it('prologue step_9 text guides player to vanguard and Hilulu to support, with no center', () => {
    const step9 = prologueData.nodes.find((n: any) => n.id === 'step_9');
    expect(step9).toBeDefined();
    expect(step9?.text).toContain('前鋒');
    expect(step9?.text).toContain('輔助位');
    expect(step9?.text).not.toContain('中鋒');
  });
});
