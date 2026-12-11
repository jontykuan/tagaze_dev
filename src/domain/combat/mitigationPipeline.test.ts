import { describe, it, expect } from 'vitest';
import { resolveMitigationPipeline } from './mitigationPipeline';

describe('Slice 29: Pure Numerical Mitigation Pipeline', () => {
  it('clamps damage after flat armor to 1-damage floor when armor exceeds attack', () => {
    const result = resolveMitigationPipeline(50, 80, 0, []);
    expect(result.finalDamage).toBe(1);
    expect(result.absorbedDamage).toBe(49);
  });

  it('resolves full pipeline with armor, resistance, and multiplicative reduction', () => {
    // 200 raw attack, 50 armor -> 150
    // resistance 100 -> 150 * (100 / (100 + 100)) = 75
    // reduction rate 0.2 -> 75 * (1 - 0.2) = 60
    const result = resolveMitigationPipeline(200, 50, 100, [0.2]);
    expect(result.finalDamage).toBe(60);
    expect(result.absorbedDamage).toBe(140);
  });
});
