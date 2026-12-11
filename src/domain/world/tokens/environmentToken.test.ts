import { describe, it, expect } from 'vitest';
import { executeEnvironmentToken, evaluateEnvironmentTimeout } from './index';
import type { EnvironmentTokenEntity } from './types';

describe('Slice 01: Environment Token Execute Lifecycle & Timeout', () => {
  it('should execute active environment token, yield diligence mark, clear attachments, and set isExecuted', () => {
    const token: EnvironmentTokenEntity = {
      id: 32901,
      stringKey: 'env_bramble_barrier',
      name: '荊棘路障',
      type: 'environment',
      description: '擋路的茂密荊棘。',
      injectedAttachments: ['muddy'],
      onExecuteYields: {
        marks: { diligence: 1 },
        clearedAttachments: ['muddy']
      }
    };

    const result = executeEnvironmentToken(token, 'char_worker_1');
    expect(result.success).toBe(true);
    expect(result.yieldedMarks).toEqual({ diligence: 1 });
    expect(result.clearedAttachments).toEqual(['muddy']);
    expect(token.isExecuted).toBe(true);
  });

  it('should evaluate timeout and trigger penalty when ticks elapsed >= timeoutTicks without execution', () => {
    const token: EnvironmentTokenEntity = {
      id: 32902,
      stringKey: 'env_poison_gas',
      name: '沼氣蓄積',
      type: 'environment',
      description: '不及時排除將引爆劇毒沼氣。',
      timeoutTicks: 2,
      elapsedTicks: 2,
      onTimeoutPenalties: {
        damage: 10,
        injectedAttachments: ['poison']
      }
    };

    const penalty = evaluateEnvironmentTimeout(token);
    expect(penalty.hasTimedOut).toBe(true);
    expect(penalty.damage).toBe(10);
    expect(penalty.injectedAttachments).toEqual(['poison']);
  });

  it('should not trigger timeout penalty if token is already executed or elapsedTicks < timeoutTicks', () => {
    const token: EnvironmentTokenEntity = {
      id: 32903,
      stringKey: 'env_poison_gas',
      name: '沼氣蓄積',
      type: 'environment',
      description: '不及時排除將引爆劇毒沼氣。',
      timeoutTicks: 2,
      elapsedTicks: 2,
      isExecuted: true,
      onTimeoutPenalties: {
        damage: 10
      }
    };

    const penalty = evaluateEnvironmentTimeout(token);
    expect(penalty.hasTimedOut).toBe(false);
    expect(penalty.damage).toBe(0);
  });
});
