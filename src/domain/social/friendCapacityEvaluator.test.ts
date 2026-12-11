import { describe, it, expect } from 'vitest';
import { calculateFriendCapacity, canAddFriend } from './friendCapacityEvaluator';

describe('Slice 21: Reputation-Driven Friendship Capacity', () => {
  it('calculates baseline capacity for 0 peak reputation', () => {
    expect(calculateFriendCapacity(0)).toBe(10);
    expect(calculateFriendCapacity(-5)).toBe(10);
  });

  it('calculates stepped capacity and enforces 100 cap', () => {
    expect(calculateFriendCapacity(19)).toBe(10);
    expect(calculateFriendCapacity(20)).toBe(13);
    expect(calculateFriendCapacity(40)).toBe(16);
    expect(calculateFriendCapacity(600)).toBe(100);
    expect(calculateFriendCapacity(9999)).toBe(100);
  });

  it('evaluates headroom for adding new friends', () => {
    expect(canAddFriend(12, 20)).toBe(true);
    expect(canAddFriend(13, 20)).toBe(false);
    expect(canAddFriend(15, 20)).toBe(false); // over cap from reputation drop
  });
});
