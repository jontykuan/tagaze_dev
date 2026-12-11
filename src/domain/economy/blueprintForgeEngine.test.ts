import { describe, it, expect } from 'vitest';
import { evaluateBlueprintForge } from './blueprintForgeEngine';

describe('blueprintForgeEngine (Slice 21)', () => {
  it('consumes 1 blueprint and required materials when forging field bandolier', () => {
    const res = evaluateBlueprintForge('MT81001', {
      MT81001: 1,
      MT31005: 10,
      MT11004: 10,
      MT41005: 5
    });
    expect(res.success).toBe(true);
    expect(res.outputItemId).toBe('AR03102');
    expect(res.consumedItems).toEqual(
      expect.arrayContaining([
        { itemId: 'MT81001', quantity: 1 },
        { itemId: 'MT31005', quantity: 10 },
        { itemId: 'MT11004', quantity: 10 },
        { itemId: 'MT41005', quantity: 5 }
      ])
    );
  });

  it('rejects forging if blueprint or materials are insufficient', () => {
    const noBp = evaluateBlueprintForge('MT81001', {
      MT81001: 0,
      MT31005: 10,
      MT11004: 10,
      MT41005: 5
    });
    expect(noBp.success).toBe(false);
    expect(noBp.missingItems.length).toBeGreaterThan(0);
  });
});
