export interface CanonicalContributions {
  readonly might: number; readonly endur: number; readonly mercy: number;
  readonly aware: number; readonly labor: number; readonly foison: number;
}
export type ContractTierRequirement = Record<string, Partial<CanonicalContributions>>;

const TIER_PRECEDENCE = ['S', 'A', 'B', 'C'] as const;

export function evaluateContractTier(actual: CanonicalContributions, tiers: ContractTierRequirement): string {
  for (const tier of TIER_PRECEDENCE) {
    const req = tiers[tier];
    if (!req) continue;
    const allMet = Object.entries(req).every(([k, v]) => (actual[k as keyof CanonicalContributions] || 0) >= (v || 0));
    if (allMet) return tier;
  }
  return 'FAIL';
}
