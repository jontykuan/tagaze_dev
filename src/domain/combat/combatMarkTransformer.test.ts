import { describe, it, expect } from 'vitest';
import { transformCombatToMarks, type MarkOutput } from './combatMarkTransformer';

describe('Slice 30: Combat Settlement to Mark Transformer', () => {
  it('emits endurance marks when vanguard absorbs damage', () => {
    // 50 absorbed damage per endurance mark
    const mark: MarkOutput = transformCombatToMarks('vanguard', 'absorb', 150);
    expect(mark).toEqual({ markKey: 'endurance', count: 3 });
  });

  it('emits mercy marks when healer restores ally HP', () => {
    // 40 restored HP per mercy mark
    const mark: MarkOutput = transformCombatToMarks('support', 'heal', 80);
    expect(mark).toEqual({ markKey: 'mercy', count: 2 });
  });

  it('emits might marks when attacker deals fatal damage', () => {
    // 100 fatal damage per might mark
    const mark: MarkOutput = transformCombatToMarks('center', 'fatal_damage', 200);
    expect(mark).toEqual({ markKey: 'might', count: 2 });
  });
});
