import { describe, it, expect } from 'vitest';
import { evaluateDawnstarFlowerDrop } from './dawnstarFlowerDrop';

describe('Slice 12: Dawnstar Flower Drop Evaluator', () => {
  it('Scenario: Harvest roll determines byproduct flower count', () => {
    const rolls = [0.1, 0.4, 0.2];
    let callIdx = 0;
    const mockRng = () => rolls[callIdx++];

    const count = evaluateDawnstarFlowerDrop(3, mockRng, 0.3);
    expect(count).toBe(2);
  });
});
