import { describe, it, expect } from 'vitest';
import { emitDeltaCommandPatch, type DeltaPatchResult } from './deltaPatchEmitter';

describe('Slice 31: Atomic Delta Command Gateway & Patch Emitter', () => {
  it('returns success with reqSeq and minimal delta patch for equip command', () => {
    const result: DeltaPatchResult = emitDeltaCommandPatch(
      12,
      'CMD_EQUIP_ITEM',
      { slot: 'chest', itemId: 'itm_iron_armor' },
      { equippedItems: [{ slot: 'chest', itemId: 'itm_iron_armor' }], inventory: [] }
    );

    expect(result.success).toBe(true);
    expect(result.reqSeq).toBe(12);
    expect(result.delta).toEqual({
      equippedItems: [{ slot: 'chest', itemId: 'itm_iron_armor' }],
      inventory: []
    });
    expect((result.delta as any).fullSnapshot).toBeUndefined();
  });

  it('returns failure with reqSeq when error occurs', () => {
    const result: DeltaPatchResult = emitDeltaCommandPatch(
      15,
      'CMD_EQUIP_ITEM',
      {},
      undefined,
      'ITEM_NOT_FOUND'
    );

    expect(result.success).toBe(false);
    expect(result.reqSeq).toBe(15);
    expect(result.error).toBe('ITEM_NOT_FOUND');
    expect(result.delta).toBeUndefined();
  });
});
