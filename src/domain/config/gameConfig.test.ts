import { describe, it, expect } from 'vitest';
import { IS_ALPHA_TEST, HILULU_TONIC_COST_SILVER, EXPEDITION_WIPE_REST_MS } from './gameConfig';

describe('GameConfig Invariants', () => {
  it('defines alpha test flag and constants', () => {
    expect(IS_ALPHA_TEST).toBe(true);
    expect(HILULU_TONIC_COST_SILVER).toBe(100);
    expect(EXPEDITION_WIPE_REST_MS).toBe(7200000);
  });
});
