import { describe, it, expect } from 'vitest';
import { PhasedActionPool, PhasedPoolState } from './phasedActionPool';

describe('PhasedActionPool (Slice 09)', () => {
  const actions = ['act_1', 'act_2', 'act_3', 'act_4'];

  it('samples without replacement until pool is empty, then resets on next tick', () => {
    let pool: PhasedPoolState<string> = PhasedActionPool.init('phase_move_1', actions);
    const sampled: string[] = [];

    // 4 ticks
    for (let i = 0; i < 4; i++) {
      const { action, next, didReset } = PhasedActionPool.sampleNext(pool, () => 0);
      sampled.push(action);
      pool = next;
      expect(didReset).toBe(false);
    }

    expect(sampled.length).toBe(4);
    expect(new Set(sampled).size).toBe(4);
    expect(pool.remaining.length).toBe(0);

    // Tick 5: auto cycle reset
    const { action, next, didReset } = PhasedActionPool.sampleNext(pool, () => 0);
    expect(didReset).toBe(true);
    expect(actions).toContain(action);
    expect(next.remaining.length).toBe(3);
  });

  it('treats non-consecutive move phases with different phase IDs as independent instances', () => {
    const p1 = PhasedActionPool.init('move_phase_1', actions);
    const p2 = PhasedActionPool.init('move_phase_2', actions);
    const res1 = PhasedActionPool.sampleNext(p1, () => 0);
    expect(res1.next.remaining.length).toBe(3);
    expect(p2.remaining.length).toBe(4);
  });
});
