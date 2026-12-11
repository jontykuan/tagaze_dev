import type {
  PoolToken,
  SettlementTokenType,
  EnvironmentTokenType,
  EntityTokenType,
  TokenCounts,
  EnvironmentToken,
  EntityToken,
  SettlementToken
} from './types';

export class PhaseTokenPool {
  private tokens: Map<string, PoolToken> = new Map();

  constructor(initialTokens: PoolToken[] = []) {
    for (const token of initialTokens) {
      this.addToken(token);
    }
  }

  public addToken(token: PoolToken): void {
    if (token.category === 'settlement') {
      // Aggregate settlement tokens by subType
      const existing = this.findSettlementToken(token.subType);
      if (existing) {
        existing.count += (token as SettlementToken).count;
        return;
      }
    }
    this.tokens.set(token.id, token);
  }

  public addSettlementToken(subType: SettlementTokenType, count: number = 1): void {
    const existing = this.findSettlementToken(subType);
    if (existing) {
      existing.count += count;
    } else {
      const id = `token_settle_${subType}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      this.tokens.set(id, {
        id,
        category: 'settlement',
        subType,
        name: subType,
        count
      });
    }
  }

  public findSettlementToken(subType: SettlementTokenType): SettlementToken | undefined {
    for (const t of this.tokens.values()) {
      if (t.category === 'settlement' && (t as SettlementToken).subType === subType) {
        return t as SettlementToken;
      }
    }
    return undefined;
  }

  public getSettlementCount(subType: SettlementTokenType): number {
    const st = this.findSettlementToken(subType);
    return st ? st.count : 0;
  }

  public removeToken(id: string): boolean {
    return this.tokens.delete(id);
  }

  public getToken(id: string): PoolToken | undefined {
    return this.tokens.get(id);
  }

  public getAllTokens(): PoolToken[] {
    return Array.from(this.tokens.values());
  }

  public getEnvironmentTokens(): EnvironmentToken[] {
    return Array.from(this.tokens.values()).filter((t) => t.category === 'environment') as EnvironmentToken[];
  }

  public getEntityTokens(): EntityToken[] {
    return Array.from(this.tokens.values()).filter((t) => t.category === 'entity') as EntityToken[];
  }

  public getSettlementTokens(): SettlementToken[] {
    return Array.from(this.tokens.values()).filter((t) => t.category === 'settlement') as SettlementToken[];
  }

  public getEnemies(withInitiativeOnly = false): EntityToken[] {
    return this.getEntityTokens().filter((t) => {
      if (withInitiativeOnly) return t.subType === 'enemy_initiative';
      return t.subType === 'enemy_initiative' || t.subType === 'enemy_normal';
    });
  }

  public getResources(): EntityToken[] {
    return this.getEntityTokens().filter((t) => t.subType === 'revealed_resource');
  }

  public getWhiteboards(): EnvironmentToken[] {
    return this.getEnvironmentTokens().filter((t) => t.subType === 'whiteboard');
  }

  public getNegativeEnvironmentTokens(): EnvironmentToken[] {
    return this.getEnvironmentTokens().filter((t) => t.subType === 'env_negative');
  }

  public getTransientDebuffs(): EnvironmentToken[] {
    return this.getEnvironmentTokens().filter((t) => t.subType === 'debuff_transient');
  }

  public getPersistentDebuffs(): EnvironmentToken[] {
    return this.getEnvironmentTokens().filter((t) => t.subType === 'debuff_persistent');
  }

  public addDebuffToken(
    type: 'debuff_transient' | 'debuff_persistent',
    ailment: import('./types.ts').DebuffAilment | import('./types.ts').PersistentAilment,
    name: string,
    potency: number = 1
  ): void {
    const id = `token_${type}_${ailment}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    this.tokens.set(id, {
      id,
      category: 'environment',
      subType: type,
      name,
      ailment,
      potency
    });
  }

  public getCounts(): TokenCounts {
    const settlementCounts: Record<SettlementTokenType, number> = {
      vigilance: 0,
      greed: 0,
      endurance: 0,
      might: 0,
      diligence: 0,
      harvest: 0,
      mercy: 0,
      temperance: 0
    };

    for (const st of this.getSettlementTokens()) {
      settlementCounts[st.subType] = (settlementCounts[st.subType] || 0) + st.count;
    }

    return {
      environment: this.getEnvironmentTokens().length,
      entity: this.getEntityTokens().length,
      settlement: settlementCounts,
      enemiesRemaining: this.getEnemies().length,
      negativeEnvRemaining: this.getNegativeEnvironmentTokens().length,
      transientDebuffs: this.getTransientDebuffs().length,
      persistentDebuffs: this.getPersistentDebuffs().length
    };
  }

  /**
   * Rolls over to the next tick:
   * - 100% of residual enemies (normal or initiative) roll over.
   * - 100% of negative environment tokens and persistent debuffs roll over.
   * - 0% of transient debuffs roll over (consumed upon triggering in the current tick).
   * - Defeated enemy tokens and gathered resources are cleared.
   * - Positive settlement tokens are carried forward.
   */
  public rollOver(): PhaseTokenPool {
    const nextPool = new PhaseTokenPool();

    for (const token of this.tokens.values()) {
      if (token.category === 'entity') {
        const entity = token as EntityToken;
        if (entity.subType === 'enemy_initiative' || entity.subType === 'enemy_normal') {
          nextPool.addToken({ ...entity });
        }
      } else if (token.category === 'environment') {
        const env = token as EnvironmentToken;
        // Keep persistent debuffs, negative env, and whiteboards. Transient debuffs are consumed.
        if (env.subType === 'env_negative' || env.subType === 'whiteboard' || env.subType === 'debuff_persistent') {
          nextPool.addToken({ ...env });
        }
      } else if (token.category === 'settlement') {
        nextPool.addToken({ ...(token as SettlementToken) });
      }
    }

    return nextPool;
  }
}
