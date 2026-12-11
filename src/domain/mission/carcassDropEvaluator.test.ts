import { describe, it, expect } from 'vitest';
import {
  evaluateCarcassDrops,
  type DropItemEntry
} from './carcassDropEvaluator';

describe('Ticket 03: Carcass Independent Drop Evaluator', () => {
  const dropTable: DropItemEntry[] = [
    { itemId: 'MT31009', baseDropRatePermille: 800 },   // Common (80%)
    { itemId: 'mat_rat_pelt', baseDropRatePermille: 400 },   // Uncommon (40%)
    { itemId: 'mat_rat_fang_rare', baseDropRatePermille: 100 } // Rare (10%)
  ];

  it('evaluates each item independently against rolls without skill bonus', () => {
    // Rolls: 750 (<= 800: drop), 450 (> 400: no drop), 80 (<= 100: drop)
    const rolls = [750, 450, 80];
    const drops = evaluateCarcassDrops(dropTable, 0, rolls);
    expect(drops).toEqual(['MT31009', 'mat_rat_fang_rare']);
  });

  it('boosts drop chances with skill drop bonus permille', () => {
    // With +100 bonus:
    // mat_rat_tail: 900 threshold. Roll 950 (> 900: no drop)
    // mat_rat_pelt: 500 threshold. Roll 450 (<= 500: drop!)
    // mat_rat_fang_rare: 200 threshold. Roll 250 (> 200: no drop)
    const rolls = [950, 450, 250];
    const drops = evaluateCarcassDrops(dropTable, 100, rolls);
    expect(drops).toEqual(['mat_rat_pelt']);
  });
});
