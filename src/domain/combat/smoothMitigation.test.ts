import { describe, it, expect } from 'vitest';
import { SmoothMitigation } from './smoothMitigation';

describe('SmoothMitigation (Slice 10 - Non-Subtractive Defense & Mark Generation)', () => {
  it('smoothly mitigates damage via non-subtractive curve and yields marks from absorbed residual', () => {
    const attack = 100;
    const defense = 50;

    const result = SmoothMitigation.calculate(attack, defense);
    // 100 * (100 / 150) ~= 66.67 -> 67
    expect(result.finalDamage).toBe(67);
    expect(result.absorbedDamage).toBe(33);
    expect(result.enduranceMarks).toBe(1);
    expect(result.mercyMarks).toBe(0);
  });

  it('guarantees at least 1 damage even against immense defense', () => {
    const result = SmoothMitigation.calculate(10, 9999);
    expect(result.finalDamage).toBe(1);
    expect(result.absorbedDamage).toBe(9);
  });
});
