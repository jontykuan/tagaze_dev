import { describe, it, expect } from 'vitest';
import { PhaseTokenPool } from './tokenPool';
import type { EnvironmentToken, EntityToken } from './types';

describe('PhaseTokenPool Domain Tests', () => {
  it('should initialize empty or with initial tokens', () => {
    const pool = new PhaseTokenPool();
    expect(pool.getAllTokens().length).toBe(0);

    const whiteboard: EnvironmentToken = {
      id: 'wb_1',
      category: 'environment',
      subType: 'whiteboard',
      name: '未探明區域'
    };
    const poolWithTokens = new PhaseTokenPool([whiteboard]);
    expect(poolWithTokens.getAllTokens().length).toBe(1);
    expect(poolWithTokens.getWhiteboards().length).toBe(1);
  });

  it('should accumulate settlement tokens by subType', () => {
    const pool = new PhaseTokenPool();
    pool.addSettlementToken('mercy', 2);
    pool.addSettlementToken('mercy', 3);
    pool.addSettlementToken('vigilance', 1);

    expect(pool.getSettlementCount('mercy')).toBe(5);
    expect(pool.getSettlementCount('vigilance')).toBe(1);
    expect(pool.getSettlementCount('might')).toBe(0);
  });

  it('should filter enemies and separate initiative enemies', () => {
    const pool = new PhaseTokenPool();
    const enemy1: EntityToken = {
      id: 'e1',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '突襲狂狼',
      hp: 50,
      attackPower: 15
    };
    const enemy2: EntityToken = {
      id: 'e2',
      category: 'entity',
      subType: 'enemy_normal',
      name: '普通哥布林',
      hp: 30
    };

    pool.addToken(enemy1);
    pool.addToken(enemy2);

    expect(pool.getEnemies().length).toBe(2);
    expect(pool.getEnemies(true).length).toBe(1);
    expect(pool.getEnemies(true)[0].name).toBe('突襲狂狼');
  });

  it('should 100% roll over residual enemies and negative environment tokens to next tick', () => {
    const pool = new PhaseTokenPool();
    
    // Residual Enemy
    pool.addToken({
      id: 'e1',
      category: 'entity',
      subType: 'enemy_normal',
      name: '殘存毒蠍',
      hp: 20
    });

    // Defeated Enemy (should NOT roll over)
    pool.addToken({
      id: 'e_def',
      category: 'entity',
      subType: 'enemy_defeated',
      name: '已擊敗蜥蜴'
    });

    // Negative Env Hazard (should roll over)
    pool.addToken({
      id: 'env_neg',
      category: 'environment',
      subType: 'env_negative',
      name: '暴風雪'
    });

    // Settlement Token (should carry forward)
    pool.addSettlementToken('might', 4);

    const nextPool = pool.rollOver();

    expect(nextPool.getEnemies().length).toBe(1);
    expect(nextPool.getEnemies()[0].name).toBe('殘存毒蠍');
    expect(nextPool.getNegativeEnvironmentTokens().length).toBe(1);
    expect(nextPool.getNegativeEnvironmentTokens()[0].name).toBe('暴風雪');
    expect(nextPool.getSettlementCount('might')).toBe(4);
    expect(nextPool.getToken('e_def')).toBeUndefined();
  });

  it('should consume transient debuffs and retain persistent debuffs across rollover', () => {
    const pool = new PhaseTokenPool();

    pool.addDebuffToken('debuff_transient', 'stun', '短暫暈眩', 1);
    pool.addDebuffToken('debuff_persistent', 'lethal_toxic', '猛毒侵蝕', 3);

    expect(pool.getTransientDebuffs().length).toBe(1);
    expect(pool.getPersistentDebuffs().length).toBe(1);

    const counts = pool.getCounts();
    expect(counts.transientDebuffs).toBe(1);
    expect(counts.persistentDebuffs).toBe(1);

    const nextPool = pool.rollOver();

    // Transient consumed, Persistent retained
    expect(nextPool.getTransientDebuffs().length).toBe(0);
    expect(nextPool.getPersistentDebuffs().length).toBe(1);
    expect(nextPool.getPersistentDebuffs()[0].name).toBe('猛毒侵蝕');
  });
});
