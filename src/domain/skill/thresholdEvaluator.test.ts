import { describe, it, expect } from 'vitest';
import {
  ThresholdEvaluator,
  SkillThreshold,
  ThresholdContext,
  SimpleConditionConfig,
  ComponentFormulaNode,
  PointerFormulaRef
} from './thresholdEvaluator';

describe('ThresholdEvaluator (Slice A1 - Advanced Dual-Mode & 3-Slot Evaluator)', () => {
  const ctx: ThresholdContext = {
    hpPct: 40,
    mpPct: 60,
    teammateMinHpPct: 20,
    enemyCount: 3
  };

  it('evaluates undefined or ALWAYS as true', () => {
    expect(ThresholdEvaluator.evaluate(undefined, ctx)).toBe(true);
    expect(ThresholdEvaluator.evaluate('ALWAYS', ctx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'ALWAYS' } as SimpleConditionConfig, ctx)).toBe(true);
  });

  it('evaluates simple condition with user-adjustable values', () => {
    const s1: SimpleConditionConfig = { type: 'SELF_HP_LT', value: 45 };
    expect(ThresholdEvaluator.evaluate(s1, ctx)).toBe(true);

    const s2: SimpleConditionConfig = { type: 'SELF_HP_LT', value: 30 };
    expect(ThresholdEvaluator.evaluate(s2, ctx)).toBe(false);

    const s3: SimpleConditionConfig = { type: 'ENEMY_COUNT_GTE', value: 3 };
    expect(ThresholdEvaluator.evaluate(s3, ctx)).toBe(true);

    const s4: SimpleConditionConfig = { type: 'TEAMMATE_HP_LT', value: 25 };
    expect(ThresholdEvaluator.evaluate(s4, ctx)).toBe(true);
  });

  it('evaluates pointer reference to 3 global formula slots with AND/OR combinators', () => {
    const slot1Formula: ComponentFormulaNode[] = [
      { metric: 'HP_PCT', op: '<', value: 50 },
      { combinator: 'AND', metric: 'MP_PCT', op: '>=', value: 50 }
    ];

    const slot2Formula: ComponentFormulaNode[] = [
      { metric: 'ENEMY_COUNT', op: '>=', value: 5 },
      { combinator: 'OR', metric: 'TEAMMATE_HP_PCT', op: '<', value: 30 }
    ];

    const richCtx: ThresholdContext = {
      ...ctx,
      formulaSlots: [slot1Formula, slot2Formula, null]
    };

    const ref1: PointerFormulaRef = { slot: 1 };
    expect(ThresholdEvaluator.evaluate(ref1, richCtx)).toBe(true);

    const ref2: PointerFormulaRef = { slot: 2 };
    // ENEMY_COUNT (3 >= 5 is false), but OR TEAMMATE_HP_PCT (20 < 30 is true) -> true
    expect(ThresholdEvaluator.evaluate(ref2, richCtx)).toBe(true);

    // Slot 3 is null -> empty slot should not trigger
    const ref3: PointerFormulaRef = { slot: 3 };
    expect(ThresholdEvaluator.evaluate(ref3, richCtx)).toBe(false);
  });

  it('evaluates pure AND SlotConditionMatrix (Slice 1)', () => {
    // Up to 4 conditions, strictly AND logic
    const matrixTrue = {
      conditions: [
        { metric: 'HP_PCT', op: '<=', value: 50 },
        { metric: 'ENEMY_COUNT', op: '>=', value: 2 }
      ]
    };
    expect(ThresholdEvaluator.evaluateMatrix(matrixTrue as any, ctx)).toBe(true);

    const matrixFalse = {
      conditions: [
        { metric: 'HP_PCT', op: '<=', value: 30 }, // 40 <= 30 is false
        { metric: 'ENEMY_COUNT', op: '>=', value: 2 }
      ]
    };
    expect(ThresholdEvaluator.evaluateMatrix(matrixFalse as any, ctx)).toBe(false);
  });

  it('evaluates token pool perception metrics (Slice 2)', () => {
    const poolCtx: ThresholdContext = {
      ...ctx,
      blankTokenCount: 1,
      envTokenCount: 2,
      resourceTokenCount: 0,
      protectedHpPct: 85
    };

    const matrixScout = {
      conditions: [
        { metric: 'BLANK_TOKEN_COUNT' as const, op: '>' as const, value: 0 }
      ]
    };
    expect(ThresholdEvaluator.evaluateMatrix(matrixScout, poolCtx)).toBe(true);

    const matrixProtected = {
      conditions: [
        { metric: 'PROTECTED_HP_PCT' as const, op: '<=' as const, value: 50 }
      ]
    };
    expect(ThresholdEvaluator.evaluateMatrix(matrixProtected, poolCtx)).toBe(false);
  });

  it('evaluates self attachment presence and stack thresholds (Ticket 03)', () => {
    const attachCtx: ThresholdContext = {
      selfAttachments: [
        { id: 'poison', stacks: 2 },
        { id: 'bleed', stacks: 1 }
      ]
    };

    expect(ThresholdEvaluator.evaluate({ type: 'SELF_HAS_ATTACHMENT' as any, attachmentKey: 'poison' } as any, attachCtx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'SELF_HAS_ATTACHMENT' as any, attachmentKey: 'burn' } as any, attachCtx)).toBe(false);
    expect(ThresholdEvaluator.evaluate({ type: 'SELF_ATTACHMENT_STACK_GTE' as any, attachmentKey: 'poison', value: 2 } as any, attachCtx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'SELF_ATTACHMENT_STACK_GTE' as any, attachmentKey: 'bleed', value: 2 } as any, attachCtx)).toBe(false);
    expect(ThresholdEvaluator.evaluate({ type: 'SELF_NO_ATTACHMENT' as any, attachmentKey: 'burn' } as any, attachCtx)).toBe(true);
  });

  it('evaluates target party position HP conditions (Ticket 04)', () => {
    const posCtx: ThresholdContext = {
      partyPositions: {
        vanguard: { hpPct: 35 },
        aider: { hpPct: 90 },
        guerrilla: 50
      }
    };

    expect(ThresholdEvaluator.evaluate({ type: 'POSITION_HP_LT' as any, targetPosition: 'vanguard', value: 40 } as any, posCtx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'POSITION_HP_LT' as any, targetPosition: 'aider', value: 50 } as any, posCtx)).toBe(false);
    expect(ThresholdEvaluator.evaluate({ type: 'POSITION_HP_GT' as any, targetPosition: 'aider', value: 80 } as any, posCtx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'POSITION_HP_LT' as any, targetPosition: 'guerrilla', value: 60 } as any, posCtx)).toBe(true);
  });

  it('evaluates canonical token pool conditions (Ticket 05)', () => {
    const poolCtx: ThresholdContext = {
      hostileCount: 2,
      carcassCount: 1,
      monsterCount: 3,
      resourceTokenCount: 4,
      blankTokenCount: 0
    };

    expect(ThresholdEvaluator.evaluate({ type: 'HOSTILE_COUNT_GTE' as any, value: 2 } as any, poolCtx)).toBe(true);
    expect(ThresholdEvaluator.evaluate({ type: 'HOSTILE_COUNT_GTE' as any, value: 3 } as any, poolCtx)).toBe(false);
    expect(ThresholdEvaluator.evaluate({ type: 'CARCASS_COUNT_GTE' as any, value: 2 } as any, poolCtx)).toBe(false);
    expect(ThresholdEvaluator.evaluate({ type: 'MONSTER_COUNT_GTE' as any, value: 3 } as any, poolCtx)).toBe(true);
  });
});

