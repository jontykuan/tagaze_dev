import { describe, it, expect } from 'vitest';
import { BlankTransitionFilter, BlankToken } from './blankTransitionFilter';

describe('BlankTransitionFilter (Slice 10 - Blank Token Penetration Retention)', () => {
  it('retains blank token if underlying entity is pursuing hostile, purges if resource or non-pursuing', () => {
    const blanks: BlankToken[] = [
      { id: 'blank_1', underlyingKind: 'hostile', isPursuing: true },
      { id: 'blank_2', underlyingKind: 'hostile', isPursuing: false },
      { id: 'blank_3', underlyingKind: 'resource' },
      { id: 'blank_4', underlyingKind: 'environment', persistAcrossPhases: true },
      { id: 'blank_5', underlyingKind: 'environment', persistAcrossPhases: false }
    ];

    const result = BlankTransitionFilter.filterOnTransition(blanks);

    expect(result.map(b => b.id)).toEqual(['blank_1', 'blank_4']);
  });
});
