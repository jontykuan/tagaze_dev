import type { CanonicalContributions } from './contributionEvaluator';

export interface TokenCostValidationResult {
  readonly canPay: boolean;
  readonly remainingPool: CanonicalContributions;
}

export function validateTokenCosts(
  pool: CanonicalContributions,
  costs?: Partial<CanonicalContributions>
): TokenCostValidationResult {
  if (!costs) return { canPay: true, remainingPool: { ...pool } };
  for (const [k, v] of Object.entries(costs) as Array<[keyof CanonicalContributions, number]>) {
    if ((pool[k] ?? 0) < (v ?? 0)) return { canPay: false, remainingPool: { ...pool } };
  }
  const next = { ...pool };
  for (const [k, v] of Object.entries(costs) as Array<[keyof CanonicalContributions, number]>) {
    next[k] = (next[k] ?? 0) - (v ?? 0);
  }
  return { canPay: true, remainingPool: next };
}

export function mergeBonusContributions(
  base: CanonicalContributions,
  bonus?: Partial<CanonicalContributions>
): CanonicalContributions {
  if (!bonus) return { ...base };
  const res = { ...base };
  for (const [k, v] of Object.entries(bonus) as Array<[keyof CanonicalContributions, number]>) {
    res[k] = (res[k] ?? 0) + (v ?? 0);
  }
  return res;
}
