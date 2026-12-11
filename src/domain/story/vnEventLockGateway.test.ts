import { describe, it, expect } from 'vitest';
import { VNEventLockGateway } from './vnEventLockGateway';
import { VNLine } from '../../data/suites/types';

describe('VNEventLockGateway (Slice 06)', () => {
  const lineWithLock: VNLine = {
    speaker: '希魯魯',
    text: '請先去找巴尼隊長。',
    eventLock: {
      id: 'lock_talk_barney',
      condition: { type: 'TALK_NPC', npcId: 'N00001' },
      promptText: '前往下城區公會酒館拜訪巴尼隊長'
    }
  };

  it('blocks line progression when lock condition is unmet', () => {
    const ctx = { visitedNpcs: {} };
    const res = VNEventLockGateway.evaluateLineLock(lineWithLock, ctx);
    expect(res.isLocked).toBe(true);
    expect(VNEventLockGateway.canAdvanceLine(lineWithLock, ctx)).toBe(false);
  });

  it('allows line progression when lock condition is fulfilled', () => {
    const ctx = { visitedNpcs: { N00001: true } };
    const res = VNEventLockGateway.evaluateLineLock(lineWithLock, ctx);
    expect(res.isLocked).toBe(false);
    expect(VNEventLockGateway.canAdvanceLine(lineWithLock, ctx)).toBe(true);
  });
});
