import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from './storyActs';
import { findMasterNpc } from './facilitiesAndNpcs';

describe('storyActs canonical NPC IDs', () => {
  it('resolves all eventLock npcIds and TALK_NPC targetKeys in all SEEDED_QUEST_ACTS via findMasterNpc without legacy NP0xxxx IDs', () => {
    for (const act of SEEDED_QUEST_ACTS) {
      for (const node of act.nodes) {
        const lock = node.eventLock;
        if (!lock) continue;
        const ids = [
          lock.condition?.npcId,
          lock.target?.npcId,
          lock.lockType === 'TALK_NPC' ? (lock as { targetKey?: string }).targetKey : undefined,
        ].filter((id): id is string => typeof id === 'string' && id.length > 0);
        for (const id of ids) {
          expect(id).not.toMatch(/^NP0\d{4}$/);
          expect(findMasterNpc(id), `NPC ${id} in act ${act.id}`).toBeDefined();
        }
      }
    }
  });
});
