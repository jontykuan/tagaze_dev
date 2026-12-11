import { describe, it, expect } from 'vitest';
import { evaluateResponseSequence, type SequenceEvaluationResult } from './sequenceEvaluator';

describe('Slice 26: Monotonic Sequence Stale Drop Evaluator', () => {
  it('rejects stale response from out-of-order execution', () => {
    const result: SequenceEvaluationResult = evaluateResponseSequence(5, 4);
    expect(result.isStale).toBe(true);
    expect(result.nextSeq).toBe(5);
  });

  it('rejects equal sequence number as stale duplicate', () => {
    const result: SequenceEvaluationResult = evaluateResponseSequence(5, 5);
    expect(result.isStale).toBe(true);
    expect(result.nextSeq).toBe(5);
  });

  it('accepts fresher response and advances sequence', () => {
    const result: SequenceEvaluationResult = evaluateResponseSequence(5, 6);
    expect(result.isStale).toBe(false);
    expect(result.nextSeq).toBe(6);
  });
});
