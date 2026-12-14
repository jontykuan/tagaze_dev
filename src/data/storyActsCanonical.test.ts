import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from './storyActs';
import { findMasterNpc } from './facilitiesAndNpcs';

const PROLOGUE_ACTS = new Set([
  'act_10000_00',
  'act_10000_01',
  'act_10000_02',
  'act_10000_03',
  'act_10010_01',
  'act_10010_02',
]);

describe('storyActs prologue canonical NPC IDs', () => {
  it('resolves all eventLock npcIds in act_10000_00..act_10010_02 via findMasterNpc without legacy NP0xxxx IDs', () => {
    const acts = SEEDED_QUEST_ACTS.filter((a) => PROLOGUE_ACTS.has(a.id));
    expect(acts.length).toBeGreaterThan(0);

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
