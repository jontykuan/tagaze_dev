import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS, MASTER_MAIN_QUEST_AWAKENING } from '../../data/storyActs';

describe('Act 10000 06 Companion Encounter Node', () => {
  it('registers act_10000_06 in SEEDED_QUEST_ACTS with the 4 companion dialogues', () => {
    const act06 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_06');
    expect(act06).toBeDefined();
    expect(act06?.title).toContain('酒館的殘席');

    const speakers = act06?.nodes.map(n => n.speaker);
    expect(speakers).toContain('波波米勒');
    expect(speakers).toContain('安達姆');
    expect(speakers).toContain('帕孚拉底');
    expect(speakers).toContain('亞德菈');
  });

  it('includes act_10000_06 in MASTER_MAIN_QUEST_AWAKENING stages', () => {
    const stage = MASTER_MAIN_QUEST_AWAKENING.stages.find(s => s.stageKey === 'act_10000_06');
    expect(stage).toBeDefined();
    expect(stage?.targetFacilityId).toBe('tavern');
  });
});
