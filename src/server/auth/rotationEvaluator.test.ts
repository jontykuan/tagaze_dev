import { describe, it, expect } from 'vitest';
import { evaluateTokenRotation, RotationDecision } from './rotationEvaluator';

describe('Slice 04: Token Rotation Grace Period Evaluator (Specifier)', () => {
  it('returns VALID_FIRST_USE when token has not yet been rotated', () => {
    const decision: RotationDecision = evaluateTokenRotation(null, 10000);
    expect(decision).toBe('VALID_FIRST_USE');
  });

  it('returns GRACE_REUSE when reused within 15 seconds', () => {
    // 18000 - 10000 = 8000 <= 15000
    const decision: RotationDecision = evaluateTokenRotation(10000, 18000, 15000);
    expect(decision).toBe('GRACE_REUSE');
  });

  it('returns REPLAY_ATTACK when reused after 15 seconds', () => {
    // 26000 - 10000 = 16000 > 15000
    const decision: RotationDecision = evaluateTokenRotation(10000, 26000, 15000);
    expect(decision).toBe('REPLAY_ATTACK');
  });

  it('uses default 15000ms grace period when not specified', () => {
    expect(evaluateTokenRotation(1000, 15999)).toBe('GRACE_REUSE');
    expect(evaluateTokenRotation(1000, 16001)).toBe('REPLAY_ATTACK');
  });
});
