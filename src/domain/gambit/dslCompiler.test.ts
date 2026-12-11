import { describe, it, expect } from 'vitest';
import { GambitDSLCompiler, GAMBIT_HANDBOOK } from './dslCompiler';
import type { GambitContext } from './types';

describe('GambitDSLCompiler Tests', () => {
  it('should provide a non-empty syntax handbook with valid examples', () => {
    expect(GAMBIT_HANDBOOK.length).toBeGreaterThan(5);
    for (const entry of GAMBIT_HANDBOOK) {
      expect(entry.tag).toBeDefined();
      expect(entry.description).toBeDefined();
      expect(entry.example).toBeDefined();
    }
  });

  it('should compile simple [ALWAYS] action rule', () => {
    const res = GambitDSLCompiler.compile('[ALWAYS] -> [ACTION:SKILL:SK10102]');
    expect(res.valid).toBe(true);
    expect(res.ast).toBeDefined();
    expect(res.ast?.actionType).toBe('cast_skill');
    expect(res.ast?.skillId).toBe('SK10102');
    expect(res.ast?.conditions[0].metric).toBe('ALWAYS');
  });

  it('should compile multi-condition [AND] expression correctly', () => {
    const res = GambitDSLCompiler.compile(
      '[TARGET:SELF] [HP% < 30] [AND] [STATUS HAS poison] -> [ACTION:SKILL:SK30102]'
    );
    expect(res.valid).toBe(true);
    expect(res.ast?.combinator).toBe('AND');
    expect(res.ast?.conditions.length).toBe(2);
    expect(res.ast?.conditions[0].metric).toBe('HP_PCT');
    expect(res.ast?.conditions[0].operator).toBe('<');
    expect(res.ast?.conditions[0].value).toBe(30);
    expect(res.ast?.conditions[1].metric).toBe('STATUS');
    expect(res.ast?.conditions[1].value).toBe('poison');
  });

  it('should compile [OR] expression correctly', () => {
    const res = GambitDSLCompiler.compile(
      '[TARGET:SELF] [HP% < 20] [OR] [TARGET:VANGUARD] [HP% < 30] -> [ACTION:DEFEND]'
    );
    expect(res.valid).toBe(true);
    expect(res.ast?.combinator).toBe('OR');
    expect(res.ast?.actionType).toBe('defend');
  });

  it('should reject invalid syntax and return descriptive errors', () => {
    const invalidArrow = GambitDSLCompiler.compile('[HP% < 30] ACTION:DEFEND');
    expect(invalidArrow.valid).toBe(false);
    expect(invalidArrow.errors[0]).toContain('語法格式錯誤');

    const invalidTag = GambitDSLCompiler.compile('[UNKNOWN_TAG] -> [ACTION:DEFEND]');
    expect(invalidTag.valid).toBe(false);
    expect(invalidTag.errors[0]).toContain('無法識別的條件標籤');
  });

  it('should accurately evaluate compiled AST rules in real-time context', () => {
    const compiled = GambitDSLCompiler.compile(
      '[TARGET:SELF] [HP% < 50] [AND] [STATUS HAS lethal_toxic] -> [ACTION:SKILL:SK30203]'
    );
    expect(compiled.valid).toBe(true);

    const ctx: GambitContext = {
      selfHpPercent: 40,
      selfMpPercent: 80,
      enemyCount: 2,
      teammateMinHpPercent: 60
    };

    // Case 1: HP < 50 and poisoned -> True
    const match1 = GambitDSLCompiler.evaluateAST(compiled.ast!, ctx, {
      self: ['lethal_toxic'],
      target: [],
      vanguard: []
    });
    expect(match1).toBe(true);

    // Case 2: HP < 50 but not poisoned -> False
    const match2 = GambitDSLCompiler.evaluateAST(compiled.ast!, ctx, {
      self: ['stun'],
      target: [],
      vanguard: []
    });
    expect(match2).toBe(false);

    // Case 3: Poisoned but HP >= 50 -> False
    const match3 = GambitDSLCompiler.evaluateAST(
      compiled.ast!,
      { ...ctx, selfHpPercent: 70 },
      { self: ['lethal_toxic'], target: [], vanguard: [] }
    );
    expect(match3).toBe(false);
  });
});
