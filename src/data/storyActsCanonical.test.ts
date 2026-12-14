import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from './storyActs';
import { findMasterNpc } from './facilitiesAndNpcs';

describe('storyActs canonical NPC IDs', () => {
  it('resolves all eventLock npcIds in act index 0..20 (through act_10030_01) via findMasterNpc without legacy NP0xxxx IDs', () => {
    const acts = SEEDED_QUEST_ACTS.slice(0, 21);
    expect(acts.length).toBe(21);
    expect(acts[20]?.id).toBe('act_10030_01');

    for (const act of acts) {
      for (const node of act.nodes) {
        const lock = node.eventLock;
        if (!lock) continue;
        const ids = [lock.condition?.npcId, lock.target?.npcId].filter(
          (id): id is string => typeof id === 'string' && id.length > 0,
        );
        for (const id of ids) {
          expect(id).not.toMatch(/^NP0\d{4}$/);
          expect(findMasterNpc(id)).toBeDefined();
        }
      }
    }
  });
});
